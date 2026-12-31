import { dispatch, type Path, type Gender, type Aptitude, type State } from "../src/core";
import { createCultivator } from "./cultivator-fixture";

// A fixture boundary only. The shared foundation rules require a surveyed mountain pass.
export function foundationStart(initial: State) {
  if (initial.realm !== 1 || initial.adventure.road.surveyed) return initial;
  const s = structuredClone(initial);
  const solution = s.path === "wood" ? "medicine" : "sword";
  Object.assign(s.adventure.road, {
    stage: "lookout", thanked: true, met: true, commission: true, map: true,
    obstacle: "gale", prepared: solution, solution, passed: true, surveyed: true,
  });
  if (s.social.gender === "male" && s.foundationJourney.heroine.meeting === "none")
    return dispatch(s, { id: "fixture-meet", type: "foundationJourney", action: { kind: "meetHeroine", method: "insight" } });
  return s;
}

// Controlled foundation fixture for independent rules, never a playthrough.
export function mistCheckpoint(
  seed = 42,
  path: Path = "wood",
  gender: Gender = "male",
  _stopAtPass = false,
  rescueChoice: "roots" | "supplies" = "supplies",
  aptitude: Aptitude = "insightful",
) {
  const s = createCultivator("青玄行者", path, seed, aptitude, gender);
  Object.assign(s, {
    realm: 1, month: 48, age: 240, limit: 2400,
    sense: 12, foundation: 24, mastery: 10, study: 4, stones: 850, herbs: 12,
  });
  Object.assign(s.story, { stage: "resolved", choice: "gift", luchi: "foundation" });
  s.memories.letter = s.memories.visit = true;
  s.journey.settled = true;
  s.journey.main = path === "wood" ? "spring" : "blade";
  s.journey.known = [s.journey.main];
  s.journey.learning.book = true;
  s.journey.equipped = path === "wood" ? "vial" : "sword";
  s.journey.relics[s.journey.equipped] = 1;
  // The rescued worker and the completed trial are enough to seek admission.
  s.qiJourney.narrative.initiation.practice = "passed";
  Object.assign(s.adventure, { step: "done", clue: true, method: "medicine", ready: true, attempts: 1, rescueChoice });
  const start = foundationStart(s);
  if (gender === "male") return start;
  const meeting = dispatch(start, { type: "visit", id: "fixture-visit" });
  if (!meeting.social.scene) throw new Error("Companion meeting missing");
  return dispatch(meeting, { type: "choose", instanceId: meeting.social.scene.id, option: "listen", id: "fixture-listen" });
}
export const replayMistCheckpoint = mistCheckpoint;
