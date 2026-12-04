import { describe, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { endingTrialPreview, endingTrialView } from "../src/nascent-journey/ending-trials";
import { nascentJourneyQuote, type NascentJourneyMove } from "../src/nascent-journey/rules";
import { passesKnock, trialScore } from "../src/nascent-journey/ending-state";
import lamp from "../docs/nascent-completion-20261120/normal-lamp-complete.json";
import locks from "../docs/nascent-completion-20261120/normal-locks-4756.json";
import beacon from "../docs/nascent-completion-20261120/normal-beacon-complete.json";

function go(s:State,...actions:NascentJourneyMove[]) {
  for(const [i,kind] of actions.entries()) {
    expect(nascentJourneyQuote(s,kind).error,kind).toBe("");
    s=dispatch(s,{type:"nascentJourney",action:{kind},id:'末途'+s.seen.length+i+kind});
    expect(validState(s),kind).toBe(true);
  }
  return s;
}
function atHome(original:unknown) {
  const s=migrateSave(original);
  return s.nascentJourney.location==="pass" ? go(s,"returnHome") : go(s,"returnFerry","returnHome");
}

describe("formal sky gate",()=>{
  it("uses exact three-gate and average floors, including values rounding up to a pass",()=>{
    expect(passesKnock([55,75,80])).toBe(true);
    expect(passesKnock([54,78,80])).toBe(false);
    expect(passesKnock([69,70,70])).toBe(false);
    expect(passesKnock([54.999,80,85])).toBe(false);
    expect(passesKnock([69.99,70,70])).toBe(false);
    const model={w:95,b:60,s:35,p:50};
    expect([trialScore(model,0,75),trialScore(model,1,75),trialScore(model,2,50)]).toEqual([77.25,56,53]);
  });
  it("uses current paired equipment, real injury, effective sense and earned preparation",()=>{
    const s=go(atHome(lamp),"visitFerry","visitGate");
    const before=endingTrialPreview(s);
    expect(before.snapshot).toMatchObject({foundation:14,sense:15,pressure:true,returnProof:true,ward:true,backup:false,p:75});
    expect(before.snapshot).toMatchObject({w:80,b:80,s:80,hp:107,damage:243,net:59});
    expect(before.snapshot.sequence).toHaveLength(3);
    expect(before.conservative).toEqual([78.25,78,78]);
    const hurt=structuredClone(s); hurt.injury=4; hurt.spirit.trauma=2;
    const after=endingTrialPreview(hurt);
    expect(after.snapshot.hp).toBeLessThan(before.snapshot.hp);
    expect(after.snapshot.w).toBeLessThan(before.snapshot.w);
    expect(after.snapshot.sense).toBe(before.snapshot.sense-6);
    const changed=structuredClone(s);
    changed.journey.main="spring";changed.journey.equipped=null;changed.treasures.artifacts=[];
    expect(endingTrialPreview(changed).snapshot.w).not.toBe(before.snapshot.w);
    const marked=go(s,"proveReturnLine");
    expect(marked.month).toBe(s.month+1);
    expect(nascentJourneyQuote(marked,"proveReturnLine").error).toBeTruthy();
    expect(endingTrialPreview(marked).snapshot.p).toBe(100);
  });
  it.each([["lamp",lamp],["locks",locks],["beacon",beacon]] as const)("%s can stay alive, teach or ascend from the same normal life",(_,original)=>{
    const home=atHome(original), stay=go(home,"leaveChronicle");
    expect(stay.status).toBe("alive");
    expect(go(stay,"visitFerry").nascentJourney.ending.outcome).toBe("stay");
    expect(nascentJourneyQuote(go(stay,"visitFerry","visitGate"),"startKnock").error).toBeTruthy();
    const gate=go(home,"visitFerry","visitGate","startKnock");
    const failed=go(gate,"splitRush","abandonTrace","guardRecall","abandonTrace","anchorGlare","abandonTrace");
    expect(failed.nascentJourney.ending.outcome).toBe("teach");
    expect(failed.injury).toBe(Math.min(6,gate.injury+2));
    expect(go(failed,"teachArchive","seeTeaching").status).toBe("complete");
    const passed=go(gate,"splitSeam","guardRecall","anchorReverse");
    expect(passed.nascentJourney.ending.outcome).toBe("ascend");
    expect(go(passed,"landBeyond","sendRoot","receiveSkyReply").status).toBe("complete");
    expect(passed.month).toBe(gate.month);
  });
  it("a verified spare line improves the score but cannot restore an abandoned root marker",()=>{
    const gate=go(atHome(lamp),"visitFerry","visitGate");
    const decisions=["startKnock","splitSeam","guardPress","abandonTrace","anchorGlare","abandonTrace"] as const;
    const plain=go(gate,...decisions), prepared=go(go(gate,"proveReturnLine"),...decisions);
    expect(plain.nascentJourney.ending.outcome).toBe("teach");
    expect(prepared.nascentJourney.ending.outcome).toBe("teach");
    expect(prepared.nascentJourney.ending.rounds[2]!.score).toBeGreaterThan(plain.nascentJourney.ending.rounds[2]!.score);
    expect(plain.nascentJourney.ending.rounds.map(r=>r.operation)).toEqual([100,0,0]);
    expect(prepared.nascentJourney.ending.rounds.map(r=>r.operation)).toEqual([75,0,0]);
  });
  it("protects the original snapshot and settles each loss or medicine once after reload",()=>{
    let s=go(atHome(lamp),"visitFerry","visitGate");
    s.growth.medicines.spirit=1;
    s=go(s,"startKnock","splitRush");
    expect(endingTrialView(migrateSave(s)).description).toContain('撞在整片云壁上');
    const snap=structuredClone(s.nascentJourney.ending.snapshot);
    expect(nascentJourneyQuote(s,"returnFerry").error).toBeTruthy();
    expect(nascentJourneyQuote(s,"splitSeam").error).toBeTruthy();
    s=go(migrateSave(s),"recoverTrace","guardDraught");
    expect(s.nascentJourney.ending.rounds.map(r=>r.operation)).toEqual([50,100]);
    expect(s.growth.medicines.spirit).toBe(0);
    expect(nascentJourneyQuote(s,"guardDraught").error).toBeTruthy();
    expect(endingTrialPreview(s).snapshot).toEqual(snap);
    expect(migrateSave(s)).toEqual(s);
    const forged=structuredClone(s);
    forged.nascentJourney.ending.rounds[0]!.score+=.01;
    expect(validState(forged)).toBe(false);
    const mutations = [
      (v:State)=>{v.nascentJourney.ending.snapshot!.w=100;},
      (v:State)=>{v.nascentJourney.ending.snapshot!.gear=[];},
      (v:State)=>{v.nascentJourney.ending.snapshot!.foundation++;},
      (v:State)=>{v.nascentJourney.ending.snapshot!.medicine++;},
      (v:State)=>{v.nascentJourney.ending.snapshot!.backup=true;v.nascentJourney.ending.snapshot!.p=100;},
      (v:State)=>{v.nascentJourney.ending.snapshot!.sequence=[];},
      (v:State)=>{v.nascentJourney.ending.snapshot!.sequence[0]={move:"strike",art:"tideCut"};},
      (v:State)=>{v.status="complete";},
    ];
    for(const mutate of mutations) {
      const bad=structuredClone(s); mutate(bad);
      expect(validState(bad)).toBe(false);
      expect(()=>migrateSave(bad)).toThrow();
    }
  });
});
