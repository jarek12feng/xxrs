import { expect, it } from "vitest";
import { journeyCheckpoint } from "../tools/foundation-journey-checkpoint";
import { returnVisit } from "../src/timeline/return-visit";
import { retreatYears } from "../src/timeline/retreat-years";
import { companionYears } from "../src/friend-journey/years";

it("出关重逢须同处家中，称呼依结契，路上、失联与短修不相见", () => {
  const s = structuredClone(journeyCheckpoint("male", true));
  expect(returnVisit(s, 12)).toBeUndefined();
  s.foundationJourney.location = "home";
  expect(returnVisit(s, 11)).toBeUndefined();
  expect(returnVisit(s, 12)?.opening).toContain("道友");
  expect(returnVisit(s, 12)?.refill.speech).toContain("白鹅");
  s.foundationJourney.bond = "covenant";
  const before = structuredClone(s);
  const visit = returnVisit(s, 120)!;
  expect(visit.opening).toContain("夫君");
  expect(visit.refill.speech).toContain("夫君");
  expect(visit.choices[0]!.label).toContain("婉宁");
  expect(s).toEqual(before);
  s.foundationJourney.whereabouts = "away";
  expect(returnVisit(s, 120)).toBeUndefined();
  s.foundationJourney.whereabouts = "home";
  s.nascentJourney.ending.legacy.pilot = "sailed";
  expect(returnVisit(s, 120)).toBeUndefined();
  s.nascentJourney.ending.legacy.pilot = "none";
  const years = companionYears(s);
  s.month += years.lifespan - years.age;
  expect(returnVisit(s, 120)).toBeUndefined();
  expect(retreatYears(s, 120).join("")).toContain("再无确讯");
  s.month += 120;
  expect(retreatYears(s, 120).join("")).not.toContain("再无确讯");
});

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
