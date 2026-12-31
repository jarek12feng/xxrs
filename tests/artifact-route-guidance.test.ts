import { expect, it } from "vitest";
import { artifactGrowthCheckpoint } from "../tools/artifact-growth-checkpoint";

import { equipmentMilestone } from "../src/growth-continuity/milestones";

it("试罡后的去向尊重已完成的离照取药", () => {
  const before = artifactGrowthCheckpoint();
  const after = structuredClone(before);
  after.itemGrowth.golden.proven = true;
  expect(equipmentMilestone(before, after)?.next).toContain("离照药池仍有");
  after.lizhao.cleared = true;
  expect(equipmentMilestone(before, after)?.next).toContain("无须重走药池");
  expect(equipmentMilestone(before, after)?.next).toContain("筹备凝婴");
});
