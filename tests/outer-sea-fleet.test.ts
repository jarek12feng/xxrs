import { expect, it } from "vitest";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { outerSeaCheckpoint, seaPlayer, observeTide } from "../tools/outer-sea-checkpoint";
import { fleetPassages, fleetClue } from "../src/outer-sea/fleet";
import { seaExchange, runSea, seaQuote, type SeaAction } from "../src/outer-sea/rules";
import { realmPrice } from "../src/economy/realm";

function quay(pact: "share" | "private") {
  const p = seaPlayer(outerSeaCheckpoint());
  p.work(40);
  p.herbs(12);
  p.send({ type: "outerSea", action: { kind: "sail" } });
  p.send({ type: "outerSea", action: { kind: "meet" } });
  observeTide(p.send);
  p.send({ type: "outerSea", action: { kind: "pact", pact } });
  return p.state;
}
const start = quay("share");
const action = { kind: "prepare", press: "span" } as const;
const press = (s: State, id = "all-three") => dispatch(s, { type: "outerSea", action, id });

it.each(["share", "private"] as const)("古渡 %s 亲自压潮用药换船资，一月仅备一份行装", pact => {
  const s = pact === "share" ? start : quay(pact);
  const regular = seaQuote(s, { kind: "prepare" });
  const cost = seaQuote(s, action);
  expect(cost).toEqual({ months: 1, stones: regular.stones - realmPrice(2, 2), herbs: 4, error: "" });
  const done = press(s);
  expect(done.outerSea.prepared).toBe(true);
  expect(done.outerSea.last).toContain("三舟并肩");
  expect(done.month).toBe(s.month + 1);
  expect(done.herbs).toBe(s.herbs - cost.herbs);
  expect(done.stones).toBe(s.stones - cost.stones);
  expect(done.seed).toBe(dispatch(s, { type: "outerSea", action: { kind: "prepare" }, id: "normal" }).seed);
  expect(press(s)).toEqual(done);
  expect(press(done)).toBe(done);
  expect(press(done, "again")).toBe(done);
  expect(validState(done)).toBe(true);
  expect(migrateSave(JSON.parse(JSON.stringify(done)))).toEqual(done);
  expect(seaQuote(done, { kind: "enter" }).error).toBe("");
  expect(fleetPassages(done)).toEqual([]);
});

it("旧图依真正的赛果分路，错失或过期可循裴逐风旧线，未争不补造旧事", () => {
  expect(fleetPassages(start).map(r => r.press)).toEqual(["span"]);
  for (const move of ["hold", "late", "cross"] as const) {
    const s = structuredClone(start);
    // Only the presentation/quote projection needs the historical move.
    s.social.arena.races = { ford: { move, month: 1 } };
    const won = move === "cross";
    expect(fleetClue(s)).toContain(won ? "你画的墨线" : "裴逐风");
    const q = seaQuote(s, { kind: "prepare", press: won ? "ink" : "wake" });
    expect(q).toEqual({ months: 1, stones: realmPrice(7, 2), herbs: 1, error: "" });
    expect(seaQuote(s, { kind: "prepare", press: won ? "wake" : "ink" }).error).toBeTruthy();
  }
});

it("借断桥回缆赢过行舟图，分潮时沿用的是回水而非亲笔描图", () => {
  const s = structuredClone(start);
  s.social.arena.races = { ford: { move: "loop", month: 2 } };
  s.social.arena.bridgeLesson = { month: 1, haul: "lift" };
  expect(fleetClue(s)).toContain("断桥底下");
  expect(fleetPassages(s).find(r => r.press === "ink")?.result).toContain("缆绳");
});

it("无旧图、缺资源、非金丹、内府重整、错地点或非法参数不能借船队", () => {
  for (const press of ["wake", "ink", null, false, "fake"]) {
    const bad = { kind: "prepare", press } as SeaAction;
    expect(dispatch(start, { type: "outerSea", action: bad, id: "reject" })).toBe(start);
  }
  expect(seaQuote({ ...start, herbs: 3 }, action).error).toBeTruthy();
  expect(seaQuote({ ...start, stones: 399 }, action).error).toBeTruthy();
  expect(seaQuote({ ...start, realm: 1 }, action).error).toBeTruthy();
  expect(seaQuote({ ...start, outerSea: { ...start.outerSea, cleared: 1 } }, action).error).toBeTruthy();
  expect(seaQuote({ ...start, outerSea: { ...start.outerSea, location: "home" } }, action).error).toBeTruthy();
});

it("筹备中断不得预扣灵草或提前放船", () => {
  const interrupted = runSea(start, action, "stop", s => {
    s.month++;
    s.outerSea.reminded = true;
    return s;
  });
  expect(interrupted.outerSea.prepared).toBe(false);
  expect(interrupted.stones).toBe(start.stones);
  expect(interrupted.herbs).toBe(start.herbs);
  expect(interrupted.outerSea.last).toContain("行程暂止");
});

it("压潮选择带进傀儡战，常规筹备不附送镇脊，旧存档不得伪造",()=>{
 let s=press(start);
 expect(s.outerSea.press).toBe("span");
 expect(()=>migrateSave({...s,version:140})).toThrow();
 for(const kind of ["enter","fight"] as const)
   s=dispatch(s,{id:"tide-form-"+kind,type:"outerSea",action:{kind}});
 expect(s.outerSea.duel?.turn).toBe(0);
 const plain=structuredClone(s);
 delete plain.outerSea.press;
 const q=seaExchange(s,"strike")!;
 expect(q.note).toContain("镇脊");
 expect(q.incoming).toBeLessThan(seaExchange(plain,"strike")!.incoming);
 expect(validState({...s,outerSea:{...s.outerSea,press:"fake" as "span"}})).toBe(false);
});
