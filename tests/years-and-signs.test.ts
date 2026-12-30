import { beforeAll, expect, it } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { highView } from "../src/high-realms/rules";
import { readExchange } from "../src/combat";
import { borrowedWay } from "../src/high-realms/fieldcraft";

const frames: Record<string, State> = {};
beforeAll(() => {
  run("spring", 31897, "late", (s) => {
    const v = s.high!;
    if (!v.duel) frames[v.scene] ??= s;
    else if (!v.duel.turn) frames["fight-" + v.duel.source] ??= s;
  });
}, 20000);
function cmd(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  return dispatch(s, { type: "volume", step, id: "weather-" + step, action });
}
function play(s: State, ...actions: string[]) {
  for (const action of actions) {
    const next = cmd(s, action);
    expect(next, action).not.toBe(s);
    expect(validState(next), action).toBe(true);
    s = migrateSave(JSON.parse(JSON.stringify(next)));
  }
  return s;
}
it("三雷与余雷之间不能搁下去赶集，分念仅结算一回，旧档不重放", () => {
  for (const scene of ["storm1", "storm2", "storm3", "afterbolt"]) {
    const s = frames[scene]!;
    expect(highView(s).list.every((a) => !a.months)).toBe(true);
    expect(cmd(s, "commissionArt")).toBe(s);
  }
  const start = frames.afterbolt!;
  expect(start.high!.formed).toBe(start.month);
  expect(() => migrateSave({ ...start, version: 192 })).toThrow();
  expect(
    validState({ ...start, high: { ...start.high!, formed: start.month - 1 } }),
  ).toBe(false);
  const n = play(start, "divideThunder");
  expect(n.high!.scene).toBe("emerge");
  expect(n.qiJourney.volume!.last).toMatch(/余雷.*破敌.*渡钟/);
  expect([n.month, n.seed, n.herbs]).toEqual([
    start.month,
    start.seed,
    start.herbs,
  ]);
  expect(cmd(n, "divideThunder")).toBe(n);
  const pending = migrateSave({ ...n, version: 192 });
  expect(pending.high!.scene).toBe("afterbolt");
  expect(play(pending, "divideThunder").month).toBe(n.month);
  const old = migrateSave({ ...play(n, "work4"), version: 192 });
  expect(old.high!.scene).toBe("emerge");
  expect(play(old, "split").qiJourney.volume!.last).not.toContain("余雷");
});
it("信先至，百年后才在山门遇人。交谈时不再开放耗月的旁路", () => {
  const early = frames.one!;
  expect(highView(early).frame.story).toMatch(/梨花/);
  expect(highView(early).frame.story).not.toContain("少年");
  const grown = play(early, "grow", "openLetter");
  expect(grown.month).toBeGreaterThan(early.month + 12);
  expect(highView(grown).frame.story).toContain("干透");
  const late = play(grown, "shortHome");
  expect(highView(late).frame.story).toContain("少年");
  expect(cmd(late, "work4")).toBe(late);
  expect(cmd(late, "paths")).toBe(late);
  expect(play(late, "leaveSpace", "sign").month).toBe(late.month);
});
it.each([
  ["seals", "undercurrent"],
  ["test", "inkstone"],
] as const)(
  "在%s循异象，失手不扣年月，辨明才惊动争拓者，读档后仍可循迹",
  (scene, site) => {
    const s = frames[scene]!;
    const before = structuredClone(s);
    const { frame, list } = highView(s);
    const choices = list.filter((a) => a.id.startsWith("seek-"));
    expect(choices).toHaveLength(2);
    expect(frame.story).not.toMatch(/山河砚|澄神玉髓/);
    expect(s).toEqual(before);
    const right = Number(/西峰却|下痕却/.test(frame.story));
    const miss = play(s, choices[1 - right]!.id);
    expect(miss.high!.routes).toEqual(s.high!.routes);
    expect(highView(miss).frame.story).toBe(frame.story);
    const found = play(miss, choices[right]!.id);
    expect(found.high!.routes![site]).toMatchObject({
      since: s.month,
      race: s.month,
      lead: "read",
    });
    expect([found.month, found.seed, found.stones]).toEqual([
      s.month,
      s.seed,
      s.stones,
    ]);
    expect(cmd(found, choices[right]!.id)).toBe(found);
    const arrived = play(found, "follow-" + site);
    expect(arrived.month).toBe(s.month + 2);
    expect(arrived.high!.trip!.place).toBe(site);
    expect(arrived.qiJourney.volume!.trail![site]).toBe(arrived.month);
    expect(highView(arrived).list.some((a) => a.id === "study")).toBe(true);
  },
);
it.each([0, 1] as const)(
  "当年所授第 %i 种法子，影响夺拓、重逢与后学出剑",
  (pick) => {
    const early = frames.one!;
    const latest = structuredClone(early);
    for (const at of [
      "margin",
      "seed",
      "banner",
      "test",
      "return",
      "pass",
    ] as const) {
      const atScene = {
        margin: "return",
        seed: "assembly",
        banner: "seals",
        test: "test",
        return: "emerge",
        pass: "one",
      }[at];
      const moment = structuredClone(frames[atScene]!);
      const visits = latest.qiJourney.volume!.visits;
      if (visits) moment.qiJourney.volume!.visits = visits;
      const reply = play(moment, "fellow-" + at + "-" + pick);
      latest.qiJourney.volume!.visits = reply.qiJourney.volume!.visits!;
    }
    expect(validState(latest)).toBe(true);
    expect(borrowedWay(latest, "inkstone")).toContain(pick ? "聚露" : "白根");
    expect(borrowedWay(latest, "undercurrent")).toContain(pick ? "活扣" : "铃");
    const post = play(latest, "grow", "openLetter");
    expect(highView(post).frame.story).toContain(pick ? "聚露阵" : "剑院");
    const court = play(post, "visitHome", "measure", "pour");
    const unvisited = play(
      early,
      "grow",
      "openLetter",
      "visitHome",
      "measure",
      "pour",
    );
    expect(cmd(unvisited, "tryOldForm")).toBe(unvisited);
    expect(highView(court).frame.story).toContain(pick ? "倒挑" : "三步");
    const hand = play(court, "tryOldForm");
    expect(hand.high!.scene).toBe("oldHall");
    expect(hand.high!.marks).toContain("handBack");
  },
);
it("三式只报合计范围，代价与败势常显，暗招不泄露精确推演", () => {
  const f = {
    herbs: 0,
    damage: 12,
    incoming: 4,
    healing: 0,
    counterRisk: false,
    outcome: "ongoing" as const,
  };
  const moves = ["guard", "strike", "discern"].map((id, i) => ({
    id,
    forecast: { ...f, damage: 12 + i, incoming: 4 - i },
  }));
  const pass = (turn: number, ready = 0, hidden = false) =>
    readExchange(moves, hidden, turn, ready, true, true, true);
  expect(pass(0).outlook).toContain("12～14");
  const plan = pass(0).describe({ ...f, herbs: 1, outcome: "loss" }, "guard");
  expect(plan.hint).toMatch(/耗草 1.*气势将尽/);
  expect(plan.hint).not.toMatch(/破敌|承伤/);
  expect(plan.prediction).toContain("承伤 4");
  expect(pass(0, 1).describe(f, "strike").hint).toContain("破敌 12");
  expect(pass(3).describe(f, "strike").hint).toContain("破敌 12");
  expect(pass(3, 4, true).describe(f, "strike")).toEqual({ hint: "待看虚实" });
  const s = structuredClone(frames["fight-seals"]!);
  s.high!.focus = 0;
  s.high!.duel!.roll = 95;
  const view = highView(s);
  expect(view.list.find((a) => a.id === "guard")?.prediction).toContain("承伤");
  expect(play(s, "auto")).toEqual(play(s, "auto"));
});
it("只认本场亲自拆过的明招，旧战不补认，错招与暗招不登记", () => {
  const s = structuredClone(frames["fight-seals"]!);
  const v = s.high!;
  v.focus = 0;
  v.duel!.roll = 95;
  const action = highView(s).list.find(
    (a) =>
      ["guard", "strike", "discern"].includes(a.id) &&
      a.advice?.includes("破招"),
  )!.id;
  const n = play(s, action);
  expect(n.high!.duel!.reads).toEqual([action]);
  expect(() => migrateSave({ ...n, version: 192 })).toThrow();
  const wrong = play(s, action === "guard" ? "strike" : "guard");
  expect(wrong.high!.duel!.reads).toBeUndefined();
  expect(
    migrateSave({ ...wrong, version: 192 }).high!.duel!.reads,
  ).toBeUndefined();
  const forged = structuredClone(n);
  forged.high!.duel!.reads = ["strike", "strike"];
  expect(validState(forged)).toBe(false);
  v.duel!.roll = 0;
  expect(highView(s).frame.tell).toContain("气机未明");
  expect(play(s, "guard").high!.duel!.reads).toBeUndefined();
});
