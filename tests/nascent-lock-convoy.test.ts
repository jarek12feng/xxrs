import { harvestBell, skyTell } from "../src/nascent-journey/sky-mooring";
import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { nascentJourneyQuote, type NascentJourneyMove } from "../src/nascent-journey/rules";
import bottle from "../docs/wenlan-lock-convoy-20261120/late-bottle.json";
import blade from "../docs/wenlan-lock-convoy-20261120/late-blade.json";
import lockBottle from "../docs/wenlan-lock-convoy-20261120/lock-bottle.json";
import lockBlade from "../docs/wenlan-lock-convoy-20261120/lock-blade.json";

function play(start:State, ...moves:NascentJourneyMove[]) {
  let state = start;
  for (const kind of moves) {
    expect(nascentJourneyQuote(state,kind).error,kind).toBe("");
    state = dispatch(state,{id:"复核共闸"+kind+state.month,type:"nascentJourney",action:{kind}});
    expect(validState(state),kind).toBe(true);
    state = migrateSave(JSON.parse(JSON.stringify(state)));
  }
  return state;
}
it.each([[bottle,"drainSteps","freeTowline","tube"],[blade,"freeTowline","drainSteps","rope"]] as const)(
  "护渡只结算实际出战的二阶主器", (save,correct,wrong,gear) => {
    const at=play(migrateSave(save),"visitFerry","followBoat");
    expect(nascentJourneyQuote(at,wrong).error).toBeTruthy();
    const low=structuredClone(at);
    low.journey.relics[low.journey.equipped!] = 1;
    expect(nascentJourneyQuote(low,correct).error).toBeTruthy();
    expect(play(low,"holdDomain").nascentJourney.fullWorks.wharfGear).toBeUndefined();
    const rescued=play(at,correct);
    expect(rescued.nascentJourney.fullWorks.wharfGear).toBe(gear);
    expect(nascentJourneyQuote(rescued,correct).error).toBeTruthy();
});
it.each([[lockBottle,"spentTube"],[lockBlade,"spentRope"]] as const)(
  "同档准备、抢闸和两种补救都能收念，护下春种后两岸在叩门时应钟", (save,spent) => {
    const start=migrateSave(save);
    const late = spent === "spentRope";
    const failed=play(start,late ? "delayThree" : "delayFour");
    expect(nascentJourneyQuote(failed,"soundKeel").error).toBeTruthy();
    expect(nascentJourneyQuote(start,"useWharfGear").error).toBeTruthy();
    for (const [end,outcome] of [
      [play(start,"soundKeel",late ? "delayFour" : "delayThree"),"whole"],[play(start,"dropSeed"),"lostSeed"],
      [play(failed,"useWharfGear"),spent],[play(failed,"repairFull"),"lostSkiff"],
    ] as const) {
      expect(end.nascentJourney.fullWorks.landing).toBe(outcome);
      expect(nascentJourneyQuote(end,"dropSeed").error).toBeTruthy();
      const publicBoat=play(end,"leaveHelm","gatherUnity","raiseMonument","returnFerry","handOverGauge","followBoat","receivePublicBoat");
      expect(publicBoat.nascentJourney.growth.cultivation).toBe(2400);
      expect(publicBoat.herbs).toBe(start.herbs);
      expect(!!harvestBell(publicBoat.nascentJourney)).toBe(outcome!=="lostSeed");
      expect(skyTell(publicBoat).includes("稻浪")).toBe(outcome!=="lostSeed");
      expect(nascentJourneyQuote(publicBoat,"receivePublicBoat").error).toBeTruthy();
    }
});
it("旧档不追授护渡用的器物，拒绝伪造的货损和借索", () => {
  const state=migrateSave(lockBottle);
  const legacy={...structuredClone(lockBottle),version:74};
  Reflect.deleteProperty(legacy.nascentJourney.fullWorks,"wharfGear");
  expect(migrateSave(legacy).nascentJourney.fullWorks.wharfGear).toBeUndefined();
  legacy.nascentJourney.fullWorks.wharfGear="rope";
  expect(()=>migrateSave(legacy)).toThrow();
  state.nascentJourney.fullWorks.landing="spentRope";
  expect(validState(state)).toBe(false);
});
