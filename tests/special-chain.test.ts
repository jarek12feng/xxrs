import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type Intent, type State } from "../src/core";
import { chainArts, isChainArt } from "../src/combat/chain";
import { gameArts } from "../src/combat/game";
import { arenaArts, arenaRound, artStance, turnPreview } from "../src/social";
import { trialCombatPower } from "../src/nascent-journey/ending-combat";
import { youngSwordRound } from "../src/nascent-journey/old-acquaintances";
import { starArtContext, starExchange } from "../src/nascent-journey/star-recovery";
import { warArtContext, warRound, moves } from "../src/nascent-journey/war/bout";
import { nascentInteractions } from "../src/nascent-soul/view";
import { startThunder, thunderArtContext } from "../src/nascent-soul/thunder";
import { createCultivator } from "../tools/cultivator-fixture";
import lamp from "../docs/nascent-completion-20261120/normal-lamp-complete.json";
import snow from "../docs/nascent-people-20261120/sparring.json";
import thunder from "../docs/promotion-save-play-20261116/thunder-start.json";
import forge from "../docs/wenlan-cloud-forge-20261120/before-forge.json";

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

it.each(["practice", "tribulation"] as const)("雷台 %s 按本波实际气势接招且致命时仍有警告", kind => {
  let s = migrateSave(thunder);
  if (kind === "practice") startThunder(s, kind);
  for (const art of path) {
    const move = chainArts[art].move;
    const row = nascentInteractions(s).find(a => a.action.kind === "thunderMove" && a.action.art === art)!;
    expect(row.error).toBe("");
    s = step(s, { type: "nascentSoul", action: { kind: "thunderMove", move, art } });
    expect(s.nascentSoul.thunder.last).toMatchObject({ move, art, damage: row.forecast!.damage, incoming: row.forecast!.incoming });
  }
  if (kind !== "tribulation") return;
  const b = s.nascentSoul.thunder.battle!;
  b.hp = 1;
  const row = nascentInteractions(s).find(a => a.action.kind === "thunderMove" && a.action.art === "backlash")!;
  expect(row.warning).toContain("陨落");
  b.ruleset = 2;
  expect(thunderArtContext(s)).toBeNull();
});

it("雷劫换重重置回合，保留上一重最后一式", () => {
  const s = migrateSave(thunder);
  s.nascentSoul.thunder.battle!.enemy = 1;
  const next = step(s, { type: "nascentSoul", action: { kind: "thunderMove", move: "guard" } });
  expect(next.nascentSoul.thunder.battle).toMatchObject({ wave: 1, turn: 0, effect: "guard" });
  const ids = gameArts(thunderArtContext(next)).map(a => a.id);
  expect(ids).toContain("releaseEdge");
  expect(ids).not.toContain("drawEdge");
  const hit = step(next, { type: "nascentSoul", action: { kind: "thunderMove", move: "strike", art: "releaseEdge" } });
  expect(hit.nascentSoul.thunder.battle).toMatchObject({ wave: 1, turn: 1, effect: "strike" });
});

it("星桥切磋可收锋再抢攻，归索解谜不能伪造招式", () => {
  const start = migrateSave(forge);
  const puzzle = step(start, { type: "nascentJourney", action: { kind: "enterStar" } });
  const action = { kind: "starTurn", move: "discern", art: "drawEdge" } as const;
  expect(dispatch(puzzle, { type: "nascentJourney", action, id: "puzzle" })).toBe(puzzle);
  let s = step(start, { type: "nascentJourney", action: { kind: "sparStar" } });
  for (const art of ["drawEdge", "offerBlood", "shedForce"] as const) {
    const f = s.nascentJourney.starRecovery!.fight!;
    expect(gameArts(starArtContext(s, f)).some(a => a.id === art && !a.error)).toBe(true);
    const move = chainArts[art].move;
    const p = starExchange(s, f, { move, art });
    s = step(s, { type: "nascentJourney", action: { kind: "starTurn", move, art } });
    expect(s.nascentJourney.starRecovery?.fight).toMatchObject({ previous: move, hp: p.afterHit + p.guardHeal, spirit: p.spell.pool });
    expect(s.herbs).toBe(start.herbs);
  }
});

it("雪廊问剑中途存读可接势，不能跳过藏锋直接释放", () => {
  let s = migrateSave(snow);
  for (const kind of ["endYoungBout", "inviteYoungSword"] as const)
    s = step(s, { type: "nascentJourney", action: { kind } });
  expect(youngSwordRound(s, "strike", "releaseEdge")).toBeNull();
  const kinds = { discern: "answerYoungDiscern", guard: "answerYoungGuard", strike: "answerYoungStrike" } as const;
  for (const art of path) {
    const move = chainArts[art].move;
    const round = youngSwordRound(s, move, art)!;
    s = step(s, { type: "nascentJourney", action: { kind: kinds[move], art } });
    expect(s.nascentJourney.note).toContain(chainArts[art].name);
    if (round.outcome === "ongoing") expect(s.nascentJourney.people?.duel).toEqual(round.battle);
  }
});

it("五地破阵不绕过本合压力和上一式，叩门的三合试算不自动代选手动接招", () => {
  let s = migrateSave(lamp);
  const base = trialCombatPower(s);
  expect(base.sequence.some(a => a.art && isChainArt(a.art))).toBe(false);
  expect(trialCombatPower(s, base.sequence)).toEqual(base);
  for (const kind of ["returnHome", "visitFerry", "hearCouncil", "league", "flyFurnace", "raidSite"] as const)
    s = step(s, { type: "nascentJourney", action: { kind } });
  expect(warRound(s, "guard", undefined, "drawEdge")).toBeNull();
  for (const art of path) {
    const move = chainArts[art].move;
    expect(gameArts(warArtContext(s)).some(a => a.id === art && !a.error)).toBe(true);
    const round = warRound(s, move, undefined, art)!;
    const before = s;
    s = step(s, { type: "nascentJourney", action: { kind: moves[move], art } });
    expect(s.nascentJourney.war?.fight).toMatchObject({ previous: move, battle: round.battle });
    expect([s.month, s.seed, s.herbs]).toEqual([before.month, before.seed, before.herbs]);
  }
});
