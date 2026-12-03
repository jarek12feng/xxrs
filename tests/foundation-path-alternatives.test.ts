import { wellForms, ferryAfterPassage } from "../src/foundation-journey/ferry-passage";
import { ferryKin } from "../src/foundation-journey/ferry-inquiry";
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

it.each([['spring','escort'],['blade','break'],['breath','break']] as const)('%s 沉井所得与 %s 离渡后可重读，补证追责不会再次送人或抹平副联来历', (technique, outcome) => {
  const p = journeyPlayer(journeyCheckpoint());
  p.act({kind:'travel', destination:'ferry'});
  p.fight('well');
  p.act({kind:'inherit', technique});
  expect(p.state.foundationJourney.last).toContain(wellForms[technique].name);
  p.fight('application');
  p.fight('exit');
  p.act({kind:'sister'}); p.act({kind:'reuniteSister'}); p.act({kind:'consent'});
  expect(ferryKin(p.state, true).speech).toContain('两堂要核，带副页去');
  for (const evidence of ['paper','registry','control'] as const) p.act({kind:'evidence',evidence});
  p.act({kind:'ferryOutcome',outcome});
  const state = p.state;
  expect(state.foundationJourney.ferryOutcome).toBe(outcome);
  expect(ferryKin(state, true).speech).toContain(outcome === 'break' ? '洇开的地方先空着' : '药队已经在对岸接下了');
  expect(ferryAfterPassage(migrateSave(JSON.parse(JSON.stringify(state))))).toEqual(ferryAfterPassage(state));
  expect(ferryAfterPassage(state)?.note).toContain(outcome==='break' ? '维护副联' : '证词');
  if (outcome === 'break') {
    expect(state.foundationJourney.evidence).not.toContain('control');
    p.act({kind:'evidence',evidence:'control'});
    expect(p.state.foundationJourney.last).toContain('原簿已损');
    expect(ferryAfterPassage(p.state)?.note).toContain('受损的原簿仍缺字');
    expect(ferryKin(p.state, true).speech).toContain('入库的凭据和副联已经对过');
  }
  p.act({kind:'ferryOutcome',outcome:'open'});
  expect(p.state.foundationJourney.last).toContain(outcome==='break' ? '原簿损在哪里' : '上回先送走的渡客');
  expect(ferryAfterPassage(p.state)?.note).toContain('遮去了病人');
  const speech = ferryKin(migrateSave(JSON.parse(JSON.stringify(p.state))), true).speech;
  expect(speech).toContain('姓名和住处都遮严了');
  expect(speech).toContain(outcome === 'break' ? '两堂也另记了一笔' : '药队已经在对岸接下了');
});
