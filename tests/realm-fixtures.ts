import { createCultivator } from "../tools/cultivator-fixture";
import { startThunder } from "../src/nascent-soul/thunder";

// Independent rule fixtures. No historical save, replay or storage migration.
export function fighter(realm: 1 | 2 | 3, main: "blade" | "spring" = "blade") {
  const s = createCultivator("闻溪", "wood", 42, "sturdy", "male");
  const blade = main === "blade";
  s.realm = realm;
  s.month = realm === 1 ? 199 : realm === 2 ? 1626 : 3853;
  s.age = s.month + 192;
  s.limit = [1200, 2400, 6000, 12000][realm];
  s.story.stage = "resolved";
  s.story.choice = "self";
  s.story.luchi = "companion";
  s.story.trust = 3;
  s.ward = blade;
  s.adventure.step = "done";
  s.adventure.clue = true;
  s.adventure.method = "ward";
  s.adventure.ready = true;
  s.adventure.rescueChoice = "supplies";
  s.adventure.attempts = 1;
  s.qi = 0;
  s.study = 4;
  s.sense = 8;
  s.foundation = blade ? 14 : 24;
  s.mastery = blade ? 4 : 0;
  s.root = blade ? 8 : 4;
  s.wisdom = 4;
  s.herbs = 3;
  s.journey.main = main;
  s.journey.support = "guard";
  s.journey.known = [main, "guard"];
  s.journey.relics.vial = 1;
  s.journey.equipped = "vial";
  s.journey.settled = true;
  s.growth.training[main] = 1;
  return s;
}

export function foundationMaster() {
  const s = fighter(1);
  s.month = 1240;
  s.age = s.month + 192;
  s.sense = 15;
  s.stones = 59;
  s.spirit.manual = "learned";
  s.growth.training.blade = 2;
  Object.assign(s.adventure.road, { stage: "lookout", thanked: true, met: true, commission: true,
    map: true, obstacle: "mist", solution: "sword", prepared: "sword", passed: true, surveyed: true });
  Object.assign(s.social, { met: true, metMonth: 200, affection: 34, answers: { meet: "bridge" } });
  const f = s.foundationJourney;
  Object.assign(f.heroine, { meeting: "strength", purpose: "longevity", route: "snow", map: "public", expedition: true });
  f.contact = "letters";
  f.departedAt = 595;
  f.whereabouts = "rescued";
  f.reunion = true;
  f.cultivation = 600;
  f.ferry = 4;
  f.ferryOutcome = "escort";
  f.inheritance = "blade";
  f.growth.refined = true;
  f.growth.steady = "mentor";
  Object.assign(f.growth.routes.snow, { prepared: true, choice: "careful", processed: true });
  f.won = ["well", "application", "exit", "deer", "frontier", "rescue", "culmination"];
  f.rescue = 4;
  f.heroine.supplied = true;
  f.target = "companion";
  f.epilogue = true;
  f.condensation = true;
  return s;
}

export function goldenFighter(main: "blade" | "spring" = "blade") {
  const s = foundationMaster();
  s.realm = 2;
  s.month = 2976;
  s.age = s.month + 192;
  s.limit = 6000;
  s.herbs = 4;
  s.sense = 24;
  s.stones = 37;
  if (main === "spring") {
    s.root = 4;
    s.aptitude = "insightful";
    s.ward = false;
    s.growth.training.guard = 1;
    s.wisdom = 8;
    s.foundation = 24;
    s.mastery = 0;
    s.journey.main = "spring";
    s.journey.known = ["spring", "guard"];
    s.growth.training.blade = 0;
    s.growth.training.spring = 2;
    s.foundationJourney.inheritance = "spring";
  }
  Object.assign(s.goldenStory, { direction: "independent", observations: ["gauge", "flow"], duty: "survey", tideComplete: true });
  Object.assign(s.secretPact, { trial: "complete", stage: "resolved", preparation: "anchor", outcome: "yield", promisedMonth: 595 });
  Object.assign(s.goldenCore, { site: "rented", attempts: 1, lastChance: 100, lastRoll: 98,
    formedAt: 1281, farShore: true, gathered: 1 });
  Object.assign(s.outerSea, { location: "ferry", met: true, pact: "share", cleared: 2,
    reward: "seal", seal: true, manual: true, attuned: true, method: "continue",
    cultivation: 900, notice: 1298, reminded: true });
  Object.assign(s.conclave, { stage: 3, introduced: true, wins: 2, route: "shelter",
    depth: 2, attuned: true, method: "inherit" });
  Object.assign(s.lizhao, { route: "cooperate", preparation: "ward", outerCleared: true,
    cleared: true, recipeVerified: true, reagent: 1, allocation: "share",
    assay: { phase: "stable", mistakes: 0, tide: 1, separation: 2, strain: 1 } });
  const n = s.nascentSoul;
  Object.assign(n, { trialWon: true, marrowClaimed: true, auxiliaryUsed: 1, reviewed: true,
    brews: 1, land: "independent", protection: "array", strategy: "balanced", pills: 1 });
  Object.assign(n.thunder, { discovered: true, method: "continuity", practiced: true });
  Object.assign(s.itemGrowth.golden, { heard: true, blade: "attuned", proven: true, seal: true, pearl: true });
  s.treasures.artifacts = ["tideBlade"];
  return s;
}

export function nascentFighter() {
  const s = goldenFighter();
  s.realm = 3;
  s.month = 3853;
  s.age = s.month + 192;
  s.limit = 12000;
  s.herbs = 0;
  s.stones = 10449;
  s.sense = 15;
  s.outerSea.cultivation = 1200;
  s.treasures.artifacts = ["spiritPearl"];
  const n = s.nascentSoul;
  n.pills = 0;
  n.thunder.cleared = true;
  n.emerged = true;
  n.celebration = "formal";
  n.office = "declined";
  n.ability = "done";
  n.crossing.position = "shore";
  const j = s.nascentJourney;
  Object.assign(j.boat, { landed: true, inscription: true, blade: true, letter: true, tree: true });
  Object.assign(j.furnace, { fixed: true, reading: true, seam: "mountain", turned: true,
    outcome: "shared", recalled: true });
  j.growth.cultivation = 600;
  return s;
}

export function readyForThunder() {
  const s = goldenFighter("spring");
  s.month = 3780;
  s.age = s.month + 192;
  s.stones = 676;
  s.herbs = 27;
  s.sense = 36;
  s.outerSea.cultivation = 1200;
  s.nascentSoul.ceremony = "solitary";
  s.nascentSoul.commitments.home = "letter";
  s.nascentSoul.commitments.companion = "explain";
  s.itemGrowth.golden = fighter(1).itemGrowth.golden;
  s.nascentSoul.thunder.method = "stillness";
  s.treasures.artifacts = ["tideSeal", "spiritPearl"];
  return s;
}

export function fightingThunder() {
  const s = readyForThunder();
  s.nascentSoul.pills = 0;
  startThunder(s, "tribulation", 6);
  return s;
}

export function goldenReadyState() {
  const s = foundationMaster();
  s.month = 1376;
  s.age = s.month + 192;
  s.herbs = 21;
  s.stones = 9267;
  Object.assign(s.goldenCore, { pills: 1, site: "rented", guard: true, gathered: 1 });
  return s;
}

export function cloudGate() {
  const s = goldenFighter("spring");
  const base = fighter(1);
  s.month = 1626;
  s.age = s.month + 192;
  s.goldenCore.formedAt = s.month;
  s.goldenCore.farShore = false;
  s.outerSea = base.outerSea;
  s.conclave = base.conclave;
  s.goldenStory = base.goldenStory;
  s.stones = 5686;
  s.sense = 15;
  s.herbs = 16;
  s.lizhao = base.lizhao;
  s.nascentSoul = base.nascentSoul;
  s.itemGrowth.golden = base.itemGrowth.golden;
  s.treasures.artifacts = [];
  return s;
}

export function ferryFighter() {
  const s = cloudGate();
  s.month = 1298;
  s.age = s.month + 192;
  s.goldenCore.formedAt = 1281;
  s.goldenCore.farShore = true;
  s.journey.main = "blade";
  s.journey.known = ["blade", "guard"];
  s.foundationJourney.inheritance = "blade";
  s.growth.training.blade = 2;
  s.growth.training.spring = 0;
  s.sense = 15;
  s.stones = 27;
  s.herbs = 8;
  s.journey.equipped = null;
  s.treasures.artifacts = ["tideSeal"];
  Object.assign(s.outerSea, { location: "ferry", met: true, pact: "share", cleared: 1,
    reward: "seal", seal: true, attuned: true, cultivation: 30, notice: 1298 });
  return s;
}

export function beforeRites() {
  const s = goldenFighter();
  s.itemGrowth.golden = fighter(1).itemGrowth.golden;
  s.sense = 30;
  s.treasures.artifacts = ["tideSeal", "spiritPearl"];
  s.journey.equipped = null;
  return s;
}

export function newlyEmerged() {
  const s = nascentFighter();
  s.nascentJourney = fighter(1).nascentJourney;
  s.month = 3533;
  s.age = s.month + 192;
  return s;
}

export function readyForLizhao() {
  const s = goldenFighter();
  s.qiJourney.preparations[0]!.wander = 3;
  s.qiJourney.preparations[1]!.medicine = 3;
  s.qiJourney.gates = 2;
  const base = fighter(1);
  s.nascentSoul = base.nascentSoul;
  s.lizhao = base.lizhao;
  s.itemGrowth.golden = base.itemGrowth.golden;
  s.conclave.stage = 2;
  s.outerSea.cultivation = 600;
  s.month = 2302;
  s.age = s.month + 192;
  s.stones = 31;
  s.herbs = 0;
  s.sense = 15;
  s.treasures.artifacts = ["spiritPearl"];
  Object.assign(s.lizhao, { location: "harbor", route: "cooperate", preparation: "ward", outerCleared: true });
  return s;
}

export function companionNews() {
  const s = newlyEmerged();
  s.month = 3563;
  s.age = s.month + 192;
  return s;
}

export function afterMap() {
  const s = foundationMaster();
  s.month = 583;
  s.age = s.month + 192;
  s.estateLife.packing = true;
  s.estateLife.completed.escort = 1;
  s.stones = 17;
  s.herbs = 5;
  const f = s.foundationJourney;
  f.heroine.expedition = false;
  f.heroine.supplied = false;
  f.growth.steady = "none";
  f.cultivation = 216;
  f.won = ["well", "application", "exit", "deer"];
  f.contact = "none";
  f.target = "none";
  f.whereabouts = "home";
  f.reunion = false;
  f.departedAt = null;
  f.rescue = 0;
  f.condensation = false;
  f.epilogue = false;
  return s;
}

export function readyToForge() {
  const s = foundationMaster();
  s.journey.relics.vial = 2;
  s.stones = 2764;
  s.herbs = 20;
  s.workshop.iron = 1;
  Object.assign(s.itemGrowth, { discovered: true, ring: 1, collected: 1, ore: 1 });
  return s;
}
