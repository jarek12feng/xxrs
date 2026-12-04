import vialValley from "../docs/wenlan-two-banks-20261120/valley-vial.json";
import swordValley from "../docs/wenlan-two-banks-20261120/valley-sword.json";
import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { retreatPlan } from "../src/retreat";
import { nascentJourneyQuote, runNascentJourney, type NascentJourneyMove } from "../src/nascent-journey/rules";
import { nascentJourneyView } from "../src/nascent-journey/view";
import middleSave from "../docs/nascent-journey-20261120/normal-month3853.json";
import crossingSave from "../docs/nascent-after-20261116/normal-save-month3533.json";

function go(start: State, ...moves: NascentJourneyMove[]) {
  let s = start;
  for (const kind of moves) {
    const id = [s.month,s.seen.at(-1)?.length,kind].join(":");
    expect(nascentJourneyQuote(s,kind).error,kind).toBe("");
    const n = dispatch(s,{id:s.seen.includes(id) ? id + s.seen.length : id,type:"nascentJourney",action:{kind}});
    expect(validState(n),kind + " " + JSON.stringify(n.nascentJourney)).toBe(true);
    expect(n).not.toBe(s);
    s = migrateSave(n);
  }
  return s;
}
const valley: NascentJourneyMove[] = ["flyValley","surveyPeaks","holdRoots","lureBeast","tendSeed","returnFerry"];
const stele: NascentJourneyMove[] = ["flySteles","turnStone","tieCord","enterStone","readStars","recallStone","returnFerry"];

it("天炉药谷须实到两岸，可误斩、弃胎救船；回港才获得后期资格", () => {
  const start = migrateSave(middleSave);
  let s = go(start,"visitFerry",...valley,"pairForgeRoot","chooseOrchard","readNear","launchBoat","followBoat","readFar","workCurrent");
  expect(s.nascentJourney.growth.cultivation).toBe(780);
  expect(s.nascentJourney.voyage).toMatchObject({adrift:true, fused:false});
  expect(nascentJourneyQuote(s,"receiveBoat").error).toBeTruthy();
  const paused = runNascentJourney(s,{kind:"recoverBoat"},"interrupted-haul", x => ({
    ...x,month:x.month+1,age:x.age+1,pending:{id:"event",kind:"meeting"},
  }));
  expect(paused.pending).toBeTruthy();
  expect(paused.nascentJourney.voyage.adrift).toBe(false);
  const end = go(s,"recoverBoat","receiveBoat","returnFerry","returnHome");
  expect(end.nascentJourney.growth.cultivation).toBe(900);
  expect(end.month - s.month).toBe(5);
  expect(nascentJourneyQuote(end,"advanceLate").error).toContain("1199");
  s = end;
  for (let i=0; i<4 && s.nascentJourney.growth.cultivation < 1199; i++) {
    const plan=retreatPlan(s,"long");
    s=dispatch(s,{id:"two-bank-retreat"+i,type:"advance",activity:"cultivate",months:plan.batchMonths});
  }
  s=go(s,"advanceLate","visitFerry","followBoat","holdDomain");
  expect(s.nascentJourney.growth.cultivation).toBe(1200);
  expect(s.nascentJourney.voyage.domain).toBe(true);
});

it("天炉碑林可先撤离碑背再读第三层，切断内标须回收；灯只能救一次", () => {
  let s=go(migrateSave(middleSave),"visitFerry","flySteles","tieCord","turnStone","enterStone","returnFerry","flySteles");
  expect(s.nascentJourney.steles).toMatchObject({inside:false,layers:2});
  s=go(s,"enterStone","readStars","recallStone","returnFerry","makePilotLamp","pairSteleForge","chooseRidge","readNear","launchBoat","followBoat","readFar","guardReach","cutReturn");
  const month=s.month;
  s=go(s,"raisePilotLamp","cutReturn");
  expect(nascentJourneyQuote(s,"raisePilotLamp").error).toBeTruthy();
  expect(s.month).toBe(month);
  s=go(s,"recoverBoat","workCurrent","receiveBoat");
  expect(s.nascentJourney.valley.outcome).toBe("none");
  expect(s.nascentJourney.voyage.returned).toBe(true);
});

it("普通首渡档先得两处非天炉实证，先守两岸再放舟，独行可完航", () => {
  let s=go(migrateSave(crossingSave),"visitFerry",...stele,...valley,"returnHome");
  expect(s.nascentJourney.growth.cultivation).toBe(360);
  for(let i=0; i<6 && s.nascentJourney.growth.cultivation < 599; i++) {
    const quote=retreatPlan(s,"long");
    s=dispatch(s,{id:"two-sites-"+i,type:"advance",activity:"cultivate",months:quote.batchMonths});
  }
  s=go(s,"advanceMiddle","visitFerry","pairRootStele","chooseRidge","readNear");
  expect(nascentJourneyQuote(s,"launchBoat").error).toContain("上游");
  s=go(s,"guardReach","launchBoat","followBoat","readFar","workCurrent","receiveBoat");
  expect(s.nascentJourney.furnace.recalled).toBe(false);
  expect(s.nascentJourney.growth.cultivation).toBe(720);
  const tampered=structuredClone(s);
  tampered.nascentJourney.voyage.farRead=false;
  expect(validState(tampered)).toBe(false);
});

it("开渠改变兽路，湿涧失手后候潮一月，保存药根；未开渠的高梁同样湿滑", () => {
  const valley = go(migrateSave(middleSave),"visitFerry","flyValley","surveyPeaks","holdRoots");
  const dry = go(valley,"lureRidge");
  expect(dry.nascentJourney.valley.startled).toBe(true);
  const wet = go(valley,"openRill","lureBeast");
  expect(nascentJourneyQuote(wet,"pickRipe").error).toBeTruthy();
  const result = go(wet,"settleBeast","lureRidge","shareRemedy");
  expect(result.nascentJourney.valley).toMatchObject({rill:true, held:true, startled:false, outcome:"shared"});
  expect(result.month).toBe(valley.month+1);
  expect(nascentJourneyQuote(result,"pickRipe").error).toBeTruthy();
});

it("碑背安全撤念保留已读层，炉符可绕开根床而不被误作伪造航段", () => {
  const lost = go(migrateSave(crossingSave),"visitFerry","flySteles","tieCord","turnStone","enterStone","followReflection");
  expect(lost.nascentJourney.steles).toMatchObject({inside:false,layers:2,recalled:false});
  const retreat = go(lost,"enterStone","retreatStone");
  expect(retreat.nascentJourney.steles).toMatchObject({layers:2,inside:false,recalled:false});
  expect(retreat.nascentJourney.growth.cultivation).toBe(0);
  for (const saved of [lost, retreat]) {
    const view = nascentJourneyView(migrateSave(JSON.parse(JSON.stringify(saved))));
    expect(view.description).toContain("已读到第二层");
    expect(view.actions.find(a => a.kind === "enterStone")?.label).toBe("循旧绳重入碑阴");
  }
  let s=go(migrateSave(crossingSave),"visitFerry","rubNames","flyFurnace","readVein","turnSea","traceRune","recall","returnFerry",...valley,"returnHome");
  for(let i=0; i<4 && s.nascentJourney.growth.cultivation < 599; i++){
    const plan=retreatPlan(s,"long");
    s=dispatch(s,{id:"rune-path-"+i,type:"advance",activity:"cultivate",months:plan.batchMonths});
  }
  s=go(s,"advanceMiddle","visitFerry","pairForgeRoot","chooseRidge","readNear","launchBoat","followBoat","readFar","divertVein","receiveBoat");
  expect(s.nascentJourney.voyage.guard).toBe(false);
  expect(s.nascentJourney.voyage.returned).toBe(true);
  const invented=structuredClone(s);
  invented.nascentJourney.furnace.outcome="shared";
  expect(validState(invented)).toBe(false);
});


it("问澜出战器物决定泉边手法，收过的熟药无法再取或留种", () => {
  const vial = migrateSave(vialValley), sword = migrateSave(swordValley);
  expect(nascentJourneyQuote(vial,"cutFruit").error).toBeTruthy();
  expect(nascentJourneyQuote(sword,"divideSpring").error).toBeTruthy();
  const home = go(sword,"returnFerry","returnHome");
  const equipped = dispatch(home,{id:"switch-vial",type:"treasure",action:{kind:"deploy",item:"vial"}});
  const plain = go(equipped,"visitFerry","flyValley");
  expect(plain.journey.equipped).toBe("vial");
  expect(nascentJourneyQuote(plain,"divideSpring").error).toBeTruthy();
  const seed = go(vial,"divideSpring","lureRidge","tendSeed");
  expect(seed.nascentJourney.valley).toMatchObject({rill:true,outcome:"seed"});
  const fruit = go(sword,"cutFruit");
  expect(fruit.growth.medicines.healing).toBe(sword.growth.medicines.healing+1);
  for(const kind of ["cutFruit","pickRipe","tendSeed"] as const)
    expect(nascentJourneyQuote(fruit,kind).error).toBeTruthy();
});

it("两岸须辨受力处，弃胎和留胎结算一次，梨根接舟可保住器胎与灯", () => {
  const ferry = go(migrateSave(vialValley),"divideSpring","lureRidge","tendSeed","returnFerry","makePilotLamp","pairForgeRoot");
  for (const bank of ["chooseOrchard","chooseRidge"] as const) {
    const trial = go(ferry,bank,"readNear","launchBoat","followBoat","readFar");
    const orchard = bank === "chooseOrchard";
    const good = orchard ? "guardReach" : "braceStone";
    const clean = go(trial,good,"workCurrent");
    expect(clean.journey.relics.vial).toBe(2);
    expect(nascentJourneyQuote(clean,"workCurrent").error).toBeTruthy();
    const lost = go(trial,orchard ? "braceStone" : "guardReach");
    expect(lost.nascentJourney.voyage.adrift).toBe(true);
    const empty = go(lost,"recoverBoat","receiveBoat");
    expect(empty.journey.relics.vial).toBe(1);
    expect(nascentJourneyQuote(empty,"recoverBoat").error).toBeTruthy();
    const rescued = go(lost,orchard ? "rootTow" : "raisePilotLamp",good,"workCurrent","receiveBoat");
    expect(rescued.journey.relics.vial).toBe(2);
    expect(rescued.workshop.temper.vial).toBe("flow");
    expect(rescued.nascentJourney.voyage.lamp).toBe(orchard ? "ready" : "spent");
    expect(rescued.nascentJourney.growth).toEqual(empty.nascentJourney.growth);
  }
});
