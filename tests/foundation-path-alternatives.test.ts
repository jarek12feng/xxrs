import { expect, it } from "vitest";
import { applyTechnique, grantTechnique } from "../src/techniques";
import { journeyCheckpoint } from "../tools/foundation-journey-checkpoint";
import { battleError, foundationGoal } from "../src/foundation-journey/progression";
import { foundationBlock } from "../src/foundation-journey/growth-state";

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

it("the application trial only requires a temporary main-technique swap", () => {
  const s = trialState();
  expect(s.journey.main).toBe("blade");
  expect(applyTechnique(s, { kind: "equip", id: "spring" })?.error).toBe("");
  expect(s.journey.main).toBe("spring");
  expect(battleError(s, "application")).toBe("");

  s.foundationJourney.won.push("application");
  expect(applyTechnique(s, { kind: "equip", id: "blade" })?.error).toBe("");
  expect(s.journey.main).toBe("blade");
});

it("goal and block copy tell the player the swap is one battle only", () => {
  const s = trialState();
  expect(battleError(s, "application")).toContain("试运只须装配这一场");
  expect(foundationGoal(s)).toContain("试运只须装配这一场");
  expect(foundationBlock(s)).toContain("过后可换回原主修");
});
