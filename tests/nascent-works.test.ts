import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { nascentJourneyQuote, runNascentJourney, type NascentJourneyMove } from "../src/nascent-journey/rules";
import { nascentJourneyView } from "../src/nascent-journey/view";
import { worksGoal } from "../src/nascent-journey/works-view";
import { prototypeTerms } from "../src/nascent-journey/works-state";
import { retreatPlan } from "../src/retreat";
import middleSave from "../docs/nascent-journey-20261120/normal-month3853.json";
import lateSave from "../docs/nascent-voyage-20261120/normal-late.json";

let sequence = 0;
function go(s: State, ...moves: NascentJourneyMove[]) {
  for (const kind of moves) {
    expect(nascentJourneyQuote(s,kind).error,kind).toBe("");
    s = dispatch(s,{ id:"工程操作"+sequence++,type:"nascentJourney",action:{kind} });
    expect(validState(s),kind).toBe(true);
  }
  return s;
}
function afterSurvey(start = migrateSave(lateSave)) {
  const rootSite: NascentJourneyMove[] = start.nascentJourney.voyage.bank === "ridge" ? ["flyValley", "soundSideVein", "returnFerry"] : ["visitOrchard", "soundSideVein", "returnFerry"];
  return go(start,"visitFerry","visitGate","halfOpen","haulGateBoat","readGateArchive","returnFerry",
    "readGateNear","followBoat","readGateFar","salvageBoatGauge","returnFerry",...rootSite,
    "visitGate","traceSideVein","returnFerry");
}

it("引脉抵阵材，换图余量不能变现或拿来抵下一期", () => {
  const initial = go(afterSurvey(),"planBeacon");
  const prepared = go(initial,"surveyWorks");
  expect(prepared.stones).toBe(initial.stones);
  const changed = go(migrateSave(prepared),"planLocks");
  expect(nascentJourneyQuote(changed,"surveyWorks").error).toBeTruthy();
  const funded = go(changed,"fundWorks");
  expect(funded.stones).toBe(initial.stones);
  expect(funded.nascentJourney.fullWorks.surveyMonths).toBe(0);
  expect(migrateSave({...funded,version:134})).toEqual(funded);
});

it("按项目只付一期，正常档共闸早发一舟可付一月恢复且不重复扣款", () => {
  let s = afterSurvey();
  const month = s.month;
  s = go(s,"planLamp","planLocks");
  expect(nascentJourneyQuote(s,"fundWorks").error).toContain("109,551");
  s = go(s,"surveyWorks","fundWorks");
  expect(s.stones).toBe(10449);
  expect(nascentJourneyQuote(s,"fundWorks").error).toBeTruthy();
  expect(nascentJourneyQuote(s,"planLamp").error).toBeTruthy();
  s = go(s,"buildWorks","followBoat");
  expect(s.nascentJourney.note).toContain("量潮舟仍系在古渡");
  expect(nascentJourneyQuote(s,"releaseEarly").error).toContain("先从古渡发出");
  s = go(s,"returnFerry","launchGaugeBoat","followBoat","releaseEarly");
  expect(s.nascentJourney.works.failed).toBe(true);
  const reloaded = migrateSave(JSON.parse(JSON.stringify(s)));
  reloaded.nascentJourney.note = '后来查了会册。';
  expect(worksGoal(reloaded.nascentJourney)).toContain('第二格举灯时，尾涡还压着青泥线');
  s = go(migrateSave(s),"repairWorks","releaseAfterBell");
  expect(s.month-month).toBe(6 + 10 + 4 + 4 + 4 + 1);
  expect(s.nascentJourney.works).toMatchObject({complete:true,phase:2,installed:10});
  expect(s.stones).toBe(10449);
});
it("断点必须按实测的失水次序续接，错调保住现有原型", () => {
  const paid = go(afterSurvey(),"planLamp","surveyWorks","fundWorks");
  expect(nascentJourneyView(paid).actions.some(a => a.label === "赴梨园试接细脉灯")).toBe(false);
  const ready = go(paid,"buildWorks");
  expect(nascentJourneyView(ready).actions.find(action => action.kind === "visitOrchard")).toMatchObject({
    label: "赴梨园试接细脉灯", months: 2,
  });
  const failed = go(ready,"visitOrchard","closeLampValve","graftFar");
  expect(worksGoal(failed.nascentJourney)).toContain('梨根旁的干泥没见一点湿色');
  const s = go(failed,"repairWorks","graftNear","graftFar");
  expect(s.nascentJourney.works.complete).toBe(true);
  expect(s.stones).toBe(10449+8*20000 - prototypeTerms.lamp.cost);
});
it("远照须撤掉原标，让信物沿独立副标切实回到手里", () => {
  let s = go(afterSurvey(),"planBeacon","surveyWorks","fundWorks","buildWorks","flyFurnace","sendToken",
    "removeMainMark","repairWorks","setSpareMark","removeMainMark","recallByMain","repairWorks");
  expect(s.nascentJourney.works).toMatchObject({phase:3,complete:false});
  s = go(s,"recallBySpare");
  expect(s.nascentJourney.works.complete).toBe(true);
  expect(s.stones).toBe(10449+10*20000 - prototypeTerms.beacon.cost);
});
it("引脉中断按实过月份抵阵材，不发薪，安装由同一账目接续", () => {
  const from = go(afterSurvey(),"planLocks");
  const interrupt = (s:State) => ({...s,month:s.month+1,age:s.age+1,pending:{id:"工地来信",kind:"meeting" as const}});
  let s = runNascentJourney(from,{kind:"surveyWorks"},"partial-pay",interrupt);
  expect([s.stones,s.nascentJourney.works.surveyMonths]).toEqual([10449,1]);
  expect(nascentJourneyQuote({...s,pending:null},"fundWorks").error).toContain("89,551");
  const legacy = migrateSave({...s,pending:null,version:134,stones:30449});
  expect([legacy.stones, legacy.nascentJourney.works.surveyMonths]).toEqual([30449,0]);
  s = go({...s,pending:null},"surveyWorks","fundWorks");
  s = runNascentJourney(s,{kind:"buildWorks"},"partial-build",interrupt);
  expect(s.nascentJourney.works.installed).toBe(1);
  const resumed = {...s,pending:null};
  expect(nascentJourneyQuote(resumed,"buildWorks").months).toBe(9);
  expect(go(resumed,"buildWorks").nascentJourney.works.installed).toBe(10);
  const forged = structuredClone(resumed);
  forged.nascentJourney.works.complete = true;
  expect(validState(forged)).toBe(false);
});
it("药乡比青嶂早一个刻格，照搬青嶂窗口会搁浅", () => {
  let orchard = go(migrateSave(middleSave),"visitFerry","flySteles","tieCord","turnStone","enterStone","readStars",
    "recallStone","returnFerry","pairSteleForge","chooseOrchard","readNear","launchBoat","followBoat",
    "readFar","guardReach","workCurrent","receiveBoat","returnFerry","returnHome");
  for (let i = 0; i < 2; i++) {
    const months = retreatPlan(orchard,"long").batchMonths;
    orchard = dispatch(orchard,{id:"梨堤闭关"+i,type:"advance",activity:"cultivate",months});
  }
  const s = go(afterSurvey(go(orchard,"advanceLate")),"planLocks","surveyWorks","fundWorks","buildWorks","launchGaugeBoat","followBoat");
  const late = go(s,"releaseAfterBell");
  expect(late.nascentJourney.note).toContain("淤浅");
  expect(worksGoal(late.nascentJourney)).toContain('第三格才举灯，旧堤已经露出泥痕');
  const good = go(late,"repairWorks","releaseEarly");
  expect(good.nascentJourney.works.complete).toBe(true);
  expect(good.nascentJourney.note).toContain("两格安全间隔");
});
