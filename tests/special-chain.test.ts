import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type Intent, type State } from "../src/core";
import { chainArts } from "../src/combat/chain";

import { arenaArts, arenaRound, artStance, turnPreview } from "../src/social";

import { createCultivator } from "../tools/cultivator-fixture";

const path = ["drawEdge", "bankEdge", "releaseEdge"] as const;
function step(s: State, intent: Intent) {
  const command = { ...intent, id: "chain-" + s.seen.at(-1) };
  const next = dispatch(s, command);
  expect(next).not.toBe(s);
  expect(validState(next)).toBe(true);
  expect(next).toEqual(dispatch(migrateSave(JSON.parse(JSON.stringify(s))), command));
  return next;
}

it("擂台开合不依赖已学功法，每合随机只抽一次，换招后仍按本场气势判背水", () => {
  let s = createCultivator("试招", "wood", 42);
  const hp = 24 + s.root + Math.floor(s.foundation / 2);
  s.social.arena.duel = { opponent: 0, turn: 0, hp, maxHp: hp, enemyHp: 23, log: [] };
  for (const art of path) {
    const stance = artStance(chainArts[art].move);
    expect(arenaArts(s).some(a => a.id === art && !a.error)).toBe(true);
    const preview = turnPreview(s, stance, art)!;
    const exact = arenaRound(s, stance, art)!;
    expect(exact.seed).toBe(arenaRound(s, stance)!.seed);
    expect(exact.enemyLoss).toBeGreaterThanOrEqual(preview.forecast.enemyLoss[0]);
    expect(exact.enemyLoss).toBeLessThanOrEqual(preview.forecast.enemyLoss[1]);
    s = step(s, { type: "arenaTurn", stance, art });
    expect(s.seed).toBe(exact.seed);
    expect(s.social.arena.duel?.hp).toBe(exact.battle.hp);
  }
  const d = s.social.arena.duel!;
  d.hp = Math.floor(.3 * d.maxHp);
  expect(turnPreview(s, "break", "backlash")).toBeTruthy();
  d.hp++;
  expect(turnPreview(s, "break", "backlash")).toBeNull();
  expect(turnPreview(s, "endure", "shedForce")).toBeTruthy();
});
