import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { run } from "../docs/verification/high-1229/play";
import { page } from "../src/high-realms/page";
import { chamber, traces } from "../src/high-realms/expeditions";
import { traceChoice, tracePlan } from "../src/high-realms/chamber-trace";
import type { Chamber } from "../src/insights/lessons";

let gate: State;
beforeAll(() => {
  run("blade", 92741, "friend", (s) => {
    if (!s.high!.duel && s.high!.scene === "gate") gate ??= s;
  });
});
function move(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  return dispatch(s, { id: "tr-" + step, step, action, type: "volume" });
}
const sequence: Record<Chamber, string> = {
  lastStep: "旧阶 新阶 断阶 新阶 旧阶",
  twinRiver: "灯芯 人影 船影 人影",
  heavenScale: "剑首 剑身 剑身 剑身 剑镡 剑镡",
  inkstone: "东峰 西峰 南峰 北峰",
  starRuins: "外环 内环 外环 锁轴",
  undercurrent: "回潮 二潮 初潮 二潮",
  palace: "白瓶 青瓶 青瓶 墨瓶 墨瓶 墨瓶",
  shuttle: "平刺 挑锋 回剑 挑锋 平刺",
  starSea: "三星 一星 四星 二星 五星",
  hangingStone: "横 竖 横 点",
  skyWall: "浅痕 中痕 深痕 中痕 浅痕",
  thunderWell: "内印 内印 内印 中印 中印 外印",
  headwater: "河瓶 海瓶 河瓶 河瓶 山瓶 海瓶",
};
function answer(s: State) {
  const plan = tracePlan(s)!;
  return (
    "rubbing-" +
    plan.key +
    "-" +
    sequence[plan.key]
      .split(" ")
      .map((x) => plan.objects.indexOf(x))
      .join("")
  );
}

it("十三旁室两种朝向，走痕、回声依次落手，分灵容许换序，唯有正确落印不耗月", () => {
  expect(Object.keys(sequence).sort()).toEqual(Object.keys(traces).sort());
  for (const place of Object.keys(sequence) as Chamber[])
    for (const side of [0, 1] as const) {
      const s = structuredClone(gate);
      s.high!.trip = { place, side, step: 0, detour: true };
      s.high!.routes = { [place]: { since: s.month } };
      const p = page(s);
      chamber(p, place);
      const plan = tracePlan(s)!;
      const ok = answer(s);
      expect(traceChoice(p, ok)?.months, place).toBe(0);
      expect(
        traceChoice(p, "rubbing-" + place + "-" + "0".repeat(plan.length))
          ?.months,
      ).toBe(1);
      const swap =
        ok.slice(0, -plan.length) +
        ok.slice(1 - plan.length) +
        ok.at(-plan.length);
      expect(traceChoice(p, swap)?.months, place).toBe(
        plan.kind === "share" ? 0 : 1,
      );
      s.month += traces[place]!.months + 1;
      expect(traceChoice(p, ok)).toBeUndefined();
    }
});
it("天外断层亲入旁室，可失手折返再取拓，伪造、重复和过时操作均无效", () => {
  const outside = move(move(gate, "paths"), "visit-skyWall");
  const s = move(outside, "sideRoom");
  const ok = answer(s);
  expect(move(outside, ok)).toBe(outside);
  for (const fake of [
    "chamberTrace",
    ok + "1",
    ok.slice(0, -1),
    ok.replace("skyWall", "starSea"),
    "rubbing-skyWall-49998",
  ])
    expect(move(s, fake)).toBe(s);
  const lost = move(s, "rubbing-skyWall-00000");
  expect(lost.month).toBe(s.month + 1);
  expect(lost.high!.trip!.detour).toBeUndefined();
  expect(lost.qiJourney.volume!.last).toContain("深痕");
  const again = move(lost, "sideRoom");
  const won = move(again, ok);
  expect(won.month).toBe(lost.month);
  expect(won.high!.routes!.skyWall!.path).toBe("solo");
  expect(won.high!.trip!.step).toBe(1);
  expect(validState(won)).toBe(true);
  expect(migrateSave(JSON.parse(JSON.stringify(won)))).toEqual(won);
  expect(move(again, ok)).toEqual(won);
  expect(move(won, ok)).toBe(won);
});

it("末月失手只能辨灰，旧档仍按原定期限落印", () => {
  const gateRoom = move(move(move(gate, "paths"), "visit-skyWall"), "sideRoom");
  const atEnd = structuredClone(gateRoom);
  const route = atEnd.high!.routes!.skyWall!;
  delete route.race;
  route.since = atEnd.month - traces.skyWall!.months;
  expect(tracePlan(atEnd)?.last).toBe(true);
  const ok = answer(atEnd);
  const won = move(atEnd, ok);
  expect(won.high!.routes!.skyWall!.path).toBe("solo");
  expect(won.month).toBe(atEnd.month);
  const lost = move(atEnd, "rubbing-skyWall-00000");
  expect(lost.qiJourney.volume!.last).toContain("拓片已失");
  const late = move(lost, "sideRoom");
  expect(tracePlan(late)).toBeUndefined();
  expect(move(late, ok)).toBe(late);
  expect(move(late, "readAsh").high!.routes!.skyWall!.path).toBe("late");
});
