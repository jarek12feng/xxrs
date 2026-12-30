import { beforeAll, expect, test } from "vitest";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { play } from "../docs/verification/first-volume-1228/play";
import { journey } from "../docs/verification/second-volume-1228/play";
import { run } from "../docs/verification/high-1229/play";
import { meetingNow } from "../src/relationships/visits/meetings";
import {
  windows,
  type Window,
  type Visit,
} from "../src/relationships/visits/record";
import {
  replies,
  schoolEcho,
  afterYears,
} from "../src/relationships/visits/affairs";
import { profiles } from "../src/relationships/people";

const samples = new Map<Window, State>();
beforeAll(() => {
  const take = (s: State) => {
    const m = meetingNow(s);
    if (m && !samples.has(m.at)) samples.set(m.at, s);
  };
  play("spring", 31897, "give", take);
  journey("spring", 31897, "give", take, false, false, false, "late");
  run("spring", 31897, "late", take);
}, 20000);
function at(key: Window) {
  return structuredClone(samples.get(key)!);
}
function command(s: State, pick: number) {
  const event = meetingNow(s)!;
  return {
    type: "volume" as const,
    step: s.qiJourney.volume!.step,
    action: replies(s, event)[pick]!.id,
    id: "choice-" + event.at,
  };
}
test("不回信也能遇见，略过不自动写入交情", () => {
  expect([...samples.keys()]).toEqual(windows);
  for (const s of samples.values())
    expect(s.qiJourney.volume!.visits).toBeUndefined();
  expect(schoolEcho(at("last"))).toBe("");
});
test.each([0, 1])(
  "把第 %i 种答法的旧事带到后来的场景，署名和留白各有收尾",
  (pick) => {
    let visits: Visit[] | undefined;
    const lines: Partial<Record<Window, string>> = {};
    for (const key of windows) {
      const s = at(key);
      if (visits) s.qiJourney.volume!.visits = visits;
      const event = meetingNow(s)!;
      lines[key] = event.line;
      const c = command(s, pick);
      expect(profiles(s, [])[0]?.reply[pick]?.id).toBe(c.action);
      const n = dispatch(s, c);
      expect(n).not.toBe(s);
      expect([n.month, n.seed, n.herbs, n.stones]).toEqual([
        s.month,
        s.seed,
        s.herbs,
        s.stones,
      ]);
      expect(validState(n)).toBe(true);
      expect(meetingNow(n)).toBeUndefined();
      expect(dispatch(n, { ...c, id: "again", step: c.step + 1 })).toBe(n);
      const saved = migrateSave(JSON.parse(JSON.stringify(n)));
      visits = saved.qiJourney.volume!.visits;
      expect(visits?.at(-1)).toEqual({
        at: key,
        pick,
        month: s.month,
        who: event.who,
      });
      if (key === "pass")
        expect(n.high!.focus).toBe(Math.min(4, s.high!.focus + 1));
      if (key === "last")
        expect(schoolEcho(saved)).toContain(pick ? "末页" : "署名");
    }
    for (const [key, a, b] of [
      ["ford", "两短一长", "活扣"],
      ["soil", "碎瓦", "分渠"],
      ["fourth", "印子", "一寸"],
      ["margin", "斜锋", "空白"],
      ["seed", "小盆", "山涧"],
      ["return", "白根", "聚露阵"],
      ["last", "剑痕", "新叶"],
    ] as const)
      expect(lines[key]).toContain(pick ? b : a);
  },
);
test("不能凭空得到推演，也不能拿剑院旧课替丹堂合阵", () => {
  const s = at("pass");
  const without = dispatch(s, command(s, 0));
  expect(without.high!.focus).toBe(s.high!.focus);
  s.qiJourney.volume!.visits = (["margin", "test"] as const).map((key) => ({
    at: key,
    who: "shao",
    month: at(key).month,
    pick: 0,
  }));
  expect(dispatch(s, command(s, 1)).high!.focus).toBe(s.high!.focus);
  s.high!.focus = 4;
  expect(dispatch(s, command(s, 0)).high!.focus).toBe(4);
});
test("忽略过期回话、非法选项、交战和终局", () => {
  const s = at("feet"),
    c = command(s, 0);
  expect(dispatch(s, { ...c, step: c.step - 1 })).toBe(s);
  expect(dispatch(s, { ...c, action: "fellow-feet-2" })).toBe(s);
  s.qiJourney.volume!.scene = "duel";
  expect(dispatch(s, c)).toBe(s);
  const end = at("last"),
    reply = command(end, 1);
  end.status = "complete";
  expect(dispatch(end, reply)).toBe(end);
  const late = at("soil");
  late.month = 1800;
  expect(meetingNow(late)).toBeUndefined();
});
test("旧档不补造来往，拒绝假冒来信、越时和重复", () => {
  const s = at("feet"),
    n = dispatch(s, command(s, 1));
  expect(
    migrateSave({ ...s, version: 189 }).qiJourney.volume!.visits,
  ).toBeUndefined();
  expect(() => migrateSave({ ...n, version: 189 })).toThrow();
  const b = n.qiJourney.volume!,
    r = b.visits![0]!;
  for (const bad of [
    [],
    [r, r],
    [{ ...r, who: "xu" }],
    [{ ...r, month: n.month + 1 }],
    [{ ...r, pick: 2 }],
    [{ ...r, at: "last", who: "school" }],
  ]) {
    expect(
      validState({
        ...n,
        qiJourney: { ...n.qiJourney, volume: { ...b, visits: bad } },
      }),
    ).toBe(false);
  }
});
test("长关接住拓谱旧事，短暂离开时没有出关消息", () => {
  const s = at("margin"),
    n = dispatch(s, command(s, 1));
  function retreat(months: number) {
    const t = structuredClone(n);
    t.month += months;
    t.high!.power = 299;
    afterYears(n, t, "grow");
    return t;
  }
  expect(retreat(35).log).toEqual(n.log);
  expect(retreat(36).log[0]?.text).toContain("倒画的剑谱");
});
