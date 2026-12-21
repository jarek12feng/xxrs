import { restoreOldForecast } from "./legacy-knock";
import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { endingReview, legacyCopy } from "../src/nascent-journey/ending-legacy";
import { trialOperation } from "../src/nascent-journey/ending-state";
import { nascentJourneyQuote, type NascentJourneyMove } from "../src/nascent-journey/rules";
import lamp from "../docs/project-anchor-20261120/gate-lamp.json";
import beacon from "../docs/project-anchor-20261120/gate-beacon.json";

function walk(start:State, ...moves:NascentJourneyMove[]) {
  let s=start;
  for (const kind of moves) {
    expect(nascentJourneyQuote(s,kind).error,kind).toBe("");
    s=dispatch(s,{type:"nascentJourney",id:"碑下"+s.seen.length+kind,action:{kind}});
    expect(validState(s),kind).toBe(true);
    s=migrateSave(JSON.parse(JSON.stringify(s)));
  }
  return s;
}

it.each(["lamp","beacon"])("%s工程在真岸、撤标、借岸接应与自己留绳间作取舍",plan=>{
  const orchard=plan==="lamp", start=migrateSave(orchard?lamp:beacon);
  const enter=(s:State)=>walk(s,"startKnock","splitSeam","guardRecall");
  const aid=orchard?"spillNursery":"pinSurveyMap";
  const gift=orchard?"sendRoot":"sendStar";
  const prepared=enter(walk(start,"proveReturnLine"));
  const clean=walk(prepared,"anchorReverse","landBeyond",gift,"receiveSkyReply");
  expect(endingReview(clean).body).toContain(orchard?"幼苗都喝到了水":"自己拓的图");
  const slip=walk(enter(start),"anchorWait");
  const abandoned=walk(slip,"abandonTrace","teachArchive","seeTeaching");
  expect(abandoned.injury).toBe(start.injury+1);
  expect(endingReview(abandoned).body).toContain(orchard?"先把水引进干泥":"翻到图背");
  expect(nascentJourneyQuote(slip,"recoverTrace").error).toBe("");
  expect(nascentJourneyQuote(slip,orchard?"pinSurveyMap":"spillNursery").error).toBeTruthy();
  const paid=walk(slip,aid,"landBeyond");
  expect(legacyCopy(paid,gift)[1]).toContain(orchard?"补种":"补绘");
  expect(endingReview(walk(paid,gift,"receiveSkyReply")).body).toContain(orchard?"另记了播期":"新图晾干");
  expect(endingReview(walk(paid,"sendBlade","receiveSkyReply")).body).toContain(orchard?"等来春":"一程程领");
  const line=walk(prepared,"anchorWait","recoverTrace","landBeyond",gift,"receiveSkyReply");
  expect(line.nascentJourney.ending.rounds[2]?.operation).toBe(50);
  expect(endingReview(line).body).toBe(endingReview(clean).body);
  const absent=structuredClone(slip);
  absent.nascentJourney.pilgrimage.second=false;
  expect(nascentJourneyQuote(absent,aid).error).toBeTruthy();
  const forged=structuredClone(paid);
  forged.nascentJourney.pilgrimage.second=false;
  expect(validState(forged)).toBe(false);
  expect(()=>migrateSave({...prepared,version:78})).toThrow();
  const legacy=walk(start,"proveReturnLine","startKnock");
  delete legacy.nascentJourney.ending.snapshot!.projectAnchor;
  restoreOldForecast(legacy);
  delete legacy.nascentJourney.ending.snapshot!.guardPulse;
  delete legacy.nascentJourney.ending.snapshot!.breach;
  expect(walk(migrateSave({...legacy,version:78}),"splitSeam","guardRecall","anchorWait").nascentJourney.ending.misstep).toBe(false);
  const snap=prepared.nascentJourney.ending.snapshot!;
  expect(trialOperation({...snap,projectAnchor:"far"},2,"anchorReverse")).toBeNull();
  expect(trialOperation({...snap,projectAnchor:"far"},2,"anchorWait")).toBe(100);
});
