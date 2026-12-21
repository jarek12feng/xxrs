import { findCombatRoute } from "../tools/foundation-tactics-audit";
import { withoutChronicle, withoutShadows } from './legacy-world';
import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { expect, it } from "vitest";
import {
  dispatch,
  validState,
  migrateSave,
  type State,
} from "../src/core";
import {
  journeyPlayer,
  journeyCheckpoint,
} from "../tools/foundation-journey-checkpoint";
import { pactQuote, runPact, type PactAction } from "../src/secret-pact/rules";
import { freshSecretPact } from "../src/secret-pact/state";
import { foundationExchange } from "../src/foundation-journey/combat";
import { foundationMoveSetup } from "../src/foundation-journey/battle-cues";
import { messageStatus } from "../src/correspondence/rules";
import { eligibleOffice } from "../src/recognition/rules";
import { pactView } from "../src/secret-pact/view";
import { chronicleView } from "../src/proof-chronicle/rules";
const send = (
  s: State,
  action: PactAction,
  id = `pact-${s.seen.length}-${action}`,
) => dispatch(s, { type: "secretPact", action, id });
const cache = new Map<string, State>();
function ready(main: "spring" | "blade" | "breath" = "spring") {
  if (cache.has(main)) return structuredClone(cache.get(main)!);
  const p = journeyPlayer(
    journeyCheckpoint("male", false, main === "blade" ? "sword" : "wood", main),
  );
  p.act({ kind: "travel", destination: "ferry" });
  p.send({ type: "secretPact", action: "promise" });
  expect(p.state.secretPact.stage).toBe("promised");
  expect(p.state.foundationJourney.cultivation).toBeLessThan(200);
  expect(pactQuote(p.state, "enterLight").error).toContain("中期");
  p.fight("well");
  p.act({ kind: "inherit", technique: main });
  p.fight("application");
  p.cultivate(200);
  p.fight("exit");
  p.act({ kind: "ferryOutcome", outcome: "escort" });
  p.act({ kind: "travel", destination: "frontier" });
  while (p.state.stones < 100)
    p.send({ type: "advance", activity: "work", months: 12 });
  while (p.state.herbs < 30) p.send({ type: "supplies" });
  p.act({ kind: "routePrepare", route: "frontier", method: "service" });
  p.act({ kind: "routeChoose", route: "frontier", choice: "careful" });
  p.fight("frontier");
  expect(validState(p.state)).toBe(true);
  expect(pactView(p.state).next).toContain("已取过主材");
  const departure = p.state.month;
  p.send({ type: "wayfaring", action: { kind: "visit", site: "zhaoxuan", mode: "land" } });
  const journey = p.state.log.filter(row => row.month > departure);
  expect(journey.filter(row => row.text.includes("沿陆路赶路耗时"))).toHaveLength(p.state.month - departure);
  expect(pactView(p.state).next).toContain("阵脚");
  expect(p.state.secretPact.site).toBe("zhaoxuan");
  cache.set(main, p.state);
  return structuredClone(p.state);
}
function enter(s: State, action: "enterAnchor" | "enterLight") {
  let n = send(s, action);
  const moves = action === "enterLight" ? ["guardFlow","breakFlow","readFlow"] as const : ["guardFlow","readFlow","breakFlow"] as const;
  for (const a of moves) n = send(n, a);
  expect(n.secretPact.trial).toBe("division");
  return n;
}
function prepare(s: State) {
  const p = journeyPlayer(s);
  for (const technique of [s.journey.main!, "guard"] as const) {
    while (p.state.growth.training[technique] < 2) {
      const before = p.state.growth.training[technique];
      p.send({ type: "trainTechnique", technique });
      expect(p.state.growth.training[technique]).toBe(before + 1);
    }
  }
  p.cultivate(350);
  return p.state;
}
it("a promise precedes the realm gate; optional decline can be reversed without elapsed-time punishment", () => {
  const p = journeyPlayer(journeyCheckpoint());
  p.act({ kind: "travel", destination: "ferry" });
  p.send({ type: "secretPact", action: "decline" });
  expect(p.state.secretPact.stage).toBe("declined");
  p.send({ type: "secretPact", action: "promise" });
  const month = p.state.secretPact.promisedMonth;
  p.send({ type: "advance", activity: "work", months: 12 });
  expect(p.state.secretPact.promisedMonth).toBe(month);
  expect(p.state.secretPact.stage).toBe("promised");
  expect(validState(p.state)).toBe(true);
  const noGate = ready();
  noGate.foundationJourney.cultivation = 199;
  expect(send(noGate, "enterAnchor")).toEqual(noGate);
});
it.each(["spring", "blade", "breath"] as const)(
  "%s prepares and wins the exclusive reward without replaying the cleared route",
  (main) => {
    const initial = prepare(ready(main)),
      entered = enter(initial, "enterAnchor");
    expect(entered.month).toBe(initial.month + 1);
    expect(entered.herbs).toBe(initial.herbs - 2);
    expect(send(entered, "exchange")).toEqual(entered);
    const p = journeyPlayer(send(entered, "insist"));
    p.fight("pactRival");
    const n = p.state;
    expect(n.secretPact.manual).toBe(true);
    expect(n.stones).toBe(entered.stones);
    expect(validState(n)).toBe(true);
    expect(send(n, "exchange")).toEqual(n);
    expect(n.foundationJourney.won).toEqual([
      ...initial.foundationJourney.won,
      "pactRival",
    ]);
    expect(send(n, "supplies")).toEqual(n);
    p.act({ kind: "travel", destination: "frontier" });
    p.act({ kind: "routeProcess", route: "frontier", method: "self" });
    expect(p.state.foundationJourney.growth.refined).toBe(true);
    expect(eligibleOffice(p.state)).toBe(2);
    expect(p.state.recognition.deeds).toEqual([]);
    expect(validState(p.state)).toBe(true);
  },
);
it("yield pays once and does not grant the exclusive method; exchange cannot spend missing resources", () => {
  const s = enter(ready(), "enterLight");
  const poor = structuredClone(s);
  poor.stones = 0;
  expect(send(poor, "exchange")).toEqual(poor);
  const n = send(s, "yield", "yield-once");
  expect(n.stones).toBe(s.stones + 240);
  expect(n.secretPact.manual).toBe(false);
  expect(send(n, "yield", "yield-once")).toEqual(n);
  expect(send(n, "yield")).toEqual(n);
  expect(validState(n)).toBe(true);
});
it("让出的照玄护脉法在断碑驿第三招出现，试剑可撤回、续档且不添伤", () => {
  const yielded = send(enter(ready(), "enterAnchor"), "yield");
  expect(yielded.correspondence.letters.some(l => l.id === "pact:spar")).toBe(false);
  const exited = (["guardFlow", "readFlow", "breakFlow"] as const).reduce(
    (s, action) => send(s, action), yielded,
  );
  expect(exited.secretPact.last).toContain("断碑驿");
  expect(exited.correspondence.letters.some(l => l.id === "pact:spar")).toBe(false);
  expect(send(exited, "spar")).toBe(exited);
  const oldSave = migrateSave({ ...withoutShadows(exited), version: 89 });
  expect(oldSave.secretPact.sparred).toBeUndefined();
  const traveler = journeyPlayer(oldSave);
  traveler.send({ type: "wayfaring", action: { kind: "visit", site: "brokenStele", mode: "land" } });
  const arrived = traveler.state;
  expect(arrived.secretPact.site).toBe("brokenStele");
  expect(arrived.month).toBeGreaterThan(exited.month);
  const invitation = arrived.correspondence.letters.find(l => l.id === "pact:spar")!;
  expect(invitation?.sender).toBe("贺崇");
  expect(pactView(arrived).actions.some(a => a.action === "confront")).toBe(false);

  const started = send(arrived, "spar");
  expect(send(started, "breakFlow").secretPact.last).toContain("右肘仍往前送");
  const second = send(started, "guardFlow");
  expect(send(second, "breakFlow").secretPact.last).toContain("右边砂石又响一声");
  const third = send(second, "readFlow");
  expect(pactView(third).next).toContain("如今他右腕在转");
  expect(validState(third)).toBe(true);
  expect(() => migrateSave({ ...withoutShadows(third), version: 89 })).toThrow();
  const rash = send(migrateSave(JSON.parse(JSON.stringify(third))), "breakFlow");
  expect(rash.secretPact.hazard).toMatchObject({ hp: 55, progress: 2, turn: 3 });
  expect(rash.secretPact.last).toContain("剑脊压住你的剑");
  const withdrew = send(rash, "withdrawFlow");
  expect(withdrew.secretPact.sparred).toBeUndefined();
  expect(send(withdrew, "spar").secretPact.hazard?.progress).toBe(0);
  const failed = send(send(rash, "breakFlow"), "breakFlow");
  expect(failed.secretPact.hazard).toBeNull();
  expect(failed.injury).toBe(arrived.injury);

  const completed = send(rash, "readFlow");
  expect(completed.secretPact.last).toContain("照玄护脉法接上了这记回锋");
  expect(completed.secretPact.sparred).toBe(true);
  expect(completed.secretPact.manual).toBe(false);
  expect(completed.month).toBe(arrived.month);
  expect(completed.herbs).toBe(arrived.herbs);
  expect(completed.stones).toBe(arrived.stones);
  expect(completed.seed).toBe(arrived.seed);
  expect(completed.correspondence.letters.filter(l => l.id === invitation.id)).toHaveLength(1);
  expect(messageStatus(completed, invitation)).toBe("已在断碑驿拆过三招");
  expect(migrateSave(JSON.parse(JSON.stringify(completed)))).toEqual(completed);
  expect(send(completed, "spar")).toBe(completed);
});
it("遵守照玄分取约定让叶照接绳，独自离府的失误保留原承伤", () => {
  const entered = enter(ready(), "enterAnchor");
  const yielded = send(entered, "yield");
  const reachedForSlip = send(entered, "seize");
  expect(reachedForSlip.secretPact.outcome).toBe("none");
  const memory = chronicleView(reachedForSlip).find(entry => entry.fact === "pactSeize");
  expect(memory?.detail).toContain("贺崇的剑就横在了石台上");
  const seizedThenLeft = send(reachedForSlip, "leave");
  expect(seizedThenLeft.secretPact.manual).toBe(false);
  expect(chronicleView(migrateSave(seizedThenLeft)).find(entry => entry.fact === "pactSeize")).toEqual(memory);
  expect(pactView(yielded).next).toContain("叶照在门外把绳收紧");
  expect(pactView(yielded).next).toContain("失误承伤 25");
  expect(pactView(seizedThenLeft).next).toContain("失误承伤 35");
  const supported = send(migrateSave(yielded), "breakFlow");
  const solo = send(migrateSave(seizedThenLeft), "breakFlow");
  expect(supported.secretPact.hazard?.hp).toBe(75);
  expect(solo.secretPact.hazard?.hp).toBe(65);
  expect(supported.secretPact.last).toContain("叶照接稳绳尾");
  expect(supported.month).toBe(solo.month);
  expect(validState(supported)).toBe(true);
  expect(validState(solo)).toBe(true);
});
it.each(["insist", "seize"] as const)(
  "%s leads to actual battle and durable, different relationships",
  (choice) => {
    const s = send(enter(prepare(ready()), "enterAnchor"), choice);
    expect(s.secretPact.aggressor).toBe(
      choice === "insist" ? "rival" : "player",
    );
    const p = journeyPlayer(s);
    p.fight("pactRival");
    expect(p.state.secretPact.manual).toBe(true);
    expect(p.state.secretPact.outcome).toBe(
      choice === "insist" ? "won" : "seized",
    );
    expect(p.state.foundationJourney.cultivation).toBe(
      s.foundationJourney.cultivation,
    );
    expect(p.state.stones).toBe(s.stones);
    expect(validState(p.state)).toBe(true);
    expect(pactQuote(p.state, "supplies").error).toBeTruthy();
    expect(pactView(p.state).relationship).toContain(
      choice === "insist" ? "作证" : "失信",
    );
    // 夺法后结清需 240 灵石；这个夹具验证关系结果，不验证恰好穷到付不起，
    // 所以不足时先做工补足（路线经济调低宗门奖励后，旧夹具会差 4 灵石）。
    let settledFrom = p.state;
    if (choice === "seize" && settledFrom.stones < 240) {
      const funded = journeyPlayer(settledFrom);
      while (funded.state.stones < 240)
        funded.send({ type: "advance", activity: "work", months: 1 });
      settledFrom = funded.state;
    }
    const n = send(settledFrom, "settle");
    expect(n.secretPact.settled).toBe(true);
    expect(n.secretPact.manual).toBe(true);
    expect(n.stones).toBe(settledFrom.stones - (choice === "seize" ? 240 : 0));
    expect(validState(n)).toBe(true);
    expect(
      dispatch(n, {
        id: "again-fight",
        type: "foundationJourney",
        action: { kind: "battle", battle: "pactRival" },
      }),
    ).toEqual(n);
  },
);
it("retreat retains the route material; pursuit remains possible and peace closes it", () => {
  const initial = send(enter(ready(), "enterLight"), "insist");
  const p = journeyPlayer(initial);
  p.act({ kind: "battle", battle: "pactRival" });
  p.act({ kind: "withdraw" });
  expect(p.state.secretPact.outcome).toBe("retreated");
  expect(p.state.injury).toBe(initial.injury);
  expect(p.state.foundationJourney.won).toEqual(initial.foundationJourney.won);
  expect(validState(p.state)).toBe(true);
  const restored = migrateSave(JSON.parse(JSON.stringify(p.state)));
  const chase = journeyPlayer(prepare(restored));
  chase.fight("pactRival");
  expect(chase.state.secretPact.manual).toBe(true);
  const peace = send(restored, "settle");
  expect(pactView(peace).fight).toBe(false);
  expect(validState(peace)).toBe(true);
  const continued = journeyPlayer(peace);
  continued.act({ kind: "travel", destination: "frontier" });
  continued.act({ kind: "routeProcess", route: "frontier", method: "self" });
  expect(continued.state.foundationJourney.growth.refined).toBe(true);
});
it("preparing a retreat and preserving trust change actual incoming damage", () => {
  const base = ready();
  const start = (anchor: boolean, choice: "insist" | "seize") =>
    dispatch(send(enter(base, anchor ? "enterAnchor" : "enterLight"), choice), {
      type: "foundationJourney",
      action: { kind: "battle", battle: "pactRival" },
      id: `fight-${anchor}-${choice}`,
    });
  const a = start(true, "insist"),
    b = start(false, "insist"),
    c = start(true, "seize");
  expect(foundationExchange(a, "strike")!.incoming).toBeLessThan(
    foundationExchange(b, "strike")!.incoming,
  );
  expect(foundationExchange(a, "strike")!.incoming).toBeLessThan(
    foundationExchange(c, "strike")!.incoming,
  );
  const withManual = structuredClone(a);
  withManual.secretPact.manual = true;
  withManual.foundationJourney.duel!.effect = "guard";
  a.foundationJourney.duel!.effect = "guard";
  expect(foundationExchange(withManual, "discern")!.damage).toBe(
    foundationExchange(a, "discern")!.damage + 60,
  );
});
it("locks and interrupted travel cannot debit, award or enter; new records survive deterministic save roundtrips", () => {
  const s = ready();
  const dead = { ...s, status: "dead" as const };
  expect(send(dead, "enterLight")).toEqual(dead);
  const interrupted = runPact(s, "enterAnchor", "interrupt", (x) => ({
    ...x,
    status: "dead",
    month: x.month + 1,
  }));
  expect(interrupted.herbs).toBe(s.herbs);
  expect(interrupted.secretPact.stage).toBe("promised");
  const a = send(send(s, "enterAnchor"), "exchange"),
    b = send(send(s, "enterAnchor"), "exchange");
  expect(a).toEqual(b);
  expect(migrateSave(JSON.parse(JSON.stringify(a)))).toEqual(a);
  const old: any = structuredClone(withoutChronicle(s));
  old.version = 24;
  old.sense = Math.min(12, old.sense);
  delete old.spirit;
  delete old.secretPact;
  const migrated = migrateSave(old);
  expect(migrated.secretPact).toEqual(freshSecretPact());
  expect(old.version).toBe(24);
  expect(() =>
    migrateSave({ ...a, secretPact: { ...a.secretPact, outcome: "seized" } }),
  ).toThrow();
  expect(() =>
    migrateSave({ ...a, secretPact: { ...a.secretPact, manual: true } }),
  ).toThrow();
  expect(() => migrateSave({ ...a, version: 999 })).toThrow();
  expect(validState(createGame("新角色", "wood"))).toBe(true);
});

it("a failed attempt awards no treasure; recovery and preparation allow a later victory", () => {
  const initial = send(enter(ready(), "enterLight"), "insist");
  const p = journeyPlayer(initial);
  p.act({ kind: "battle", battle: "pactRival" });
  for (let i = 0; i < 12 && p.state.foundationJourney.duel; i++)
    p.act({ kind: "move", move: "strike" });
  expect(p.state.secretPact.outcome).toBe("retreated");
  expect(p.state.secretPact.manual).toBe(false);
  expect(p.state.injury).toBe(initial.injury + 2);
  expect(p.state.foundationJourney.won).toEqual(initial.foundationJourney.won);
  while (p.state.injury)
    p.send({ type: "advance", activity: "rest", months: 1 });
  const trained = journeyPlayer(prepare(p.state));
  trained.fight("pactRival");
  expect(trained.state.secretPact.manual).toBe(true);
  expect(validState(trained.state)).toBe(true);
  const final = trained.state;
  trained.act({ kind: "battle", battle: "pactRival" });
  expect(trained.state).toEqual(final);
});
it("treasure mitigates a later battle only after guard into discern", () => {
  const p = journeyPlayer(
    send(enter(prepare(ready()), "enterAnchor"), "insist"),
  );
  p.fight("pactRival");
  p.act({ kind: "travel", destination: "home" });
  p.act({ kind: "battle", battle: "rank1" });
  expect(p.state.foundationJourney.duel).not.toBeNull();
  expect(foundationMoveSetup(p.state, "guard")).toContain("下合接凝神辨影");
  p.act({ kind: "move", move: "guard" });
  expect(foundationMoveSetup(p.state, "discern")).toContain("照玄护脉法");
  const without = structuredClone(p.state);
  without.secretPact.manual = false;
  const actual = foundationExchange(p.state, "discern")!;
  const baseline = foundationExchange(without, "discern")!;
  expect(actual.effects).toContain("pact-manual");
  expect(baseline.effects).not.toContain("pact-manual");
  expect(actual.damage).toBe(baseline.damage + 60);
  expect(actual.incoming).toBe(Math.max(0, baseline.incoming - 30));
  expect(foundationExchange(p.state, "strike")).toEqual(
    foundationExchange(without, "strike"),
  );
  expect(p.state.correspondence.letters.some(l => l.id === "pact:spar")).toBe(false);
  const previous = p.state.foundationJourney.duel!;
  p.act({ kind: "move", move: "discern" });
  expect(p.state.foundationJourney.duel?.enemy ?? 0).toBe(Math.max(0, previous.enemy - actual.damage));
});

it("keeps compensation and mailed supplies unclaimed when storage is full", () => {
  const s = enter(ready(), "enterLight");
  s.stones = 1e9;
  expect(pactView(s).actions.find((x) => x.action === "yield")?.error).toBe(
    "资源超过可保存上限",
  );
  expect(send(s, "yield", "capacity-yield")).toBe(s);
  expect(s.secretPact.stage).toBe("inside");
  const filed = dispatch(s, {type:"buyMaterials", tier:1, count:12, id:"pack-stones"});
  expect(filed.stones).toBe(1e9 - 240);
  expect(filed.materials?.foundation).toBe((s.materials?.foundation ?? 0) + 12);
  expect(filed.secretPact).toEqual(s.secretPact);
  expect(dispatch(filed, {type:"buyMaterials", tier:1, count:1, id:"unneeded"})).toBe(filed);
  const paid = send(filed, "yield", "capacity-yield");
  expect(paid.stones).toBe(1e9);
  expect(paid.secretPact.outcome).toBe("yield");
  let exited = paid;
  for (const a of ["guardFlow", "readFlow", "breakFlow"] as const)
    exited = send(exited, a);
  Object.assign(paid, exited);
  paid.growth.medicines.healing = 1e9 - 1;
  expect(send(paid, "supplies", "capacity-supplies")).toBe(paid);
  expect(paid.secretPact.supplies).toBe(false);
  paid.growth.medicines.healing--;
  const n = send(paid, "supplies", "capacity-supplies");
  expect(n.growth.medicines.healing).toBe(1e9);
  expect(n.secretPact.supplies).toBe(true);
  expect(send(migrateSave(n), "supplies", "another-claim")).toEqual(n);
});

it("keeps the vested division when a full purse and herb bag require a return to the road", () => {
  const full = enter(ready(), "enterLight");
  full.stones = 1e9;
  full.materials = { foundation: 1e9, golden: 0, nascent: 0 };
  const road = dispatch(full, {type:"foundationJourney", action:{kind:"travel",destination:"frontier",mode:"land"}, id:"return-with-full-bag"});
  expect(road.secretPact.site).toBe("away");
  expect(road.secretPact.trial).toBe("division");
  expect(road.month).toBe(full.month + 1);
  expect(validState(road)).toBe(true);
  const back = dispatch(road, {type:"wayfaring", action:{kind:"visit",site:"zhaoxuan",mode:"land"}, id:"return-to-division"});
  expect(back.secretPact.trial).toBe("division");
  expect(back.secretPact.stage).toBe("inside");
  expect(back.secretPact.hazard).toBeNull();
  expect(back.secretPact.site).toBe("zhaoxuan");
  expect(back.month).toBe(road.month + 1);
  expect(validState(back)).toBe(true);
});
it("projects the actual rival and separates entry from exit cues", () => {
  const s = ready();
  expect(pactView(s).rival).toMatchObject({hp: 2000, attack: 280});
  expect(pactView(s).manualEffect).toContain("伤害 +60、承伤 −30");
  let n = send(s, "enterLight");
  n = send(n, "guardFlow");
  expect(pactView(n).next).toContain("被顶开半掌");
  expect(n.secretPact.last).not.toContain("出口");
  n = send(n, "breakFlow");
  expect(pactView(n).next).toContain("贴着门槛");
  n = send(n, "readFlow");
  const quoted = pactQuote(n, "yield");
  expect(quoted.settlement.reward.stones).toBe(240);
  const paid = send(n, "yield");
  expect(paid.stones - n.stones).toBe(240);
  expect(send(paid, "yield").stones).toBe(paid.stones);
});

it("同一阵门，阵钉承压显出药线；轻装错过绳头后可依回弹补救", () => {
  const before = ready();
  const tied = send(before, "enterAnchor"), light = send(before, "enterLight");
  expect(tied.herbs).toBe(light.herbs - 2);
  const shortcut = send(tied,"readFlow");
  expect(shortcut.secretPact.hazard).toEqual({hp:100,progress:2,turn:1});
  expect(send(migrateSave(shortcut),"breakFlow").secretPact.trial).toBe("division");
  const missed = send(light,"readFlow");
  expect(missed.secretPact.hazard).toEqual({hp:55,progress:0,turn:1});
  const braced = send(missed,"guardFlow");
  expect(braced.secretPact.hazard?.hp).toBe(40);
  expect(pactView(braced).next).toContain("弹了回来");
  const recovered = send(send(migrateSave(braced),"guardFlow"),"breakFlow");
  expect(recovered.secretPact.trial).toBe("division");
  expect(recovered.injury).toBe(before.injury);
  const lost = send(send(send(light,"breakFlow"),"breakFlow"),"breakFlow");
  expect(lost.secretPact.trial).toBe("crossing");
  expect(lost.secretPact.hazard).toBeNull();
  expect(lost.injury).toBe(before.injury+2);
});

it("分取与离府回执分开结算，重读仍能认清哪一方先毁约", () => {
  const division = enter(prepare(ready()), "enterLight");
  for (const [choice, phrase] of [["yield", "贺崇受法"], ["leave", "玉简还在石台正中"],
    ["insist", "他先夺简"], ["seize", "你伸手夺简"]] as const) {
    let route = send(division, choice);
    if (choice === "insist" || choice === "seize") {
      expect(pactView(route).relationship).toContain(choice === "seize" ? "失信于叶照" : "贺崇先夺简");
      route = send(route, "leave");
    }
    expect(route.secretPact.trial).toBe("escape");
    const before = {month:route.month, stones:route.stones};
    for (const action of ["guardFlow", "readFlow", "breakFlow"] as const) route = send(route, action);
    expect(route.secretPact.trial).toBe("complete");
    expect(route.secretPact.last).toContain(phrase);
    const saved = migrateSave(JSON.parse(JSON.stringify(route)));
    expect(pactView(saved).next).toContain(phrase);
    expect({month:saved.month, stones:saved.stones}).toEqual(before);
    if (choice === "insist") {
      const settled = send(saved, "settle");
      expect(settled.secretPact.settled).toBe(true);
      expect(settled.secretPact.manual).toBe(false);
      expect(settled.secretPact.last).toContain("玉简留在贺崇手里");
      expect(pactView(settled).relationship).toBe("玉简之争已结");
      expect(pactView(settled).next).toContain("这枚玉简");
      expect(settled.secretPact.last).not.toContain("法门保留");
      expect(settled.stones).toBe(saved.stones);
    }
  }
});

it("贺崇先动手时，救叶照可合力过逆流，单独截剑仍须亲自离府", () => {
  const p = journeyPlayer(send(enter(prepare(ready()),"enterAnchor"),"insist"));
  p.act({kind:"battle",battle:"pactRival"});
  p.act({kind:"move",move:"guard"});
  const start = p.state;
  const invalid = structuredClone(start);
  invalid.foundationJourney.duel!.choice = "splitFlow";
  expect(validState(invalid)).toBe(false);
  for(const choice of ["saveYe","breakSword","splitFlow"] as const) {
    const s = structuredClone(start);
    if(choice === "splitFlow") s.qiJourney.vaultFind = "cutPin";
    const path = journeyPlayer(s);
    path.act({kind:"pactChoice",choice});
    expect(path.state.foundationJourney.duel?.choice).toBe(choice);
    expect(path.state.month).toBe(start.month);
    expect(path.state.foundationJourney.duel?.turn).toBe(1);
    const copy = migrateSave(path.state);
    const plan = findCombatRoute(copy)!;
    for(const move of plan.moves) path.act({kind:"move",move});
    const result = path.state.secretPact;
    expect(result.manual).toBe(true);
    expect(!!result.savedYe).toBe(choice !== "breakSword");
    expect(result.trial === "complete").toBe(choice !== "breakSword");
    expect(validState(path.state)).toBe(true);
  }
});
