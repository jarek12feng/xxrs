import { beforeAll, it, expect } from "vitest";
import {
  createGame,
  dispatch,
  migrateSave,
  validState,
  type State,
} from "../src/core";
import { springSurvey } from "../src/qi-journey/spring-survey";
import { qiQuote } from "../src/qi-journey/rules";
import { foundationStep } from "../tools/foundation-playthrough";
import { gameAudioScene } from "../src/audio-scene";

const samples = new Map<number, State>();
const mark = { type: "qiJourney", action: "markSpring", id: "mark" } as const;
const copy = {
  type: "qiJourney",
  action: "commission:survey",
  id: "copy",
} as const;
beforeAll(() => {
  let s = createGame("陆青萝", "wood", 42, "insightful", "female");
  samples.set(0, s);
  for (let i = 0; i < 600 && !s.realm; i++) {
    const info = springSurvey(s);
    if (info && !samples.has(info.stage)) samples.set(info.stage, s);
    const next = dispatch(s, { ...foundationStep(s), id: "path" + i });
    if (s === next || !validState(next)) throw Error("invalid step " + i);
    s = next;
  }
  samples.set(4, s);
});
it("药径与原图资互斥，未淬脉、交锋时或筑基后不能越过时机", () => {
  for (const i of [0, 4])
    expect(dispatch(samples.get(i)!, mark)).toBe(samples.get(i));
  const s = samples.get(2)!;
  const original = dispatch(s, copy);
  expect(original.month).toBe(s.month + 1);
  expect(original.stones).toBe(s.stones + 20);
  expect(dispatch(original, mark)).toBe(original);
  expect(
    springSurvey({ ...s, qiJourney: { ...s.qiJourney, node: 2 } }),
  ).toBeUndefined();
  expect(gameAudioScene(s, "", "", "qi", false, "mystery").ambient).toBe(
    "waterside",
  );
});
it("淬脉后中期须遮味，学过识兽能省草。无草原样返回", () => {
  const s = samples.get(1)!;
  expect(springSurvey(s)?.herbs).toBe(1);
  const bare = { ...s, herbs: 0 };
  expect(dispatch(bare, mark)).toBe(bare);
  const trained = structuredClone(bare);
  Object.assign(trained.qiJourney.people, { scout: true, beastLesson: true });
  expect(validState(trained)).toBe(true);
  expect(dispatch(trained, mark).stones).toBe(s.stones + 20);
});
it.each([1, 2, 3])(
  "同一人分段回泉口，阶段 %i 的现场补图只结一次且不推进时间、种子",
  (stage) => {
    const s = samples.get(stage)!;
    const got = dispatch(s, mark);
    expect(qiQuote(s, "markSpring").months).toBe(0);
    expect(got).toEqual(dispatch(s, mark));
    expect([got.month, got.seed, got.herbs, got.stones]).toEqual([
      s.month,
      s.seed,
      s.herbs - (stage === 1 ? 1 : 0),
      s.stones + 20,
    ]);
    expect(got.qiJourney.last).toContain(["", "嗅", "护体", "满坡"][stage]!);
    expect(validState(got)).toBe(true);
    expect(dispatch(got, copy)).toBe(got);
    const reload = migrateSave(got);
    expect(dispatch(reload, { ...mark, id: "retry" })).toBe(reload);
  },
);
