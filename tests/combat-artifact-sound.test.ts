import { readFileSync } from "node:fs";
import { beforeAll, expect, it } from "vitest";
import { actionSound } from "../src/action-sound";
import { combatArts } from "../src/combat/arts";
import { dispatch, migrateSave, type State } from "../src/core";

let battle: State;
beforeAll(() => {
  const save = readFileSync("docs/outer-sea-continuation-20261113/normal-save-month1298.json", "utf8");
  battle = migrateSave(JSON.parse(save));
  battle.outerSea.cultivation = 60;
  battle.stones = 5000;
  for (const kind of ["prepare", "enter", "fight"] as const)
    battle = dispatch(battle, { type: "outerSea", action: { kind }, id: kind });
  expect(battle.outerSea.duel?.depth).toBe(2);
});

it.each([
  ["sealAnchor", 0, "seal-press"],
  ["tideCut", 1, "tide-blade"],
  ["pearlReflect", 2, "pearl-reflect"],
  ["pearlReflect", 0, "pearl-ward"],
  ["bellWard", 0, "bell-ward"],
  ["mirrorRay", 0, "mirror-ray"],
  ["windSnare", 0, "wind-cord"],
  ["vialStream", 0, "vial-stream"],
] as const)("%s in sea turn %i plays %s", (art, turn, cue) => {
  const before = structuredClone(battle);
  // Each checkpoint equips only the tested tool.
  before.treasures.artifacts = [];
  before.treasures.equipped = [];
  before.journey.equipped = null;
  if (art === "sealAnchor") before.treasures.artifacts = ["tideSeal"];
  if (art === "tideCut") {
    before.itemGrowth.golden.blade = "attuned";
    before.treasures.artifacts = ["tideBlade"];
  }
  if (art === "pearlReflect") {
    before.conclave.depth = 1;
    before.conclave.attuned = true;
    before.treasures.artifacts = ["spiritPearl"];
  }
  if (art === "bellWard" || art === "mirrorRay" || art === "windSnare") {
    const item = ({ bellWard: "bell", mirrorRay: "mirror", windSnare: "cord" } as const)[art];
    before.treasures.owned[item] = 1;
    before.treasures.equipped = [item];
  }
  if (art === "vialStream") {
    before.journey.relics.vial = 1;
    before.journey.equipped = "vial";
    before.herbs = 5;
  }
  const duel = before.outerSea.duel!;
  duel.turn = turn;
  duel.effect = turn === 0 ? "" : "guard";
  const intent = { type: "outerSea", action: { kind: "move", move: combatArts[art].move, art } } as const;
  const after = dispatch(before, { ...intent, id: "cast" });
  expect(after.outerSea.duel?.turn).toBe(turn + 1);
  expect(actionSound(before, after, intent)).toBe(cue);
});

it.each([["win", "victory"], ["timeout", "failure"], ["death", "death"]] as const)(
  "a seal cast ending the battle by %s plays %s", (ending, cue) => {
    const before = structuredClone(battle);
    const duel = before.outerSea.duel!;
    if (ending === "win") duel.enemy = 1;
    if (ending === "timeout") duel.turn = 15;
    if (ending === "death") duel.hp = 1;
    const intent = { type: "outerSea", action: { kind: "move", move: "guard", art: "sealAnchor" } } as const;
    const after = dispatch(before, { ...intent, id: "final-seal" });
    expect(after.outerSea.duel).toBeNull();
    expect(actionSound(before, after, intent)).toBe(cue);
  },
);
