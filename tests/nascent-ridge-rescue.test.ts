import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { nascentJourneyQuote, type NascentJourneyMove } from "../src/nascent-journey/rules";
import { gateFieldDescription } from "../src/nascent-journey/gate-ui";
import { halfGateLetters } from "../src/nascent-journey/field-letters";
import { retreatPlan } from "../src/retreat";
import valley from "../docs/wenlan-two-banks-20261120/valley-vial.json";
import formerLate from "../docs/nascent-voyage-20261120/normal-late.json";

function go(s:State,...steps:NascentJourneyMove[]) {
  for (const kind of steps) {
    expect(nascentJourneyQuote(s,kind).error,kind).toBe("");
    const next=dispatch(s,{type:"nascentJourney",action:{kind},id:`ridge:${s.month}:${kind}:${s.seen.at(-1)?.length}`});
    expect(next,kind).not.toBe(s);
    expect(validState(next),kind).toBe(true);
    s=next;
  }
  return s;
}
function gate(survey:boolean) {
  let s=go(migrateSave(valley),"divideSpring","lureRidge","tendSeed","returnFerry","returnHome","visitPass","shelterCart","partWind");
  if (survey) {
    s=go(s,"learnBackwater","castRidgeFloats","alignRidgeRule");
    s=go(s,s.nascentJourney.voyage.ridgeSurvey!.turn==="middle"?"driveRidgeMiddle":"driveRidgeSouth");
  }
  s=go(s,"returnHome","visitFerry","pairForgeRoot","chooseRidge","readNear","launchBoat","followBoat","readFar");
  expect(s.nascentJourney.voyage.ridgeAnchor).toBe("aboard");
  expect(nascentJourneyQuote(s,"takeShadowReach").error).toBeTruthy();
  s=go(s,"braceStone","workCurrent");
  expect(s.journey.relics.vial).toBe(2);
  if (!survey) expect(nascentJourneyQuote(s,"takeShadowReach").error).toBeTruthy();
  s=go(s,survey?"takeShadowReach":"receiveBoat","returnFerry","returnHome");
  for (let n=0;n<4 && s.nascentJourney.growth.cultivation<1199;n++)
    s=dispatch(s,{id:"ridge-rest-"+n,type:"advance",activity:"cultivate",months:retreatPlan(s,"long").batchMonths});
  return go(s,"advanceLate","visitFerry","visitGate","halfOpen","haulGateBoat");
}
it("用亲历三桩的渡线保锚，门下仍须读迎浪与背水，折掉的近岸针不能凭空复原",()=>{
  const pending=gate(true);
  expect(pending.nascentJourney.gate).toMatchObject({ridgeSkiff:"drifting",response:"boat",backup:false});
  expect(halfGateLetters(pending.nascentJourney).some(m=>m.id==="nascent:gate-witness")).toBe(false);
  expect(migrateSave(JSON.parse(JSON.stringify(pending)))).toEqual(pending);
  for(const blocked of ["returnFerry","readGateArchive","readSkiffDial","prepareUnity"] as const)
    expect(nascentJourneyQuote(pending,blocked).error).toBeTruthy();
  const safe=go(pending,"hookRidgeSkiff");
  expect(safe.nascentJourney.gate.ridgeSkiff).toBe("moored");
  expect(nascentJourneyQuote(safe,"hookRidgeSkiff").error).toBeTruthy();
  const read=go(safe,"readSkiffDial");
  expect(read.nascentJourney.gate).toMatchObject({backup:true,solved:false});
  expect(nascentJourneyQuote(read,"readSkiffDial").error).toBeTruthy();
  const wrong=go(pending,"throwRidgeCrest");
  expect(wrong.nascentJourney.gate.ridgeSkiff).toBe("dragged");
  expect(nascentJourneyQuote(wrong,"readSkiffDial").error).toBeTruthy();
  const carried=go(pending,"liftRidgePilot");
  expect(gateFieldDescription(carried.nascentJourney)).toContain("双股索还盘在岸架上");
});
it("普通布锚能保器胎、舟工与掌尺人；失艇失盘后，须去接舟岸补第一船的物证",()=>{
  const pending=gate(false);
  expect(pending.nascentJourney.voyage.ridgeAnchor).toBe("set");
  expect(nascentJourneyQuote(pending,"hookRidgeSkiff").error).toBeTruthy();
  expect(nascentJourneyQuote(pending,"throwRidgeCrest").error).toBeTruthy();
  const result=go(pending,"liftRidgePilot","returnFerry","readGateNear","followBoat","readGateFar");
  expect(gateFieldDescription(result.nascentJourney)).toContain("旧闸捎来的掌尺人手印");
  expect(gateFieldDescription(result.nascentJourney)).toContain("翻碎的窄艇和铜流盘留在旧闸");
  expect(result.nascentJourney.gate.backup).toBe(false);
  expect(go(result,"salvageBoatGauge").nascentJourney.gate.backup).toBe(true);
  const fake=structuredClone(result);
  fake.nascentJourney.gate.ridgeSkiff="moored";
  expect(validState(fake)).toBe(false);
});
it("旧青嶂接舟档不追授铁锚，也不替它编写第二艇的得失",()=>{
  const s=go(migrateSave(formerLate),"visitFerry","visitGate","halfOpen","haulGateBoat","returnFerry");
  expect(s.nascentJourney.voyage.ridgeAnchor).toBeUndefined();
  expect(s.nascentJourney.gate.ridgeSkiff).toBeUndefined();
});
