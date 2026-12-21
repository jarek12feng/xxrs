import { restoreOldForecast } from "./legacy-knock";
import { expect,it } from "vitest";
import { dispatch,migrateSave,validState,type State } from "../src/core";
import { endingTrialView } from "../src/nascent-journey/ending-trials";
import { trialOperation } from "../src/nascent-journey/ending-state";
import { hasSeamMark } from "../src/nascent-journey/breach";
import { nascentJourneyQuote,type NascentJourneyMove } from "../src/nascent-journey/rules";
import lamp from "../docs/project-anchor-20261120/gate-lamp.json";
import bottle from "../docs/wenlan-sky-gate-20261120/gate-bottle.json";
import blade from "../docs/wenlan-sky-gate-20261120/gate-blade.json";

let commandId=0;
function walk(s:State,...moves:NascentJourneyMove[]) {
  for(const kind of moves) {
    expect(nascentJourneyQuote(s,kind).error,kind).toBe("");
    s=dispatch(s,{id:"试缝"+(++commandId)+kind,type:"nascentJourney",action:{kind}});
    expect(validState(s),kind).toBe(true);
    s=migrateSave(JSON.parse(JSON.stringify(s)));
  }
  return s;
}
it.each([["vial",lamp],["flow",bottle],["edge",blade]] as const)("%s 在同一处置下区分留印、硬闯和系绳", (tool,file)=>{
  const gate=migrateSave(file);
  const right=tool==="flow" ? "splitBrace" : "splitSeam";
  const wrong=tool==="flow" ? "splitSeam" : "splitBrace";
  const free=walk(gate,"startKnock");
  const tied=walk(gate,"proveReturnLine","startKnock");
  const clean=walk(free,right,tool==="flow" ? "guardPress" : "guardRecall");
  const insured=walk(tied,right,tool==="flow" ? "guardPress" : "guardRecall");
  expect(hasSeamMark(clean.nascentJourney.ending)).toBe(true);
  expect(hasSeamMark(insured.nascentJourney.ending)).toBe(false);
  expect(insured.nascentJourney.ending.rounds[0]!.score).toBe(clean.nascentJourney.ending.rounds[0]!.score-5);
  expect(insured.nascentJourney.ending.rounds[1]).toEqual(clean.nascentJourney.ending.rounds[1]);
  expect(endingTrialView(walk(clean,"anchorGlare")).moves.find(m=>m.kind==="recoverTrace")?.label).toContain("掌印");
  expect(walk(clean,"anchorGlare","recoverTrace").nascentJourney.ending.outcome).toBe("ascend");
  const missed=walk(free,wrong), lost=walk(missed,"recoverTrace","guardPress","anchorGlare");
  expect(missed.nascentJourney.ending.missedSplit).toBe(wrong);
  expect(lost.nascentJourney.ending.rounds[0]!.operation).toBe(tool==="flow" ? 75 : 50);
  expect(nascentJourneyQuote(lost,"recoverTrace").error).toBeTruthy();
  expect(walk(tied,wrong,"recoverTrace","guardPress","anchorGlare","recoverTrace").nascentJourney.ending.outcome).toBe("ascend");
  const rush=walk(free,"splitRush");
  expect(rush.nascentJourney.ending.misstep).toBe(tool!=="edge");
  expect(hasSeamMark(rush.nascentJourney.ending)).toBe(false);
  const forged=structuredClone(missed);
  forged.nascentJourney.ending.missedSplit=right;
  expect(validState(forged)).toBe(false);
  expect(()=>migrateSave({...missed,version:80})).toThrow();
});
it("功法与根基分别决定哪一息可走和能否留印，v80门内档按原分数走",()=>{
  const s=walk(migrateSave(lamp),"startKnock");
  const snap=s.nascentJourney.ending.snapshot!;
  for(const main of ["spring","breath"]) {
    expect(trialOperation({...snap,main},0,"splitSeam")).toBeNull();
    expect(trialOperation({...snap,main},0,"splitBrace")).toBe(100);
  }
  expect(trialOperation({...snap,breach:{...snap.breach!,training:1}},0,"splitSeam")).toBe(75);
  expect(trialOperation({...snap,foundation:13},0,"splitSeam")).toBe(75);
  const old=structuredClone(s);
  restoreOldForecast(old);
  delete old.nascentJourney.ending.snapshot!.guardPulse;
  delete old.nascentJourney.ending.snapshot!.breach;
  const legacy=walk(migrateSave({...old,version:80}),"splitBrace","guardRecall");
  expect(legacy.nascentJourney.ending.rounds[0]!.operation).toBe(75);
  expect(hasSeamMark(legacy.nascentJourney.ending)).toBe(false);
});
