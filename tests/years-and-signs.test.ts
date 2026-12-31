import { beforeInsights } from "./before-atlas";
import { bladeLead } from "../src/high-realms/tide-blade";
import { transfer } from "../src/economy/holdings";
import { done } from "../src/household/record";
import { wenEnd } from "../src/household/lifetime";
import { afterRetreat } from "../src/abode/seasons";
import { keepsakes } from "../src/household/keepsakes";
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
  expect(start.qiJourney.volume!.feedback).toContain("寿元 +500 年");
  expect(start.high!.formed).toBe(start.month);
  expect(() => migrateSave({ ...beforeInsights(start), version: 192 })).toThrow();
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
  const pending = migrateSave({ ...beforeInsights(n), version: 192 });
  expect(pending.high!.scene).toBe("afterbolt");
  expect(play(pending, "divideThunder").month).toBe(n.month);
  const old = migrateSave({ ...beforeInsights(play(n, "work4")), version: 192 });
  expect(old.high!.scene).toBe("emerge");
  expect(play(old, "split").qiJourney.volume!.last).not.toContain("余雷");
});
it("长闭关报出实际增长的丹元和婴元，不把出关当作过关", () => {
  for (const realm of [2, 3]) {
    const s = Object.values(frames).find(s => s.realm === realm && !s.high!.duel &&
      highView(s).list.some(a => a.id === "grow" && !a.blocked))!;
    const n = play(s, "grow");
    const gain = n.high!.power - s.high!.power;
    expect(gain).toBeGreaterThan(0);
    expect(n.qiJourney.volume!.feedback).toContain((realm === 2 ? "丹元 +" : "婴元 +") + gain);
  }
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
  const paid = { ...f, herbs: 1 };
  const hidden = pass(3, 4, true).describe(paid, "guard", "", "vialStream");
  expect(hidden.hint).toMatch(/耗草 1 株.*引药.*待看虚实/);
  expect(hidden.hint).not.toMatch(/回气|破敌|承伤/);
  expect(hidden.prediction).toBeUndefined();
  const bind = pass(0).describe(paid, "guard", "", "springBind");
  for (const text of [bind.hint, bind.prediction]) {
    expect(text).toMatch(/耗草 1 株.*催藤/);
    expect(text).not.toMatch(/回气/);
  }
  const s = structuredClone(frames["fight-seals"]!);
  s.high!.focus = 0;
  s.high!.duel!.roll = 95;
  const view = highView(s);
  expect(view.list.find((a) => a.id === "auto")!.hint).not.toMatch(/药|草/);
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
  expect(() => migrateSave({ ...beforeInsights(n), version: 192 })).toThrow();
  const wrong = play(s, action === "guard" ? "strike" : "guard");
  expect(wrong.high!.duel!.reads).toBeUndefined();
  expect(
    migrateSave({ ...beforeInsights(wrong), version: 192 }).high!.duel!.reads,
  ).toBeUndefined();
  const forged = structuredClone(n);
  forged.high!.duel!.reads = ["strike", "strike"];
  expect(validState(forged)).toBe(false);
  v.duel!.roll = 0;
  expect(highView(s).frame.tell).toContain("气机未明");
  expect(play(s, "guard").high!.duel!.reads).toBeUndefined();
});

it("出关只见有来历的旧物，延寿、早逝和读档按实际经历分别处理", () => {
  const before = structuredClone(frames.test!);
  const high = before.high!;
  high.marks = high.marks.filter((k) => k !== "lostWen" && k !== "wen");
  high.marks.push("wen");
  before.month = wenEnd(before) - 360;
  before.journey.branch = "dan";
  const later = structuredClone(before);
  later.month += 360;
  expect(keepsakes(before).some((item) => item.school)).toBe(false);
  expect(keepsakes(later).find((item) => item.school)?.title).toContain("温蘅");
  expect(afterRetreat(later, before)).toContain("温蘅用旧的针囊");
  expect(
    afterRetreat({ ...later, month: later.month + 240 }, later),
  ).not.toContain("温蘅");
  const extended = structuredClone(later);
  done(extended, "wenRoot");
  expect(keepsakes(extended).some((item) => item.school)).toBe(false);
  const gone = structuredClone(later);
  gone.high!.marks = ["lostWen"];
  expect(keepsakes(gone).some((item) => item.school)).toBe(false);
  const grown = play(frames.one!, "grow");
  expect(grown.qiJourney.volume!.feedback).toMatch(/闭关.*年.*岁至/);
  const saved = JSON.parse(JSON.stringify(grown));
  expect(keepsakes(migrateSave(saved))).toEqual(keepsakes(grown));
  expect(grown).toEqual(saved);
});

it("沉钟可窥潮纹剑，枯荣引火须带着灵瓶，花开当月仍需争莲", () => {
  const s = structuredClone(frames.pool!);
  transfer(s, 4800);
  const lead = bladeLead(frames.bell!)!;
  expect(lead.art).toContain("引血归根");
  expect(lead.fire).toContain("枯荣");
  const start = highView(s).list;
  expect(start.find((a) => a.id === "lotus")?.hint).toContain("将错过取剑胚");
  expect(start.find((a) => a.id === "embryo")?.hint).not.toContain("错过");
  expect(cmd(s, "fireBlade")).toBe(s);
  const blank = play(s, "embryo");
  const list = highView(blank).list;
  expect(list.find((a) => a.id === "fireBlade")?.hint).not.toContain("错过");
  expect(list.find((a) => a.id === "sword")?.hint).toContain("将错过净莲首采");
  const fast = play(blank, "fireBlade");
  expect(fast.month).toBe(s.month + 6);
  expect(fast.stones).toBe(s.stones - 4800);
  expect(fast.treasures.artifacts).toContain("tideBlade");
  expect(fast.qiJourney.volume!.last).toContain("引血归根");
  expect(highView(fast).frame.story).toContain("正是首采");
  expect(play(fast, "lotus", "dew").high!.duel!.source).toBe("dew");
  expect(cmd(fast, "fireBlade")).toBe(fast);
  expect(cmd(fast, "sword")).toBe(fast);
  expect(play(s, "embryo", "fireBlade")).toEqual(fast);
  const slow = play(blank, "sword");
  expect(slow.month).toBe(s.month + 9);
  expect(slow.stones).toBe(s.stones - 3600);
  expect(slow.treasures.artifacts).toContain("tideBlade");
  expect(cmd(slow, "lotus")).toBe(slow);
  expect(play(slow, "pool").high!.duel!.source).toBe("pool");
});

it("误期、未领悟、停用本门、收瓶或灵石不足都不能抢火，留胚能改日再温", () => {
  const s = structuredClone(frames.pool!);
  transfer(s, 4800);
  const blank = play(s, "embryo");
  for (const lose of [
    (x: State) => {
      x.month++;
    },
    (x: State) => {
      x.qiJourney.traces = ["mortar"];
    },
    (x: State) => {
      x.outerSea.method = "clear";
    },
    (x: State) => {
      x.journey.equipped = null;
    },
    (x: State) => {
      transfer(x, -1200);
    },
  ]) {
    const state = structuredClone(blank);
    lose(state);
    expect(cmd(state, "fireBlade")).toBe(state);
    expect(
      highView(state).list.some((a) => a.id === "sword" && !a.blocked),
    ).toBe(true);
  }
  const duel = play(blank, "lotus");
  expect(cmd(duel, "fireBlade")).toBe(duel);
  expect(cmd(duel, "sword")).toBe(duel);
  expect(highView(duel).list.every((a) => !a.months)).toBe(true);
  const late = play(duel, "yieldLotus", "sword");
  expect(late.itemGrowth.golden.blade).toBe("attuned");
  expect(cmd(late, "lotus")).toBe(late);
});
