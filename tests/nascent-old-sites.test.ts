import { describe,expect,it } from "vitest";
import { dispatch,migrateSave,validState,type State } from "../src/core";
import { nascentJourneyQuote,type NascentJourneyMove } from "../src/nascent-journey/rules";
import { oldSiteKeys, oldSiteTrialReceipt } from "../src/nascent-journey/old-sites";
import { oldSiteRecord } from "../src/nascent-journey/old-site-record";
import home from "../docs/wenlan-lock-convoy-20261120/late-bottle.json";
import ordinaryGate from "../docs/old-sites-20261120/ordinary-before-gate.json";
import priorGate from "../docs/old-sites-20261120/learned-before-gate.json";
import loaded from "../docs/old-sites-20261120/loaded-window.json";
import late from "../docs/old-sites-20261120/late-learning.json";
import surge from "../docs/old-sites-20261120/prototype-surge.json";

let serial=0;
function move(s:State,...commands:NascentJourneyMove[]) {
  for(const kind of commands) {
    expect(nascentJourneyQuote(s,kind).error,kind).toBe("");
    s=dispatch(s,{type:"nascentJourney",action:{kind},id:"旧境-"+s.month+"-"+(++serial)+"-"+kind});
    expect(validState(s),kind).toBe(true);
    s=migrateSave(s);
  }
  return s;
}
describe("旧地发现的实际去向",()=>{
 it("剑院两处可分开看，误判不发招，人留灯的动作不靠首项",()=>{
   let s=move(migrateSave(home),"visitSwordyard","old-lamp-first");
   expect(oldSiteTrialReceipt(s.nascentJourney,"lamp")).toContain('桩上的剑痕还没同脚印对过');
   expect(oldSiteTrialReceipt(s.nascentJourney,"shed")).toBe('');
   s=move(s,"old-lamp-inspect","old-lamp-measure");
   expect(s.nascentJourney.oldSites?.readings.lamp).toMatchObject({missed:true,proved:false});
   const r=s.nascentJourney.oldSites!.readings.lamp!;
   s=move(s,r.side===0?"old-lamp-second":"old-lamp-first");
   expect(s.nascentJourney.oldSites?.readings.lamp?.proved).toBe(false);
   expect(oldSiteTrialReceipt(migrateSave(JSON.parse(JSON.stringify(s))).nascentJourney,"lamp")).toContain('坠进沙盘');
   s=move(s,r.side===0?"old-lamp-first":"old-lamp-second");
   expect(s.month).toBe(home.month+3);
   expect(s.nascentJourney.oldSites?.readings.lamp?.proved).toBe(true);
 });
 it("五个现场实证都保留；撤岸三路不能叠领，灭灯有一轮引渡成本",()=>{
   const ready=move(migrateSave(priorGate),"halfOpen");
   for(const key of oldSiteKeys)expect(ready.nascentJourney.oldSites?.readings[key]?.proved,key).toBe(true);
   const guard=move(ready,"stepGuardLantern");
   expect(guard.nascentJourney.oldSites?.bank).toBe("both");
   expect(nascentJourneyQuote(guard,"carryInjured").error).toBeTruthy();
   const dark=move(ready,"carryInjured");
   expect(nascentJourneyQuote(dark,"returnFerry").error).toBeTruthy();
   expect(move(dark,"landByVoice").month).toBe(ready.month+1);
 });
 it("原针封样和暖渠对照各补自己的证据；演练可输、可收，不改当年得失",()=>{
   const gate=move(migrateSave(priorGate),"halfOpen","shedTideShape","separateWarmTrace","replayLamp","drillFront");
   expect(gate.nascentJourney.gate).toMatchObject({backup:true,veinRead:true,nearRead:false,farRead:false});
   expect(gate.nascentJourney.oldSites?.rehearsed?.lamp).toBeUndefined();
   const finished=move(gate,"drillBack");
   expect(finished.nascentJourney.oldSites?.rehearsed?.lamp).toBe(true);
   expect(finished.nascentJourney.oldSites?.bank).toBeUndefined();
   expect(nascentJourneyQuote(finished,"salvageBoatGauge").error).toBeTruthy();
   const bad=structuredClone(finished);
   bad.nascentJourney.oldSites!.readings.shed!.proved=false;
   expect(validState(bad)).toBe(false);
 });
 it("小试错放后可依原针、无人台或双阀重校；原款、读数和下一步相同",()=>{
   const base=migrateSave(surge),snow=move(base,"divertPlatform"),needle=move(base,"calibrateSavedNeedle"),valves=move(base,"bleedFirstValve","bleedLastValve");
   expect(valves.month).toBe(snow.month+1);
   for(const s of [snow,needle,valves]){
     expect([s.stones,s.nascentJourney.works.paid,s.nascentJourney.works.phase,s.nascentJourney.works.complete]).toEqual([base.stones,true,1,false]);
     expect(move(s,"releaseEarly").nascentJourney.works.complete).toBe(true);
   }
   expect(nascentJourneyQuote(move(needle,"releaseAfterBell"),"calibrateSavedNeedle").error).toBeTruthy();
   expect(snow.nascentJourney.oldSites?.platform).toBe(true);
   expect(valves.nascentJourney.oldSites?.platform).toBeUndefined();
 });
 it("金丹双点护阵留下的本领也可保住原针，未练过的档不补发招式",()=>{
   let s=move(migrateSave(ordinaryGate),"halfOpen");
   expect(s.nascentJourney.oldSites?.readings.shed).toBeUndefined();
   const untrained=structuredClone(s);
   untrained.goldenStory.teachingPracticeResults=untrained.goldenStory.teachingPracticeResults!.filter(entry=>entry.topic!=="ground");
   expect(nascentJourneyQuote(untrained,"braceArrayNeedle").error).toBeTruthy();
   s=move(s,"braceArrayNeedle");
   expect(s.nascentJourney.oldSites).toMatchObject({arrayNeedle:true,needle:true});
 });
 it("末舟同一息实际只能保人或匣，迟到后重新练不能改写沉匣",()=>{
   const ready=migrateSave(loaded);
   const measured=move(ready,"soundKeel");
   expect(measured.nascentJourney.oldSites?.grain).toBe("late");
   expect(nascentJourneyQuote(measured,"haulDryChest").error).toBeTruthy();
   const chart=move(ready,"compareLoadedRules");
   const rescued=move(chart,"liftSounder");
   expect(nascentJourneyQuote(rescued,"haulDryChest").error).toBeTruthy();
   expect(move(chart,"haulDryChest","delayFour","leaveHelm").nascentJourney.fullWorks.phase).toBe(3);
   const trained=migrateSave(late);
   expect(trained.nascentJourney.oldSites).toMatchObject({grain:"late",rehearsed:{ruler:true}});
 });
 it("回访原迹按账回看；旧档不会晚领任何实证",()=>{
   const s=migrateSave(home);
   expect(s.nascentJourney.oldSites).toBeUndefined();
   expect(oldSiteRecord(s.nascentJourney)).toBe("");
   const forged=migrateSave(priorGate);
   forged.nascentJourney.oldSites!.needle=true;
   expect(validState(forged)).toBe(false);
   expect(()=>migrateSave({...migrateSave(priorGate),version:81})).toThrow();
 });
});
