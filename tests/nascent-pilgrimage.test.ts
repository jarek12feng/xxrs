import { actionSound } from "../src/action-sound";
import { describe, expect, it } from "vitest";
import { dispatch, migrateSave } from "../src/core";
import { nascentJourneyQuote, type NascentJourneyMove } from "../src/nascent-journey/rules";
import { freshPilgrimage, monumentSites, validPilgrimage } from "../src/nascent-journey/pilgrimage-state";
import { pilgrimageView, snowPassTracks } from "../src/nascent-journey/pilgrimage";
import { freshExpedition } from "../src/expedition/rules";
import finishedLocks from "../docs/nascent-completion-20261120/normal-locks-4756.json";

const sites = [
  ["lamp","watchPearWater","orchard","watchEstateIrrigation","estate"],
  ["locks","handOverGauge","ferry","receivePublicBoat","trialBank"],
  ["beacon","lendStarAnchor","furnace","seeTravelerReturn","gate"],
] as const;

describe.each(sites)("%s 圆满与故地", (plan, first, near, second, far) => {
  it("requires full load and an on-site 2399 recall, with neither recall nor the stone charging twice", () => {
    let s = migrateSave(finishedLocks);
    const j = s.nascentJourney;
    j.works.plan = plan;
    j.pilgrimage = freshPilgrimage();
    j.location = monumentSites[plan];
    j.growth.cultivation = 2398;
    const act = (kind:NascentJourneyMove) => dispatch(s,{type:"nascentJourney",action:{kind},id:"check-"+kind});
    expect(act("gatherUnity")).toBe(s);
    j.growth.cultivation = 2399;
    j.growth.insight = 180;
    j.fullWorks.phase = 2;
    expect(act("gatherUnity")).toBe(s);
    j.fullWorks.phase = 3;
    j.location = "home";
    expect(act("gatherUnity")).toBe(s);
    j.location = monumentSites[plan];
    expect(act("raiseMonument")).toBe(s);
    s = act("gatherUnity");
    expect(s.nascentJourney.growth).toMatchObject({cultivation:2400,insight:180});
    expect(s.nascentJourney.note).toContain("180点心得");
    expect(s.nascentJourney.pilgrimage.monument).toBe(false);
    expect(nascentJourneyQuote(s,"gatherUnity").error).toBeTruthy();
    s = act("raiseMonument");
    expect(s.nascentJourney.pilgrimage.monument).toBe(true);
    expect(nascentJourneyQuote(s,"raiseMonument").error).toBeTruthy();
    expect([s.stones,s.month]).toEqual([finishedLocks.stones,finishedLocks.month]);
  });

  it("remembers each distinct witness, permits local irrigation in either order and preserves pass history", () => {
    let s = migrateSave(finishedLocks);
    const j = s.nascentJourney;
    j.works.plan = plan;
    j.pilgrimage = {...freshPilgrimage(),monument:true};
    const act = (kind:NascentJourneyMove) => dispatch(s,{type:"nascentJourney",action:{kind},id:"visit-"+kind});
    j.location = far;
    expect(pilgrimageView(j).moves.includes(second)).toBe(plan === "lamp");
    j.location = near;
    expect(pilgrimageView(j).moves).toContain(first);
    s = act(first);
    expect(s.nascentJourney.pilgrimage.first).toBe(true);
    expect(nascentJourneyQuote(s,first).error).toBeTruthy();
    s.nascentJourney.location = far;
    s = act(second);
    expect(s.nascentJourney.pilgrimage.second).toBe(true);
    expect(pilgrimageView(s.nascentJourney).moves).not.toContain(second);
    expect(pilgrimageView(s.nascentJourney).description).toBeTruthy();
    s.nascentJourney.location = "pass";
    const oldCart = {...s.nascentJourney.pass};
    const beforeOpening = s;
    s = act("sweepSnowPass");
    expect(actionSound(beforeOpening, s, {type:"nascentJourney", action:{kind:"sweepSnowPass"}})).toBe("sword-parry");
    expect(s.nascentJourney.pass).toEqual(oldCart);
    expect(s.nascentJourney.pilgrimage.pass).toBe(true);
    expect(nascentJourneyQuote(s,"shelterCart").error).toBeTruthy();
    expect(validPilgrimage(s.nascentJourney)).toBe(true);
    expect([s.stones,s.month]).toEqual([finishedLocks.stones,finishedLocks.month]);
  });
});

it("rejects forged monument, incomplete engineering load and a downstream handover with no upstream departure", () => {
  const j = migrateSave(finishedLocks).nascentJourney;
  j.pilgrimage.first = false;
  expect(validPilgrimage(j)).toBe(false);
  j.pilgrimage.first = true;
  j.pilgrimage.monument = false;
  expect(validPilgrimage(j)).toBe(false);
  j.pilgrimage = freshPilgrimage();
  j.fullWorks.phase = 2;
  expect(validPilgrimage(j)).toBe(false);
});

it("关石只追忆首趟药车已结算的结果，四种经历都能看见同一条雪廊", () => {
  const escort = freshExpedition();
  const tracks = snowPassTracks(escort);
  expect(tracks).toContain("两行新车辙");
  expect(tracks).not.toContain("当年");
  expect(snowPassTracks({ ...escort, cleared: 1 })).toBe(tracks);
  expect(snowPassTracks({ ...escort, cleared: 1, cargo: "tied" })).toBe(tracks);
  const memories = [
    ["guarded", "守车尾"], ["pursued", "两剑"], ["scattered", "半篓药"], ["stopped", "差一步"],
  ] as const;
  for (const [cargo, detail] of memories) {
    expect(snowPassTracks({ ...escort, cargo })).toBe(tracks);
    const reading = snowPassTracks({ ...escort, cleared: 1, cargo });
    expect(reading).toContain(detail);
    expect(reading).toContain("两行新车辙");
  }
});
