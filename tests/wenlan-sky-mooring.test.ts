import { restoreOldForecast } from "./legacy-knock";
import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { endingReview } from "../src/nascent-journey/ending-legacy";
import { endingTrialView } from "../src/nascent-journey/ending-trials";
import { nascentJourneyQuote, type NascentJourneyMove } from "../src/nascent-journey/rules";
import bottle from "../docs/wenlan-sky-gate-20261120/gate-bottle.json";
import blade from "../docs/wenlan-sky-gate-20261120/gate-blade.json";

function act(start:State,...moves:NascentJourneyMove[]) {
  let s=start;
  for(const kind of moves) {
    expect(nascentJourneyQuote(s,kind).error,kind).toBe("");
    s=dispatch(s,{type:"nascentJourney",action:{kind},id:"问澜终局"+kind+s.seen.length});
    expect(validState(s),kind).toBe(true);
    s=migrateSave(JSON.parse(JSON.stringify(s)));
  }
  return s;
}
it.each(["bottle","blade"])("同一%s门前档的水窗、退还与备具补救都可重载",role=>{
  const vial=role==="bottle";
  const start=migrateSave(vial?bottle:blade);
  const correct=vial?"anchorReverse":"anchorWait", wrong=vial?"anchorWait":"anchorReverse";
  const tool=vial?"drawSkyWater":"spliceSkyRope", gift=vial?"sendRoot":"sendBlade";
  const gate=(s:State)=>act(s,"startKnock",vial ? "splitBrace" : "splitSeam",vial ? "guardPress" : "guardRecall");
  const prepared=act(gate(act(start,"proveReturnLine")),correct,"landBeyond",gift,"receiveSkyReply");
  expect(prepared.nascentJourney.ending.rounds[2]?.operation).toBe(100);
  const window=gate(start);
  expect(nascentJourneyQuote(window,tool).error).toBeTruthy();
  const lost=act(window,"anchorGlare","abandonTrace","teachArchive","seeTeaching");
  expect(lost.nascentJourney.ending.outcome).toBe("teach");
  expect(lost.injury).toBe(start.injury+1);
  expect(endingReview(lost).records.join("")).toContain("退还人间");
  const slip=act(window,wrong);
  expect(slip.nascentJourney.ending.missedBeat).toBe(wrong);
  const actualClue = vial ? "瓶底的黄沙已经裹住归标" : "门索还绷着，索一回抽";
  expect(endingTrialView(slip).description).toContain(actualClue);
  expect(slip.nascentJourney.note).toContain(actualClue);
  const recovered=act(slip,tool,"landBeyond",gift,"receiveSkyReply");
  expect(recovered.nascentJourney.ending.rounds[2]).toMatchObject({choice:wrong,operation:75});
  expect(endingReview(recovered).body).toContain(vial?"空筒架":"旧长索");
  expect(endingReview(prepared).records.join("")).toContain("第"+(vial?3:4)+"格");
  const noFerry=structuredClone(start);
  noFerry.nascentJourney.fullWorks.landing="lostSkiff";
  expect(nascentJourneyQuote(act(gate(noFerry),wrong),tool).error).toBeTruthy();
  expect(nascentJourneyQuote(act(gate(noFerry),wrong),"recoverTrace").error).toBe(""); // 裂界时的掌印仍在
  expect(act(act(gate(act(noFerry,"proveReturnLine")),wrong),"recoverTrace").nascentJourney.ending.rounds[2]?.operation).toBe(50);
});

it("v76门内的旧定标保持原结算；错拍与历史水签不能伪造",()=>{
  const start=act(migrateSave(blade),"startKnock","splitSeam","guardRecall");
  const old=structuredClone(start);
  delete old.nascentJourney.ending.snapshot!.tideWindow;
  restoreOldForecast(old);
  delete old.nascentJourney.ending.snapshot!.guardPulse;
  delete old.nascentJourney.ending.snapshot!.breach;
  const resumed=migrateSave({...old,version:76});
  expect(act(resumed,"anchorGlare","abandonTrace").nascentJourney.ending.outcome).toBe("ascend");
  expect(()=>migrateSave({...start,version:76})).toThrow();
  const error=act(start,"anchorReverse");
  error.nascentJourney.ending.missedBeat="anchorWait";
  expect(validState(error)).toBe(false);
  start.nascentJourney.ending.snapshot!.tideWindow=3;
  expect(validState(start)).toBe(false);
});
