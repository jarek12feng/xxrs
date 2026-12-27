import { expect, it } from "vitest";
import { applyCombatArt, combatArtError, knownCombatArts, type ArtContext } from "../src/combat/arts";
import { manualCast } from "../src/combat/manual-arts";
import { openingProblem, reservedHerbs } from "../src/combat/auto-plan";
import { duelCast, duelExchange, planDuel, startDuelPools } from "../src/combat/duel";
import { ordinary } from "../src/combat/ordinary";
import { rivalStyles } from "../src/combat/rivals";
import { createGame } from "../src/core";
import { spar, sparTurn } from "../src/combat/spar";

const rows = [
  ["guard", "foldWard", "strike", "guard", "护身诀", "shell", "body", "罗砺", "ss"],
  ["lantern", "nightSight", "guard", "discern", "照夜篇", "lantern", "spirit", "沈渡虚", "gg"],
  ["herb", "pulseNeedle", "discern", "strike", "辨草录", "pollen", "renew", "江问荷", "dd"],
] as const;
it.each(rows)("%s 辅修以已提交的前式接招，借招和主修均不能代替", (support, id, previous, tell, name, effect) => {
  const ctx: ArtContext = {
    main: "blade",
    mainActive: true,
    tools: [],
    support,
    previous,
    tell,
    opponent: "human",
    herbs: 1,
    dueling: { playerMana: 2, mana: 4, focus: 0, uses: 1 },
  };
  expect(knownCombatArts(ctx)).toContain(id);
  expect(knownCombatArts({ ...ctx, dueling: undefined })).not.toContain(id);
  expect(knownCombatArts({ ...ctx, support: null, borrowed: "swordRush" })).not.toContain(id);
  expect(combatArtError(ctx, id)).toBe("");
  expect(combatArtError({ ...ctx, previous: "none" }, id)).toBeTruthy();
  expect(combatArtError({ ...ctx, dueling: { ...ctx.dueling!, playerMana: 1 } }, id)).toContain("灵力");
  expect(openingProblem([previous, id], "")).toBe("");
  expect(openingProblem([tell, id], "")).toBeTruthy();
  expect(manualCast(ctx.main, tell, id)).toMatchObject({ technique: name, effect });
  const hit = applyCombatArt(ctx, id, 20, 20);
  const missed = applyCombatArt({ ...ctx, tell: previous }, id, 20, 20);
  if (support === "guard") {
    expect(hit.incoming).toBeLessThan(missed.incoming);
    expect(hit.damage).toBeLessThan(20);
  } else if (support === "lantern") {
    expect(hit.damage).toBeGreaterThan(20);
    expect(missed.incoming).toBeGreaterThan(20);
  } else {
    expect(hit.healing).toBeGreaterThan(0);
    expect(missed).toMatchObject({ healing: 0, herbs: 1 });
    expect(combatArtError({ ...ctx, herbs: 0 }, id)).toContain("灵草");
    expect(reservedHerbs([id, id])).toBe(2);
  }
});
it.each(rows)(
  "%s 同境修士与剧情对手据出招记录应对，耗灵、可破招",
  (_, id, previous, tell, name, effect, school, npc, history) => {
    for (const style of [ordinary({ realm: 1, school, sect: "澄渊宗", temper: "patient" }), rivalStyles[npc]]) {
      const pools = { ...startDuelPools(style), focus: 1 };
      const view = { turn: 2, remaining: 0.58, preferred: tell, cornered: false, pools, history };
      const plan = planDuel(style, view);
      expect(duelCast(plan)).toMatchObject({ technique: name, effect, name: manualCast(null, tell, id)?.name });
      expect(planDuel(style, { ...view, pools: { ...pools, mana: 1 } }).skill.name).not.toBe(plan.skill.name);
      expect(planDuel(style, { ...view, pools: { ...pools, focus: 0 } }).skill.name).not.toBe(plan.skill.name);
      const hit = (answered: boolean) =>
        duelExchange(
          plan,
          { turn: 2, hp: 90, enemy: 90 },
          { move: answered ? plan.skill.response : previous, answered, intercept: false },
          ({ power, armor }) => ({ damage: 20 - armor, incoming: 20 + power, herbs: 0, healing: 0, note: "" }),
        )!;
      const cut = hit(true),
        full = hit(false);
      expect(cut.dueling).toMatchObject({ focus: 0, mana: pools.mana - 2 });
      expect(cut.impact).toBe("break");
      if (id === "nightSight") expect(full.incoming).toBeGreaterThan(cut.incoming);
      else expect(full.damage).toBeLessThan(cut.damage);
    }
  },
);
it("切磋用草和灵力各结一次，不动正式行囊", () => {
  const game = createGame("沈砚", "sword", 42, "insightful", "male");
  game.herbs = 1;
  game.journey.support = "herb";
  game.qi = 300;
  game.foundation = 24;
  const enemy = ordinary({ realm: 0, stage: 2, school: "body", sect: "散修", temper: "patient" });
  const p = spar(game, enemy);
  expect(sparTurn(game, p, "strike", "pulseNeedle")).toBeNull();
  const first = sparTurn(game, p, "discern")!.practice;
  const second = sparTurn(game, first, "strike", "pulseNeedle")!.practice;
  expect(second.herbs).toBe(0);
  expect(second.battle.rival.pools.playerMana).toBe(4);
  expect(game.herbs).toBe(1);
});
