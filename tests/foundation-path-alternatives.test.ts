
import { expect, it } from "vitest";
import { writeFileSync } from "node:fs";
import { grantTechnique } from "../src/techniques";
import { journeyCheckpoint, journeyPlayer } from "../tools/foundation-journey-checkpoint";
import { battleError, foundationGoal } from "../src/foundation-journey/progression";
import { foundationBlock } from "../src/foundation-journey/growth-state";
import { finishSpiritManual } from "../tools/spirit-policy";
import { findCombatRoute } from "../tools/foundation-tactics-audit";
import { foundationCap } from "../src/progression/caps";
import { migrateSave } from "../src/core";

function trialState() {
  const s = journeyCheckpoint("male", false, "sword", "blade");
  const q = s.foundationJourney;
  q.heroine.meeting = "supplies";
  q.heroine.purpose = "longevity";
  s.adventure.road.surveyed = true;
  q.location = "ferry";
  q.ferry = 2;
  q.inheritance = "spring";
  s.spirit!.manual = "learned";
  grantTechnique(s, "spring");
  return s;
}

it("application accepts the existing main and still requires preparation and the trial site", () => {
  const s = trialState();
  expect(s.journey.main).toBe("blade");
  expect(battleError(s, "application")).toBe("");
  expect(foundationGoal(s)).toContain("无须为此换装");
  expect(foundationBlock(s)).toContain("无须换装");
  s.spirit!.manual = "found";
  expect(battleError(s, "application")).toContain("研修三月");
  s.spirit!.manual = "learned";
  s.foundationJourney.location = "home";
  expect(battleError(s, "application")).not.toBe("");
});

it.each([['blade','spring'],['spring','breath'],['breath','blade']] as const)("%s completes the trial without equipping inherited %s", (main, inherited) => {
  const p = journeyPlayer(journeyCheckpoint('male',false,'sword',main));
  p.act({kind:'travel',destination:'ferry'});
  p.fight('well');
  p.act({kind:'inherit',technique:inherited});
  p.send({type:'equip',technique:main});
  finishSpiritManual(p);
  while(p.state.herbs<16)p.send({type:'supplies'});
  expect(p.state.journey.main).toBe(main);
  if (process.env.AGENCY_REVIEW && main === 'blade') writeFileSync('docs/agency-review-20261118/application-start.json', JSON.stringify(p.state,null,2));
  p.act({kind:'battle',battle:'application'});
  expect(p.state.foundationJourney.duel?.id).toBe('application');
  const route=findCombatRoute(p.state);
  expect(route).not.toBeNull();
  for(const move of route!.moves)p.act({kind:'move',move});
  expect(p.state.foundationJourney.won).toContain('application');
  expect(p.state.journey.main).toBe(main);
  expect(p.state.foundationJourney.inheritance).toBe(inherited);
  expect(foundationCap(p.state)).toBe(399);
  expect(p.state.foundationJourney.last).not.toContain('灵石 +0');
  expect(p.state.foundationJourney.last).not.toContain('修行 +0');
  expect(p.state.foundationJourney.last).toContain('灵元仍循周天平稳流转');
  expect(migrateSave(JSON.parse(JSON.stringify(p.state)))).toEqual(p.state);
});
