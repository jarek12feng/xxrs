import { expect, it } from "vitest";
import { artifactGrowthCheckpoint } from "../tools/artifact-growth-checkpoint";
import { artifactQuote } from "../src/artifact-growth/rules";
import { artifactProgress } from "../src/artifact-growth/progress";
import { lizhaoGoal } from "../src/lizhao/rules";
import { equipmentMilestone } from "../src/growth-continuity/milestones";
import { dispatch, validState } from "../src/core";

it("已通石道的取剑者区分尚未抵港与尚未破阵，并预告温养投入", () => {
  let s = artifactGrowthCheckpoint();
  const claim = { kind: "claim", preparation: "herbs" } as const;
  expect(artifactQuote(s, claim).error).toBe("");
  expect(lizhaoGoal(s)).toContain("药囊与静养处");
  expect(artifactProgress(s).text).toContain("有效神识24");
  s = dispatch(s, { id: "blade-guide-leave", type: "lizhao", action: { kind: "leave" } });
  expect(artifactQuote(s, claim).error).toContain("循海路前往离照港");
  expect(lizhaoGoal(s)).toContain("取剑走侧路，无须再闯药池");
  s = dispatch(s, { id: "blade-guide-return", type: "lizhao", action: { kind: "visit" } });
  expect(s.lizhao.last).toContain("药池那一路不用重走");
  expect(validState(s)).toBe(true);
  const unopened = structuredClone(s);
  unopened.lizhao.outerCleared = false;
  expect(artifactQuote(unopened, claim).error).toContain("先走通离照分潮石道");
  s.lizhao.recovery = true;
  s.lizhao.harborReturn = "poison";
  expect(lizhaoGoal(s)).toContain("治疗残毒");
});

it("试罡后的去向尊重已完成的离照取药", () => {
  const before = artifactGrowthCheckpoint();
  const after = structuredClone(before);
  after.itemGrowth.golden.proven = true;
  expect(equipmentMilestone(before, after)?.next).toContain("离照药池仍有");
  after.lizhao.cleared = true;
  expect(equipmentMilestone(before, after)?.next).toContain("无须重走药池");
  expect(equipmentMilestone(before, after)?.next).toContain("筹备凝婴");
});
