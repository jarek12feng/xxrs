import { restoreOldForecast } from "./legacy-knock";
import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { nascentJourneyQuote, type NascentJourneyMove } from "../src/nascent-journey/rules";
import { endingTrialView } from "../src/nascent-journey/ending-trials";
import { endingReview } from "../src/nascent-journey/ending-legacy";
import lamp from "../docs/project-anchor-20261120/gate-lamp.json";
import bottle from "../docs/wenlan-sky-gate-20261120/gate-bottle.json";

let sequence=0;
function walk(s:State,...commands:NascentJourneyMove[]) {
  for (const kind of commands) {
    expect(nascentJourneyQuote(s,kind).error,kind).toBe("");
    const next=dispatch(s,{type:"nascentJourney",id:"辨息"+(++sequence),action:{kind}});
    expect(next,kind).not.toBe(s);
    expect(validState(next),kind).toBe(true);
    s=migrateSave(JSON.parse(JSON.stringify(next)));
  }
  return s;
}

it.each([false,true])("护婴耗去的掌印或亲验副绳不能再救定标，亲系 %s",tied=>{
  const start=migrateSave(lamp);
  const gate=walk(tied ? walk(start,"proveReturnLine") : start,"startKnock","splitSeam");
  expect(endingTrialView(gate).description).toContain("慢了半拍");
  const missed=walk(gate,"guardPress");
  expect(nascentJourneyQuote(missed,"guardDraught").error).toContain("没有");
  const spent=walk(missed,"recoverTrace","anchorGlare");
  const guard=spent.nascentJourney.ending.rounds[1]!;
  expect(guard).toMatchObject({choice:"guardPress",operation:75,guardRescue:tied ? "line" : "mark"});
  expect(nascentJourneyQuote(spent,"recoverTrace").error).toContain("收尽");
  const paid=walk(spent,"spillNursery","landBeyond","sendRoot","receiveSkyReply");
  expect(endingReview(paid).records.join("")).toContain(tied ? "空结" : "印已经用尽");
  const hurt=walk(missed,"abandonTrace","anchorGlare","recoverTrace");
  expect(hurt.nascentJourney.ending.rounds[1]!.score).toBeLessThan(55);
  expect(hurt.nascentJourney.ending.outcome).toBe("teach");
  expect(hurt.injury).toBe(start.injury+2);
  const forged=structuredClone(spent);
  forged.nascentJourney.ending.rounds[1]!.guardRescue=tied ? "mark" : "line";
  expect(validState(forged)).toBe(false);
});

it("反震需按脉，也可耗一枚真丹在失手前后稳住本体",()=>{
  const start=migrateSave(bottle);
  start.growth.medicines.spirit=1;
  const gate=walk(start,"startKnock","splitBrace");
  expect(endingTrialView(gate).description).toContain("石粉");
  const correct=walk(gate,"guardPress"), direct=walk(gate,"guardDraught");
  expect(correct.growth.medicines.spirit).toBe(1);
  expect(direct.growth.medicines.spirit).toBe(0);
  const missed=walk(gate,"guardRecall");
  expect(missed.nascentJourney.ending.missedGuard).toBe("guardRecall");
  const rescued=walk(missed,"guardDraught","anchorGlare","recoverTrace");
  expect(rescued.nascentJourney.ending.rounds[1]).toMatchObject({choice:"guardRecall",operation:100,guardRescue:"medicine"});
  expect(rescued.injury).toBe(start.injury);
  expect(rescued.growth.medicines.spirit).toBe(0);
  expect(rescued.nascentJourney.ending.outcome).toBe("ascend");
  const forged=structuredClone(rescued);
  forged.growth.medicines.spirit++;
  expect(validState(forged)).toBe(false);
});

it.each([5,6])("带伤%d层入门，两次门伤都按伤势上限结算",wound=>{
  const start=migrateSave(lamp);
  start.injury=wound;
  const gate=walk(start,"startKnock","splitRush","recoverTrace","guardRecall");
  expect(nascentJourneyQuote(gate,"recoverTrace").error).toContain("没有留下掌印");
  const hurt=walk(gate,"abandonTrace");
  expect(hurt.injury).toBe(6);
  const back=walk(hurt,"anchorGlare","abandonTrace","teachEstate","seeTeaching");
  expect(back.injury).toBe(6);
  expect(back.status).toBe("complete");
});

it("旧门内快照按原护婴法结算，旧门前档重新入门能看见反震",()=>{
  const original=migrateSave(bottle);
  const gate=walk(original,"startKnock","splitBrace");
  for (const version of [81,82]) {
    expect(()=>migrateSave({...gate,version})).toThrow();
    const old=structuredClone(gate);
    restoreOldForecast(old);
    delete old.nascentJourney.ending.snapshot!.guardPulse;
    const resumed=migrateSave({...old,version});
    expect(walk(resumed,"guardRecall").nascentJourney.ending.rounds).toHaveLength(2);
    expect(walk(gate,"guardRecall").nascentJourney.ending.misstep).toBe(true);
  }
});

it("反震拖垮三关时，手稿和后辈实际演示同一处补法",()=>{
  const gate=migrateSave(lamp);
  gate.spirit.trauma=3;
  const failed=walk(gate,"startKnock","splitRush","recoverTrace","guardRecall","abandonTrace","anchorReverse");
  expect(failed.nascentJourney.ending.outcome).toBe("teach");
  const heir=walk(failed,"teachArchive","seeTeaching");
  const review=endingReview(heir);
  expect(review.body).toContain("替师弟按住本脉");
  expect(review.records.join("")).toContain("先按住本脉");
});
