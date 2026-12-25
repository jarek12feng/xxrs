import { varyRecordedMoves } from "../tools/foundation-route-update";
import { expect, it } from "vitest";
import { createGame, dispatch, migrateSave, validState, type Intent, type State } from "../src/core";
import { actionSound } from "../src/action-sound";
import { pearlPlan } from "../src/equipment/pearl-plan";
import { returnToWatch } from "../src/timeline/after-retreat";
import { firstAnswer, lastAnswer } from "../src/qi-journey/first-answer";
import { roadMemories } from "../src/nascent-journey/road-memories";
import { valleyArt } from "../src/nascent-journey/valley-mastery";
import rawBlade from "../docs/verification/lifetime-1222/blade127.json";
const sword=varyRecordedMoves(rawBlade as Intent[]);
import { readSpring, readBreath } from "./read-thunder-routes";

const paths = [
  [createGame("沈青禾","sword",127,"perceptive","male"), sword, "splitLedge", "ascend", 4],
  [createGame("林知远","wood",277,"sturdy","male"), readSpring, "graftSpring", "stay", 2],
  [createGame("江望舒","wood",541,"insightful","male"), readBreath, "forkCall", "teach", 0],
] as const;

function alternatingWins(start: State, thunder: boolean) {
  const moves = ["guard", "discern", "strike"] as const;
  let wins = 0;
  for (const first of moves) for (const other of moves) {
    if (first === other) continue;
    let s = start;
    for (let i = 0; i < 48 && (thunder ? s.nascentSoul.thunder.battle : s.outerSea.duel); i++) {
      const move = i % 2 ? other : first;
      const id = "alternate-"+i;
      const next = thunder
        ? dispatch(s, {type:"nascentSoul",action:{kind:"thunderMove",move,useHerbs:false},id})
        : dispatch(s, {type:"outerSea",action:{kind:"move",move},id});
      expect(next).not.toBe(s);
      s = next;
    }
    expect(thunder ? s.nascentSoul.thunder.battle : s.outerSea.duel).toBeFalsy();
    expect(validState(s)).toBe(true);
    if (thunder ? s.nascentSoul.thunder.cleared : s.outerSea.cleared === 2) wins++;
  }
  return wins;
}

for (const [initial, tape, art, ending, ceiling] of paths) {
  it(art+" 丨两招循环、药谷主修实证、归卷答语和原有结局", () => {
    let s = initial;
    let inner, sky, valley, plan, watch;
    for (const [i, c] of (tape as Intent[]).entries()) {
      const b = s.nascentSoul.thunder.battle;
      if (b?.kind === "tribulation" && !b.wave && !b.turn && !b.effect) sky = alternatingWins(s,true);
      if (s.outerSea.duel?.depth === 2 && !s.outerSea.duel.turn) inner = alternatingWins(s,false);
      if (c.type === "nascentJourney" && c.action.kind === "holdRoots") {
        valley = valleyArt(s);
        expect(valley).toBe(art);
        const command = {type:"nascentJourney",action:{kind:art},id:"valley"} as const;
        const wrong = art === "forkCall" ? "splitLedge" : "forkCall";
        expect(dispatch(s,{type:"nascentJourney",action:{kind:wrong},id:"wrong"})).toBe(s);
        const after = dispatch(s,command);
        expect(after.month).toBe(s.month);
        expect(actionSound(s,after,command)).toBe({
          splitLedge:"gate-edge", graftSpring:"spring-rill", forkCall:"ridge-call",
        }[art]);
        expect(validState(after)).toBe(true);
        expect(dispatch(migrateSave(s),command)).toEqual(after);
        expect(dispatch(after,{...command,id:"again"})).toBe(after);
        expect(after.nascentJourney.valley).toMatchObject({
          lured:true, held:true, startled:false, outcome:art === "graftSpring" ? "seed" : "none",
        });
        expect(after.nascentJourney.growth.cultivation-s.nascentJourney.growth.cultivation)
          .toBe(art === "graftSpring" ? 180 : 0);
        if (art === "forkCall") {
          const held = dispatch(s,{...c,id:"hold"});
          const alarm = dispatch(held,{type:"nascentJourney",action:{kind:"lureRidge"},id:"alarm"});
          expect(alarm.nascentJourney.valley.startled).toBe(true);
          const calm = dispatch(alarm,command);
          expect(calm.nascentJourney.valley).toEqual(after.nascentJourney.valley);
          expect(calm.month).toBe(alarm.month);
          expect(validState(calm)).toBe(true);
        }
      }
      if (art === "splitLedge" && i === 447) {
        const ready = dispatch(s,{type:"conclave",action:{kind:"attune"},id:"warm"});
        plan = pearlPlan(ready);
        expect(plan).toMatchObject({months:18,leg:12});
        const meditate = (from:State, months:number) => dispatch(from,{type:"advance",activity:"meditate",months,id:"sit"+months});
        const next = meditate(ready,12);
        expect(pearlPlan(next)).toMatchObject({months:6,leg:6});
        const trained = meditate(next,6);
        expect(pearlPlan(trained)).toBeUndefined();
        expect(trained.month-ready.month).toBe(18);
        expect(trained.treasures.artifacts).toEqual(ready.treasures.artifacts);
      }
      s = dispatch(s,{...c,id:"lifetime-"+i});
      if (art === "graftSpring" && i === 704) {
        watch = returnToWatch(s);
        expect(watch).toMatchObject({trip:4,work:160,left:1105});
        const paid = dispatch(s,{type:"advance",activity:"work",months:160,id:"fund"});
        expect(returnToWatch(paid)).toMatchObject({work:0,left:945});
      }
    }
    expect(inner).toBe(0);
    expect(sky).toBeLessThanOrEqual(ceiling);
    expect(valley).toBe(art);
    if (art === "splitLedge") expect(plan).toBeDefined();
    if (art === "graftSpring") expect(watch).toBeDefined();
    expect(s.nascentJourney.ending.outcome).toBe(ending);
    const reply = roadMemories(s).find(page=>page.reply);
    expect(reply?.text).toBe(firstAnswer(s.qiJourney.narrative.motive,"ferry"));
    expect(reply?.reply).toBeTruthy();
  });
}

it("旧档没有回答时不杜撰，四种选择各有三种去向",()=>{
  expect(lastAnswer("unspoken","stay")).toBeUndefined();
  const answers = (["kin","life","world","quiet"] as const).flatMap(motive =>
    (["ascend","stay","teach"] as const).map(ending => lastAnswer(motive,ending)?.now));
  expect(new Set(answers).size).toBe(12);
});
