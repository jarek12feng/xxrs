import { expect, it } from "vitest";
import foundationSave from "../docs/playtest-20261113/normal-save-month199.json";
import { migrateSave } from "../src/core";
import {
  preparationEnemy,
  preparationTrialStep,
  qiTrialObjective,
  qiTrialTarget,
  settlePreparation,
} from "../src/qi-journey/preparation";

const valley = (gate: 0 | 1) => {
  const s = migrateSave(structuredClone(foundationSave));
  s.qiJourney.gates = gate;
  s.qiJourney.trial = "medicine";
  s.qiJourney.trialProgress = 0;
  return s;
};

it("the first and second valley trials no longer face the same guardian", () => {
  const first = preparationEnemy(valley(0));
  const second = preparationEnemy(valley(1));
  expect(first.name).toBe("逐香灵貂");
  expect(second.name).toBe("护泉青鳞蟒");
  expect(second.identity).not.toBe(first.identity);
  expect(second.trait).not.toBe(first.trait);
  expect(second.tells).not.toEqual(first.tells);
  expect(second.pattern).not.toEqual(first.pattern);
  // Both remain the same difficulty step: the second is not a copy of the first.
  expect(second.hp).toBeGreaterThan(first.hp);
});

it("the second valley objective is framed around the spring, not the herb basket", () => {
  const first = valley(0), second = valley(1);
  expect(qiTrialObjective(first)).toBe("药篓护持");
  expect(qiTrialObjective(second)).toBe("辨明泉眼");
  expect(qiTrialTarget(first)).toBe(3);
  expect(qiTrialTarget(second)).toBe(3);
  expect(preparationTrialStep(first, "medicine")).toBe("护药实战");
  expect(preparationTrialStep(second, "medicine")).toBe("辨泉实战");
  // Unchanged routes keep their original labels.
  expect(qiTrialObjective({ ...second, qiJourney: { ...second.qiJourney, trial: "sect" } })).toBe("药车通过");
  expect(qiTrialObjective({ ...second, qiJourney: { ...second.qiJourney, trial: "wander" } })).toBe("拆解枢点");
});

it("the second preparation narration names the new guardian before the trial", () => {
  const s = valley(1);
  s.adventure.step = "done";
  s.qi = 240;
  s.qiJourney.people.scout = true;
  s.qiJourney.preparations[1]!.medicine = 0;
  s.herbs = 5;
  expect(settlePreparation(s, "prep:medicine:prepare")).toBe(true);
  expect(s.qiJourney.preparations[1]!.medicine).toBe(1);
  expect(s.qiJourney.last).toContain("青蟒");
  expect(s.qiJourney.last).not.toContain("护药归来");
});
