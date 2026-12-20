// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { expect, it } from "vitest";
import { createGame, dispatch, migrateSave, validState, type Intent, type State } from "../src/core";
import { arrayRetreat } from "../src/retreat";
import { journeyPlayer, replayJourney } from "../tools/foundation-journey-checkpoint";
import { foundationStep } from "../tools/foundation-playthrough";
import { seekerStep } from "../tools/initiation-policy";
import { originDeadline } from "../src/origin-road/window";
import { originEncounter } from "../src/foundation-journey/origin-encounter";
import { growthQuote } from "../src/foundation-journey/growth";
import { battleError } from "../src/foundation-journey/progression";
import FoundationPanel from "../src/foundation-journey/FoundationPanel.vue";

type Player = ReturnType<typeof journeyPlayer>;
function until(p: Player, done: (s: State) => boolean, step: (s: State) => Intent) {
  for (let i = 0; !done(p.state); i++) {
    const before = p.state, intent = step(before);
    if (i > 450 || p.send(intent) === before)
      throw Error(`第 ${before.month} 月未能继续 ${JSON.stringify(intent)}`);
  }
}

// Walk the same fresh game up to the moment the player can spend the guide.
function approach(path: State["path"]) {
  const p = journeyPlayer(createGame("归舟", path, 42, "sturdy", "male"));
  until(p, s => s.adventure.step === "done", s => foundationStep(s));
  until(p, s => !seekerStep(s), s => seekerStep(s)!);
  for (const action of ["thanks", "market", "talk", "accept"] as const) p.send({ type: "road", action });
  p.send({ type: "supplies" });
  for (const action of ["accept:cart", "step:cart:ropes", "step:cart:wait"] as const)
    p.send({ type: "shortLoop", action });
  for (const action of ["deliver", "invite", "pass", "inspect", "camp", "friend"] as const)
    p.send({ type: "road", action });
  until(p, s => s.qiJourney.gates === 2, s => foundationStep(s));
  until(p, s => s.qi >= 320, s => {
    const q = arrayRetreat(s, "long", 320);
    return q.work ? { type:"advance", activity:"work", months: Math.min(12, q.work) }
      : { type:"advance", activity:"cultivate", months: q.plan.batchMonths, spiritArray: true };
  });
  until(p, s => s.stones >= 40, () => ({ type:"advance", activity:"work", months:1 }));
  expect(p.state.month).toBeLessThanOrEqual(originDeadline(p.state.qiJourney.originRoad!));
  return p.state;
}

function arrival(start: State, decision: "save" | "cash" | "pass") {
  const p = journeyPlayer(start);
  const estate = start.path === "wood";
  if (decision !== "pass") p.send({
    type: "qiJourney", action: decision === "cash" ? "road:cash" : estate ? "road:root" : "road:chase",
  });
  until(p, s => s.journey.settled, s => foundationStep(s));
  until(p, s => s.sense >= 12, () => ({ type:"advance", activity:"meditate", months:3 }));
  until(p, s => s.study >= 4, () => ({ type:"advance", activity:"study", months:2 }));
  until(p, s => s.stones >= 100, () => ({ type:"advance", activity:"work", months:12 }));
  until(p, s => s.foundation >= 24, () => ({ type:"prepare", kind:"retreat" }));
  until(p, s => s.herbs >= 12, () => ({ type:"supplies" }));
  for (const action of ["pass", "challenge", "lookout", "survey"] as const) p.send({ type:"road", action });
  p.act({ kind:"meetHeroine", method:"insight" });
  const q = journeyPlayer(replayJourney(p.state, false, "spring"), true);
  q.act({ kind:"travel", destination:"ferry" });
  q.fight("well");
  q.act({ kind:"inherit", technique:"spring" });
  q.fight("exit");
  q.act({ kind:"ferryOutcome", outcome:"escort" });
  q.cultivate(200);
  q.act({ kind:"travel", destination: estate ? "estate" : "frontier" });
  return q.state;
}

it.each(["wood", "sword"] as const)("%s 亲手兑现旧约，另一条路、普通整备与读档互斥", async path => {
  const start = approach(path), s = arrival(start, "save");
  const estate = path === "wood", who = estate ? "阿禾" : "石九";
  const encounter = originEncounter(s)!;
  expect(encounter.speaker).toBe(who);
  expect(encounter.observation).toContain(estate ? "半个月牙" : "铜哨");
  const route = encounter.route;
  const careful = { kind:"routePrepare", route, method:estate ? "divideBed" : "doubleLine" } as const;
  const swift = { ...careful, method:estate ? "cutBed" : "singleLine" } as const;
  const run = (game: State, action: typeof careful | typeof swift) =>
    dispatch(game, { id:"old-guide-" + game.month, type:"foundationJourney", action });
  const host = document.body.appendChild(document.createElement("div"));
  const calls: unknown[] = [];
  const app = createApp({ render: () => h(FoundationPanel, {
    game:s, busy:false, onAct: (intent: Intent) => calls.push(intent),
  }) });
  try {
    app.mount(host);
    const field = estate ? "estate-waterline" : "frontier-anchor";
    host.querySelector<HTMLButtonElement>(`button[data-hotspot="${field}"]`)!.click();
    await nextTick();
    await nextTick();
    host.querySelector<HTMLElement>(".old-road summary")!.click();
    await nextTick();
    expect(calls).toHaveLength(0);
    expect(host.textContent).toContain(estate ? "回访订单 220" : "每次入场另需灵石 40");
    const buttons = [...host.querySelectorAll<HTMLButtonElement>(".old-road button")];
    expect(buttons).toHaveLength(2);
    buttons.find(b => b.textContent?.includes(estate ? "分水养根" : "布下双缆"))!.click();
    expect(calls).toEqual([{type:"foundationJourney", action:careful}]);
  } finally { app.unmount(); host.remove(); }

  const safe = run(s, careful), quick = run(s, swift);
  expect(safe.month).toBe(s.month + 1);
  expect(quick.month).toBe(s.month);
  expect(safe.foundationJourney.growth.routes[route]).toMatchObject({ prepared:true, choice:"careful", processed:false });
  expect(quick.foundationJourney.growth.routes[route].choice).toBe("swift");
  expect(safe.foundationJourney.won).toEqual(s.foundationJourney.won);
  if (estate) {
    expect(safe.foundationJourney.last).toContain("220");
    expect(quick.foundationJourney.last).toContain("120");
    expect(battleError(safe, "salamander")).toContain("稳住护圃阵");
  } else {
    expect(battleError({ ...safe, stones:0 }, "frontier")).toBe("");
    expect(battleError({ ...quick, stones:0 }, "frontier")).toContain("灵石");
  }
  expect(validState(safe)).toBe(true);
  expect(run(migrateSave(s), careful)).toEqual(safe);
  const restored = migrateSave(safe);
  expect(run(restored, swift)).toBe(restored);
  expect(run(s, { ...careful, method: estate ? "doubleLine" : "divideBed" })).toBe(s);
  const normal = dispatch(s, { id:"ordinary", type:"foundationJourney", action:{...careful, method:"service"} });
  expect(normal.foundationJourney.growth.routes[route]).toMatchObject({ prepared:true, choice:"" });
  expect(run(normal, careful)).toBe(normal);

  const old = structuredClone(s);
  delete old.qiJourney.originRoad;
  expect(originEncounter(old)).toBeUndefined();
  expect(run(old, careful)).toBe(old);
  const later = journeyPlayer(s);
  const handover = s.qiJourney.originRoad!.decided! + 600;
  until(later, x => x.month >= handover, x => ({ type:"advance", activity:"work", months:Math.min(12, handover - x.month) }));
  expect(originEncounter(later.state)?.speaker).toBe(who + "的徒弟");
  expect(run(later.state, careful).foundationJourney.growth.routes[route].choice).toBe("careful");
}, 30000);

it.each(["cash", "pass"] as const)("%s 未救人不能冒领旧人接应，行商与轮值各有代价", decision => {
  const s = arrival(approach(decision === "cash" ? "wood" : "sword"), decision);
  const encounter = originEncounter(s)!, route = encounter.route;
  expect(encounter.offers).toHaveLength(1);
  const method = decision === "cash" ? "hireCart" : "restoreWay";
  expect(encounter.offers[0].method).toBe(method);
  const action = { kind:"routePrepare", route, method } as const;
  const quote = growthQuote(s, action);
  expect(quote.error).toBe("");
  expect(quote.months).toBe(decision === "cash" ? 0 : 3);
  expect(quote.stones).toBe(decision === "cash" ? 80 : 0);
  if (decision === "cash") expect(growthQuote({ ...s, stones:79 }, action).error).toContain("还缺");
  else expect(encounter.observation).toContain("旧约已过");
  const n = dispatch(s, { id:"road-payoff", type:"foundationJourney", action });
  expect(n.month).toBe(s.month + quote.months);
  expect(n.stones).toBe(s.stones - quote.stones);
  expect(n.foundationJourney.growth.routes[route].choice).toBe(decision === "cash" ? "swift" : "careful");
  expect(originEncounter(n)).toBeUndefined();
  expect(validState(n)).toBe(true);
  expect(growthQuote(s, { ...action, method:route === "estate" ? "divideBed" : "doubleLine" }).error).toBeTruthy();
}, 30000);
