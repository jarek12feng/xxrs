
import { describe, it, expect } from "vitest";
import { outerSeaCheckpoint, seaPlayer, observeTide } from "../tools/outer-sea-checkpoint";
import { dispatch, validState, migrateSave } from "../src/core";
import { seaArts, seaFoe, seaQuote, seaGoal, seaRound } from "../src/outer-sea/rules";
import { sluiceReading } from "../src/outer-sea/sluice";
import { outerSeaDialogue } from "../src/outer-sea/dialogue";

const start = outerSeaCheckpoint();
function trip(pact: "share" | "private", source = start) {
  const p = seaPlayer(structuredClone(source));
  p.work(40);
  p.herbs(12);
  p.send({ type: "outerSea", action: { kind: "sail" } });
  p.send({ type: "outerSea", action: { kind: "meet" } });
  observeTide(p.send);
  p.send({ type: "outerSea", action: { kind: "pact", pact } });
  p.send({ type: "outerSea", action: { kind: "prepare" } });
  p.send({ type: "outerSea", action: { kind: "enter" } });
  return p;
}
function win(p: ReturnType<typeof seaPlayer>) {
  p.send({ type: "outerSea", action: { kind: "fight" } });
  let count = 0;
  while (p.state.outerSea.duel) {
    if (++count > 16) throw new Error("battle stuck");
    const d = p.state.outerSea.duel;
    p.send({
      type: "outerSea",
      action: { kind: "move", move: seaFoe(d.depth).pattern[d.turn % 3]! },
    });
  }
}
function approachInnerVault(fight = true, pact: "share" | "private" = "share", source = start) {
  const p = trip(pact, source);
  win(p);
  p.send({ type: "outerSea", action: { kind: "reward", reward: "manual" } });
  p.send({ type: "outerSea", action: { kind: "method", method: "continue" } });
  while (p.state.outerSea.cultivation < 60)
    p.send({ type: "advance", activity: "cultivate", months: 12 });
  p.work(12);
  p.herbs(6);
  p.send({ type: "outerSea", action: { kind: "prepare" } });
  p.send({ type: "outerSea", action: { kind: "enter" } });
  if (fight) p.send({ type: "outerSea", action: { kind: "fight" } });
  return p;
}
it("内府沿用同盟气势上限，撤退不能夹带接招，前一合可随档回看", () => {
  const p = approachInnerVault();
  const initial = p.state;
  const fake = { kind: "withdraw", art: "drawEdge" } as const;
  expect(dispatch(initial, { type: "outerSea", action: fake, id: "forged-withdraw" })).toBe(initial);
  expect(seaRound(initial, "strike", "releaseEdge")).toBeNull();
  p.send({ type: "outerSea", action: { kind: "move", move: "discern", art: "drawEdge" } });
  expect(p.state.outerSea.innerReview).toMatchObject({ kind: "round", art: "drawEdge" });
  const copy = migrateSave(JSON.parse(JSON.stringify(p.state)));
  expect(seaArts(copy).map(a => a.id)).toContain("bankEdge");
  expect(seaRound(copy, "guard", "bankEdge")).toEqual(seaRound(p.state, "guard", "bankEdge"));
});

describe("外府门前的石槽", () => {
  it.each([
    ["listen", "echo", "wave", "guard"],
    ["gather", "root", "leaf", "discern"],
  ] as const)("%s 从蒲团边带来的经验须亲自试水，读错照常交锋", (trace, right, wrong, effect) => {
    const before = trip("share", outerSeaCheckpoint("breath")).state;
    before.qiJourney.traces = ["moss", trace];
    expect(validState(before)).toBe(true);
    expect(sluiceReading(before)?.choices.map(c => c.id)).toEqual(expect.arrayContaining([right, wrong]));
    const fight = (sluice?: typeof right | typeof wrong) => {
      const p = seaPlayer(structuredClone(before));
      p.send({ type: "outerSea", action: { kind: "fight", sluice } });
      return p;
    };
    const plain = fight().state;
    const miss = fight(wrong).state;
    expect(miss.outerSea.duel).toEqual(plain.outerSea.duel);
    expect(miss.outerSea.last).not.toBe(plain.outerSea.last);
    const p = fight(right);
    expect(p.state).toMatchObject({
      month: before.month, injury: before.injury, seed: before.seed, herbs: before.herbs, stones: before.stones,
      outerSea: { duel: { ...plain.outerSea.duel, effect, turn: 0 } },
    });
    expect(sluiceReading(p.state)).toBeUndefined();
    expect(seaQuote(p.state, { kind: "fight", sluice: right }).error).toBeTruthy();
    const move = trace === "listen" ? "strike" : "discern";
    const round = seaRound(p.state, move)!;
    const ordinary = seaRound(plain, move)!;
    expect(round.exchange.damage).toBeGreaterThan(ordinary.exchange.damage);
    expect(round.exchange.incoming).toBeLessThan(ordinary.exchange.incoming);
    expect(round.exchange.note).toContain("入阵前");
    if (trace === "listen") {
      expect(seaRound(plain, "discern", "qiWave")).toBeFalsy();
      expect(seaRound(p.state, "discern", "qiWave")).toBeTruthy();
      expect(seaArts(p.state).find(a => a.id === "vialStream")?.error).toContain("入阵前");
    }
    p.send({ type: "outerSea", action: { kind: "move", move } });
    expect(p.state.outerSea.duel).toMatchObject({ hp: round.battle.hp, enemy: round.battle.enemy, turn: 1, effect: move });
    p.send({ type: "outerSea", action: { kind: "withdraw" } });
    expect(p.state.outerSea).toMatchObject({ location: "ferry", duel: null, prepared: true });
    expect(sluiceReading(p.state)).toBeUndefined();
    p.send({ type: "outerSea", action: { kind: "enter" } });
    p.send({ type: "outerSea", action: { kind: "fight" } });
    expect(p.state.outerSea.duel?.effect).toBe("");
  });

  it("旧档、异路、伪造选项、伤重和内府都不能越过入阵限制", () => {
    const road = trip("share").state;
    delete road.qiJourney.traces;
    const inner = approachInnerVault(false).state;
    inner.qiJourney.traces = ["listen"];
    const gather = structuredClone(road);
    gather.qiJourney.traces = ["gather"];
    const injured = structuredClone(road);
    injured.qiJourney.traces = ["listen"];
    injured.injury = 2;
    expect(sluiceReading(road)).toBeUndefined();
    expect(sluiceReading(inner)).toBeUndefined();
    expect(seaQuote(road, { kind: "fight" }).error).toBe("");
    for (const initial of [road, inner, gather, injured]) {
      const action = { kind: "fight", sluice: "echo" } as const;
      expect(seaQuote(initial, action).error).toBeTruthy();
      expect(dispatch(initial, { type: "outerSea", action, id: "sluice-forged" })).toBe(initial);
    }
    expect(seaQuote(gather, { kind: "fight", sluice: "unknown" as "leaf" }).error).toBeTruthy();
  });
});

it("outer-sea guidance follows outstanding tide work, supplies and loot", () => {
  const s = structuredClone(start);
  s.outerSea.met = true;
  s.outerSea.location = 'ferry';
  s.outerSea.pact = 'none';
  s.goldenStory.tideComplete = false;
  expect(seaGoal(s)).toContain('到潮堤核实水势');
  s.goldenStory.tideComplete = true;
  expect(seaGoal(s)).toContain('商议观潮记录');
  s.outerSea.pact = 'share';
  s.outerSea.prepared = false;
  expect(seaGoal(s)).toContain('备好行装');
  s.outerSea.prepared = true;
  expect(seaGoal(s)).toContain('行装已备');
  s.outerSea.cleared = 1;
  expect(seaGoal(s)).toContain('查看随身法宝与功法');
});
it("古渡交谈认准已勘过的两处，五十年之约到期后不再预告初会", () => {
  const s = outerSeaCheckpoint();
  const sea = s.outerSea;
  sea.met = true;
  s.goldenStory.observations = ["flow", "gauge"];
  for (const person of ["gu", "ye"] as const)
    expect(outerSeaDialogue(sea, person, s.goldenStory).join("")).toContain("图台");
  sea.pact = "share";
  sea.cleared = 1;
  sea.notice = 1200;
  sea.reminded = true;
  expect(outerSeaDialogue(sea, "gu").join("")).toContain("会谷来信了");
});
