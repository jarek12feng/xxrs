import { expect,it } from "vitest";
import { dispatch,migrateSave,validState,type State } from "../src/core";
import { nascentJourneyQuote,type NascentJourneyMove } from "../src/nascent-journey/rules";
import { endingReview } from "../src/nascent-journey/ending-legacy";
import { endingTrialView } from "../src/nascent-journey/ending-trials";
import { suCopy, suReturnReading, suStationReading, suWatchReading } from "../src/nascent-journey/su-return";
import vial from "../docs/wenlan-two-banks-20261120/valley-vial.json";
import escort from "../docs/su-voyage-20261120/early-escort-start.json";
import completed from "../docs/wenlan-sky-gate-20261120/gate-bottle.json";

let nextId=0;
function act(s:State,...moves:NascentJourneyMove[]) {
  for (const kind of moves) {
    expect(nascentJourneyQuote(s,kind).error,kind).toBe("");
    s=dispatch(s,{type:"nascentJourney",action:{kind},id:"苏婉宁试航"+nextId++});
    expect(validState(s),kind).toBe(true);
    s=migrateSave(s);
  }
  return s;
}
it.each(["ridge","orchard"] as const)("两岸水门与灯位随%s航向改变。误判后水门闭合，花一月重开",bank=>{
  const ridge=bank==="ridge";
  let s=act(migrateSave(vial),"divideSpring","lureRidge","tendSeed","returnFerry","pairForgeRoot",ridge?"chooseRidge":"chooseOrchard","readNear","inspectSuStation");
  const missed=act(s,ridge?"suPostOuter":"suPostInner");
  expect(missed.nascentJourney.ending.legacy.chart?.grounded).toBe(true);
  expect(suStationReading(missed)).toContain("水门重叠");
  expect(nascentJourneyQuote(missed,"suCopyBearing").error).toBeTruthy();
  s=act(missed,"suRefloat");
  expect(s.month-missed.month).toBe(1);
  s=act(s,ridge?"suPostInner":"suPostOuter","suCopyBearing");
  expect(suStationReading(s)).toContain("沉驿逆尺先拓了下来");
  expect(nascentJourneyQuote(s,"crewSuPilot").error).toBeTruthy();
  s=act(s,"escortSuPilot","launchBoat","followBoat","readFar",ridge?"suHighLamp":"meetSuPilot");
  expect(s.nascentJourney.ending.legacy.pilot).toBe("sailed");
  expect(suReturnReading(s)).toContain("水门已经闭合");
  s=act(s,"suRefloat",ridge?"meetSuPilot":"suHighLamp");
  expect(s.nascentJourney.ending.legacy.pilot).toBe("returned");
  const wrong=act(s,ridge?"suTeachTwo":"suTeachOne");
  expect(wrong.nascentJourney.ending.legacy.chart?.handoff).toBe("missed");
  expect(suWatchReading(wrong)).toContain("落诀偏了一拍");
  expect(nascentJourneyQuote(wrong,ridge?"suTeachOne":"suTeachTwo").error).toBeTruthy();
  s=act(wrong,"suRetryWatch",ridge?"suTeachOne":"suTeachTwo");
  expect(s.month-wrong.month).toBe(1);
  expect(s.nascentJourney.ending.legacy.chart?.handoff).toBe("ready");
  expect(suWatchReading(s)).toContain("学徒独自合拢水门");
  expect(()=>migrateSave({...s,version:77})).toThrow();
});

it("同一个药乡圆满档：她先决定谁能接班，再提出留信或同渡，两条约书都不会伪造结契",()=>{
  const atGate=migrateSave(completed);
  const returned=act(atGate,"returnFerry","inspectSuStation","suPostOuter","suSavePilot","crewSuPilot","followBoat","suHighLamp");
  expect(returned.nascentSoul.ceremony).toBe("solitary");
  const desk=act(returned,"returnFerry","returnHome");
  expect(nascentJourneyQuote(desk,"agreeSuTogether").error).toContain("留守");
  const ready=act(returned,"suTeachTwo","returnFerry","returnHome");
  expect(nascentJourneyQuote(ready,"agreeSuMap").error).toContain("独掌");
  for(const together of [true,false]) {
    let s=act(together?ready:desk,together?"agreeSuTogether":"agreeSuMap","visitFerry","visitGate","startKnock","splitBrace","guardPress");
    expect(endingTrialView(s).description).toContain(together?"她的测舟":"古渡归航台");
    const fail=act(s,"anchorGlare","abandonTrace");
    expect(fail.nascentJourney.ending.outcome).toBe("teach");
    s=act(s,"anchorReverse","landBeyond");
    if (together) expect(s.nascentJourney.note).toContain("回声津");
    s=act(s,"sendRoot");
    if (together) expect(s.nascentJourney.note).toContain("分别署名");
    s=act(s,"receiveSkyReply");
    expect(s.nascentSoul.ceremony).toBe("solitary");
    expect(endingReview(s).records.join("")).toContain("药乡零格");
    expect(endingReview(s).records.join("")).toContain("两位阵师守住的外阵");
    expect(endingReview(s).body).toContain(together?"回声津":"古渡药驿");
    const broken=structuredClone(s);
    broken.nascentJourney.ending.legacy.chart!.handoff=together?"none":"ready";
    expect(validState(broken)).toBe(false);
  }
});
it.each(["lamp","seal"] as const)("金丹所赠 %s 在沉江旧驿仅替对应的失误免去候潮",given=>{
  const start=migrateSave(completed);
  const at=start.goldenStory.companionConfirmedAt!;
  start.goldenStory.reunion={
    ...start.goldenStory.reunion,stage:"departed",approach:"ward",sharing:"private",
    metAt:at,departedAt:at,given,returnKnot:true,
  };
  expect(validState(start)).toBe(true);
  let s=act(start,"returnFerry","inspectSuStation");
  const retry=(wrong:NascentJourneyMove,right:NascentJourneyMove,covered:boolean,wait:NascentJourneyMove)=>{
    const missed=act(s,wrong);
    expect(!nascentJourneyQuote(missed,right).error).toBe(covered);
    const ready=covered?missed:act(missed,wait);
    expect(ready.month-s.month).toBe(covered?0:1);
    return act(ready,right);
  };
  s=retry("suPostInner","suPostOuter",given==="seal","suRefloat");
  s=act(s,"suSavePilot","crewSuPilot","followBoat");
  s=retry("meetSuPilot","suHighLamp",given==="lamp","suRefloat");
  s=retry("suTeachOne","suTeachTwo",given==="seal","suRetryWatch");
  expect(s.nascentJourney.ending.legacy.chart?.handoff).toBe("ready");
});

it("无可靠在世近况时，旧图不能让人在现场出现",()=>{
  const s=migrateSave(completed);
  s.goldenStory.companionConfirmedAt=null;s.nascentJourney.location="ferry";
  expect(nascentJourneyQuote(s,"inspectSuStation").error).toBeTruthy();
  expect(suCopy(s,"inspectSuStation")[0]).toContain("旧驿");
});

it("旧驿逆尺能单独指出天炉；一手见证留下的古渡旧桩不受后来航向改变",()=>{
  let s=act(migrateSave(escort),"visitFerry","inspectSuStation","suPostInner","suCopyBearing");
  expect(s.nascentJourney.boat).toMatchObject({blade:false,inscription:false,tree:false});
  s=act(s,"flyFurnace");
  expect(s.nascentJourney.location).toBe("furnace");
  expect(s.nascentJourney.ending.legacy.chart).toMatchObject({origin:"public",station:"copied",earlyMouth:"inner"});
});

it("未练全归航法也能自行叩门；回舟按早年共勘的收信处找到她，绝不补造同渡",()=>{
  const s=act(migrateSave(completed),"returnFerry","inspectSuStation","visitGate","startKnock","splitBrace","guardPress","anchorReverse","landBeyond","sendRoot","receiveSkyReply");
  expect(endingReview(s).body).toContain("人间这段我还没亲自走完");
  expect(endingReview(s).records.join("")).toContain("共勘旧驿时两人抄下的古渡药驿");
  expect(s.nascentJourney.ending.legacy.pact).toBe("none");
  expect(s.nascentJourney.ending.legacy.pilot).toBe("none");
});
