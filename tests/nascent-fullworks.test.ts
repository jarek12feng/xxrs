import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { nascentJourneyQuote, runNascentJourney, type NascentJourneyMove } from "../src/nascent-journey/rules";
import { fullWorksTerms } from "../src/nascent-journey/fullworks-state";
import { fullWorksGoal } from "../src/nascent-journey/fullworks-view";
import { nascentBlock } from "../src/nascent-journey/growth";
import { nascentJourneyView } from "../src/nascent-journey/view";
import normalLamp from "../docs/nascent-half-gate-20261120/normal-unity-4405.json";
import { prototypeTerms, type WorksPlan } from "../src/nascent-journey/works-state";

let n = 0;
function go(s: State, ...moves: NascentJourneyMove[]) {
  for (const kind of moves) {
    expect(nascentJourneyQuote(s,kind).error, kind).toBe("");
    s = dispatch(s,{id:"全域核账"+n++,type:"nascentJourney",action:{kind}});
    expect(validState(s),kind).toBe(true);
  }
  return s;
}
function onQuay(plan: WorksPlan) {
  const s = migrateSave(normalLamp);
  // Isolate branch-specific rules at a completed prototype; only the lamp case uses the actual checkpoint as-is.
  if (plan !== "lamp") {
    s.nascentJourney.works.plan = plan;
    s.nascentJourney.works.installed = prototypeTerms[plan].months;
    s.nascentJourney.works.phase = plan === "locks" ? 2 : 4;
  }
  return go(s,"visitFerry");
}
const routes = {
  lamp: {bad:"reviseFar",good:"reviseNear",readout:"近灯先灭",end:["visitOrchard","floodTrunk","repairFull","cutTrunk","returnFerry","visitEstate","feedBeds","yieldRoots"]},
  locks: {bad:"reviseTwo",good:"reviseThree",readout:"第三格",end:[]},
  beacon: {bad:"reviseBright",good:"reviseOffset",readout:"半寸",end:["flyFurnace","enterChart","returnFerry","visitGate","steerGlare","repairFull","steerMirror","returnFerry","flyFurnace","leaveAnchor"]},
} satisfies Record<WorksPlan,{bad:NascentJourneyMove;good:NascentJourneyMove;readout:string;end:NascentJourneyMove[]}>;
it.each(["lamp","locks","beacon"] as const)("%s 按小试校图、抵扣一期，失准后只重校一段", plan => {
  const r = routes[plan], t = fullWorksTerms(plan), proto = prototypeTerms[plan];
  let s = onQuay(plan);
  const initialCash = s.stones, firstMonth = s.month;
  expect(fullWorksGoal(s.nascentJourney)).toContain(r.readout);
  s = go(s,r.bad);
  expect(s.nascentJourney.fullWorks.revised).toBe(false);
  expect(nascentJourneyQuote(s,"fundFull").error).toBeTruthy();
  s = go(s,r.good,"surveyFull","fundFull");
  const survey = s.nascentJourney.fullWorks.surveyMonths;
  expect(s.stones).toBe(initialCash + survey * 20000 - (proto.fullCost - proto.cost));
  expect(nascentJourneyQuote(s,"fundFull").error).toBeTruthy();
  s = go(s,"buildFull");
  expect(s.month - firstMonth - survey + proto.months).toBe(proto.fullMonths);
  expect(nascentJourneyQuote(s,"buildFull").error).toBeTruthy();
  expect(s.nascentJourney.fullWorks.installed).toBe(t.months);
  if (plan === "locks") {
    s=go(migrateSave(s),"handLock","followBoat");
    s=go(s,s.nascentJourney.fullWorks.shiftedCurrent ? "delayFour" : "delayThree");
    expect(fullWorksGoal(migrateSave(JSON.parse(JSON.stringify(s))).nascentJourney))
      .toContain(s.nascentJourney.fullWorks.shiftedCurrent ? '第四格才放舟' : '第三格放舟时');
    s=go(s,"repairFull","leaveHelm");
    expect(s.nascentJourney.fullWorks.landing).toBe("lostSkiff");
  } else s = go(migrateSave(s),...r.end);
  expect(s.nascentJourney.fullWorks).toMatchObject({phase:3,failed:false});
  expect(s.nascentJourney.growth.cultivation).toBe(1800);
  expect(nascentJourneyQuote(s,"gatherUnity").error).toContain("2399");
  const [road, stone, months] = ({
    lamp: ["visitEstate", "山泉分水石", 6],
    locks: ["followBoat", "双岸水则石", 8],
    beacon: ["flyFurnace", "炉沿界石", 6],
  } as const)[plan];
  s = go(s, "returnFerry");
  const route = () => nascentJourneyView(s).actions.find(a => a.kind === road)!;
  expect(route().detail).toContain("还差599点婴元");
  expect(route().detail).toContain(`往返${months}个月`);
  expect(route().error).toBe("");
  if (plan === "beacon") {
    const detour = structuredClone(s);
    detour.nascentJourney.furnace.bridgeBroken = true;
    expect(nascentJourneyView(detour).actions.find(a => a.kind === road)?.detail).toContain("往返7个月");
  }
  s.nascentJourney.growth.cultivation = 2399;
  expect(route().detail).toContain(stone);
  s = go(s, road);
  const leave = () => nascentJourneyView(s).actions.find(a => a.kind === "returnFerry")!;
  expect(leave().detail).toContain("尚未收念");
  s = go(s, "gatherUnity");
  expect(leave().detail).toContain("尚未立碑");
  s = go(s, "returnFerry");
  expect(nascentJourneyView(s).description).toContain(stone);
  expect(route().detail).toContain("立碑");
  s = go(s, "returnHome");
  expect(nascentBlock(s)).toContain(stone);
  s = go(s, "visitFerry", road, "raiseMonument");
  expect(leave().detail).not.toContain("尚未立碑");
});
it("余段筹款和施工月中接信后按剩余工程续作，重复凭据不扣款", () => {
  let s = go(onQuay("lamp"),"reviseNear");
  const before = s.stones;
  const interrupt = (v:State) => ({...v,month:v.month+1,age:v.age+1,pending:{id:"工地来信",kind:"meeting" as const}});
  s = runNascentJourney(s,{kind:"surveyFull"},"勘首段",interrupt);
  expect([s.stones,s.nascentJourney.fullWorks.surveyMonths]).toEqual([before+20000,1]);
  s = go({...s,pending:null},"surveyFull","fundFull");
  const paid = s.stones;
  s = runNascentJourney(s,{kind:"buildFull"},"已装首月",interrupt);
  expect(s.nascentJourney.fullWorks.installed).toBe(1);
  s.pending = null;
  expect(runNascentJourney(s,{kind:"buildFull"},"已装首月",interrupt)).toBe(s);
  expect(nascentJourneyQuote(s,"buildFull").months).toBe(29);
  expect(go(s,"buildFull").stones).toBe(paid);
  s.nascentJourney.fullWorks.phase = 3;
  expect(validState(s)).toBe(false);
});
it("正常档在归一后仍须完成全域施工才能踏入药庄，后续到关要说明阵眼", () => {
  const start = onQuay("lamp");
  expect(nascentJourneyQuote(start,"visitEstate").error).toBeTruthy();
  const forged = structuredClone(start);
  forged.nascentJourney.travel = {to:"estate",total:3,remaining:1};
  expect(validState(forged)).toBe(false);
  const built = go(start,"reviseNear","surveyFull","fundFull","buildFull");
  const quay = nascentJourneyView(built);
  expect(quay.description).toContain("药乡灯脉工地赴旧梨园");
  expect(quay.actions.find(row => row.kind === "visitEstate")?.detail).toContain("末畦还接不到水");

  const orchard = go(built,"visitOrchard");
  expect(nascentJourneyView(orchard).description).toContain("两道细渠的水便一起退下去");
  const split = go(orchard,"cutTrunk");
  const returnTrail = nascentJourneyView(split);
  expect(returnTrail.description).toContain("沿下河小径回古渡");
  expect(returnTrail.actions.find(row => row.kind === "returnFerry")?.label).toBe("折返古渡转赴药庄");

  const end = go(split,"returnFerry","visitEstate","feedBeds","yieldRoots");
  expect(fullWorksGoal(end.nascentJourney)).toContain("回古渡静室");
  end.nascentJourney.growth.cultivation = 2399;
  expect(fullWorksGoal(end.nascentJourney)).toContain("晴川药庄的山泉分水石");
});

it("药乡浅岸的小试会改变改图和重舟放行的正确刻度", () => {
  for (const plan of ["lamp","locks"] as const) {
    const s = onQuay(plan);
    s.nascentJourney.voyage.bank = "orchard";
    expect(fullWorksGoal(s.nascentJourney)).toContain(plan === "lamp" ? "药庄远灯先熄" : "第二格");
    const marked = go(s,plan === "lamp" ? "reviseFar" : "reviseTwo");
    expect(marked.nascentJourney.fullWorks.revised).toBe(true);
    if (plan === "locks") {
      const convoy = go(marked,"surveyFull","fundFull","buildFull","handLock","followBoat");
      const end = go(convoy,convoy.nascentJourney.fullWorks.shiftedCurrent ? "delayFour" : "delayThree","leaveHelm");
      expect(end.nascentJourney.fullWorks.phase).toBe(3);
    }
  }
});
