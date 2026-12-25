import { expect, it } from "vitest";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { combatArts, combatUnit, startRealmBattle, type CombatArt, type Move } from "../src/combat";
import { combatTraining, gameArtContext, readiness, tacticalPreview } from "../src/combat/game";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { thunderExchange } from "../src/nascent-soul/thunder";
import CharacterSheet from "../src/presentation/CharacterSheet.vue";
import { createCultivator } from "../tools/cultivator-fixture";
import { balanceFixture } from "../tools/thunder-balance-audit";

// Hold starting power fixed to isolate the response from passive attribute damage.
function exchange(s: State, art: CombatArt, tell: Move = combatArts[art].move, attack = 40) {
  const unit = combatUnit(s.realm);
  const context = gameArtContext(s, { previous: "none", opponent: "beast", tell });
  return tacticalPreview(s, {
    battle: startRealmBattle(s, 60 * unit, 300),
    power: { hp: 60 * unit, damage: 20 * unit, armor: 0 },
    move: combatArts[art].move,
    effect: context.previous,
    encounter: { hp: 300, attack, pattern: [tell] },
    art: { id: art, context: { ...context, tools: ["sword", "bell", "mirror"] } },
  })!;
}

it.each([0, 1, 2, 3] as const)("境界 %i 同器同招，只在应对正确时结算资质与历练", realm => {
  const s = createCultivator("对照", "sword", 42, "perceptive");
  s.realm = realm;
  const unit = combatUnit(realm);
  const initial = readiness(s);
  const guard = exchange(s, "bellWard");
  const strong = { ...s, root: 8 };
  const guarded = exchange(strong, "bellWard");
  expect(readiness(strong)).toEqual(initial);
  expect(guarded.damage).toBe(guard.damage);
  expect(guarded.incoming).toBe(guard.incoming - 2 * unit);
  expect(guarded.note).toContain("根骨卸力，承伤 −" + 2 * unit);
  expect(exchange(strong, "bellWard", "guard", 1).note).not.toContain("根骨卸力");

  const sword = exchange(s, "swordRush");
  const trained = { ...s, mastery: 12 };
  const hit = exchange(trained, "swordRush");
  expect(hit.damage).toBe(sword.damage + 3 * unit);
  expect(hit.incoming).toBe(sword.incoming);
  expect(hit.note).toContain("剑意助招，伤害 +" + 3 * unit);
  expect(exchange(trained, "swordRush", "guard")).toEqual(exchange(s, "swordRush", "guard"));

  const mirror = exchange(s, "mirrorRay");
  const scholar = exchange({ ...s, wisdom: 8, study: 4, sense: 8 }, "mirrorRay");
  expect(scholar.damage).toBe(mirror.damage + 4 * unit);
  expect(scholar.incoming).toBe(mirror.incoming - unit);
  expect(scholar.note).toContain("悟性与心得助招，伤害 +" + 4 * unit);
  expect(scholar.note).toContain("神识卸力，承伤 −" + unit);
});

it("神识过十二后按有效神识卸力，受创不改开战上限", () => {
  const s = createCultivator("辨影", "wood");
  s.realm = 2;
  const baseline = exchange({ ...s, sense: 12 }, "mirrorRay");
  for (const [index, sense] of [15, 24, 42, 60].entries()) {
    s.sense = sense;
    const quote = exchange(s, "mirrorRay");
    expect(quote.incoming).toBe(baseline.incoming - (index + 1) * 100);
    expect(quote.damage).toBe(baseline.damage);
    const hurt = { ...s, spirit: { ...s.spirit, trauma: 1 } };
    expect(readiness(hurt)).toEqual(readiness(s));
    expect(exchange(hurt, "mirrorRay").incoming).toBe(quote.incoming + 100);
    expect(combatTraining(hurt).sense.next).toBe(sense);
  }
});

it("正式天劫追风连剑按报价扣减，重载重放一致", () => {
  const s = balanceFixture("blade", "sword", "continuity");
  const battle = s.nascentSoul.thunder.battle!;
  battle.turn = 1;
  battle.effect = "guard";
  battle.cadence = "guard";
  const quote = thunderExchange(s, "strike", true, "swordRush")!;
  expect(quote.note).toContain("剑意助招，伤害 +100");
  const command = { id: "试剑", type: "nascentSoul", action: { kind: "thunderMove", move: "strike", art: "swordRush" } } as const;
  const after = dispatch(s, command);
  expect(validState(after)).toBe(true);
  expect(after.nascentSoul.thunder.battle?.enemy).toBe(battle.enemy - quote.damage);
  expect(after).toEqual(dispatch(migrateSave(JSON.parse(JSON.stringify(s))), command));
});

it("人物面板按境界列出已有主动招式、当前加成与下一档", async () => {
  const s = balanceFixture("blade", "sword", "continuity");
  const html = await renderToString(createSSRApp(CharacterSheet, { game: s, busy: false }));
  expect(html).toContain("追风连剑");
  expect(html).toContain("剑意 4 · 伤害 +100");
  expect(html).toContain("练剑至 8 再增 100");
  expect(html).toContain("有效神识 30 · 最多减伤 300");
  expect(html).toContain("有效神识至 42 再减 100");
  const qi = createCultivator("剑修", "sword");
  qi.sense = 12;
  const limited = await renderToString(createSSRApp(CharacterSheet, { game: qi, busy: false }));
  expect(limited).toContain("听风");
  expect(limited).toContain("有效神识至 15 再减 1");
  expect(limited).toContain("须先提升神识上限");
});
