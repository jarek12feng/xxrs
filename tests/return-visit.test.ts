import { expect, it } from "vitest";
import { journeyCheckpoint } from "../tools/foundation-journey-checkpoint";
import { retreatYears } from "../src/timeline/retreat-years";

it("山祠留根与取药的变迁只在跨过相应年月时传来", () => {
  const s = structuredClone(journeyCheckpoint("male", true));
  s.month = 1200;
  s.adventure.rescueChoice = "roots";
  expect(retreatYears(s, 12).join("")).toContain("分自祠根");
  s.adventure.rescueChoice = "supplies";
  expect(retreatYears(s, 12).join("")).toContain("余四株");
  s.month += 12;
  expect(retreatYears(s, 12).join("")).not.toContain("山祠药圃");
});
