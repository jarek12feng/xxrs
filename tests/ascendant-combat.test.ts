import { expect, it } from "vitest";
import { dispatch, migrateSave, validState } from "../src/core";
import {
  ascendantTrigger,
  ascendantReaction,
  previewArenaAction,
  resolveArenaAction,
  type Ascendant,
  type Move,
  type ArenaContext,
} from "../src/combat";
import { arenaContext, gameArtContext, readiness, tacticalPreview } from "../src/combat/game";
import { starExchange } from "../src/nascent-journey/star-recovery";
import { trialCombatPower } from "../src/nascent-journey/ending-combat";
import { thunderRound } from "../src/nascent-soul/thunder";
import thunder from "../docs/promotion-save-play-20261116/thunder-start.json";
import late from "../docs/nascent-journey-20261120/normal-month3853.json";
import forge from "../docs/wenlan-cloud-forge-20261120/before-forge.json";

function equipped(active: Ascendant | null) {
  const s = migrateSave(late);
  s.treasures.ascendant = { won: ["jade", "sky"], active };
  return s;
}

it("山河砚与太虚梭各占同一位，入匣不改战力，元婴先整套取整再乘战斗倍率", () => {
  const plain = readiness(migrateSave(late));
  expect(readiness(equipped(null))).toEqual(plain);
  expect(readiness(equipped("jade"))).toMatchObject({ damage: 66000, armor: 42000 });
  expect(readiness(equipped("sky"))).toMatchObject({ damage: 72000, armor: 38000 });
});

it.each([
  ["jade", "strike", "guard"],
  ["jade", "discern", "guard"],
  ["sky", "guard", "strike"],
  ["sky", "discern", "strike"],
] as const)("%s 用 %s 后接 %s 一次响应，空起手或连续同招不能触发", (id, previous, move) => {
  expect(ascendantTrigger(id, previous, move)).toBe(true);
  const s = equipped(id);
  const before = structuredClone(s);
  const hit = (effect: string) =>
    tacticalPreview(s, {
      battle: { hp: 100000, enemy: 350000, combatScale: 1000, enemyScale: 1000, turn: 1 },
      encounter: { hp: 360, attack: 85, pattern: [move] },
      move,
      effect,
    })!;
  const awake = hit(previous);
  expect(hit("none")).toEqual(hit(move));
  expect(awake.damage - hit("none").damage).toBe(id === "jade" ? 16000 : 10000);
  expect(hit(move).incoming - awake.incoming).toBe(id === "jade" ? 12000 : 8000);
  expect(awake.note).toContain(id === "jade" ? "削势 +16000" : "削势 +10000");
  expect(s).toEqual(before);
});

it("山河砚反震只取实存余劲，太虚梭失手不避锋，低气势破招遁去更多反扑", () => {
  expect(ascendantReaction("jade", "strike", "guard", true, 5, 33, 90)).toMatchObject({ damage: 7, blocked: 3 });
  expect(ascendantReaction("jade", "strike", "guard", true, -1, 33, 90)).toMatchObject({ damage: 4, blocked: 0 });
  expect(ascendantReaction("sky", "guard", "strike", false, 26, 12, 90)).toMatchObject({ damage: 10, blocked: 0 });
  expect(ascendantReaction("sky", "guard", "strike", true, 26, 28, 90)).toMatchObject({ damage: 10, blocked: 8 });
  expect(ascendantReaction("sky", "guard", "strike", true, 26, 27, 90)).toMatchObject({ damage: 10, blocked: 17 });
});

it("太虚梭与裂金铃同合，伤害和代价均在灵契后结算，不给重复倍率", () => {
  const s = equipped("sky");
  s.treasures.rare = { found: ["bell"], bonded: "bell", misses: 0 };
  const scene = { previous: "guard", opponent: "beast", tell: "strike" } as const;
  const sample = (active: Ascendant | null) =>
    tacticalPreview(equipped(active), {
      battle: { hp: 100, enemy: 500, turn: 1 },
      move: "strike",
      effect: scene.previous,
      encounter: { hp: 500, attack: 85, pattern: ["strike"] },
      power: readiness(s, 1),
      art: { id: "swordRush", context: gameArtContext(s, scene) },
    })!;
  const actual = sample("sky"),
    plain = sample(null);
  expect(actual.note).toContain("裂金铃");
  expect(actual.note).toContain("太虚梭");
  expect(actual.damage).toBe(plain.damage + 10);
  expect(actual.incoming).toBe(plain.incoming - 8);
});

it("擂台只掷一次，灵宝先镇势再算随机差值", () => {
  const setup: ArenaContext = {
    stance: "endure",
    battle: { turn: 1, hp: 80, enemy: 120, maxHp: 100 },
    opponent: { attack: 44, pattern: ["endure"] },
    profile: {
      main: null,
      support: null,
      attackBase: 10,
      armorBase: 5,
      herbs: 0,
      equipment: { damage: 0, incoming: 0, note: "" },
      pressure: { damageFactor: 1, incomingExtra: 0, gap: 0, description: "" },
      ascendant: "jade",
      previous: "strike",
    },
  };
  const quote = previewArenaAction(setup);
  const a = resolveArenaAction(setup, 129);
  const b = resolveArenaAction({ ...setup, profile: { ...setup.profile, previous: "guard" } }, 129);
  expect(a.seed).toBe(b.seed);
  expect(a.playerLoss).toBe(b.playerLoss - 12);
  expect(a.enemyLoss).toBe(b.enemyLoss + 16);
  expect(a.playerLoss).toBeGreaterThanOrEqual(quote.forecast.playerLoss[0]);
  expect(a.playerLoss).toBeLessThanOrEqual(quote.forecast.playerLoss[1]);
});

it("星桥切磋接住守势，读档和正式命令与报价一致，回收谜题不额外反震", () => {
  const base = migrateSave(forge);
  base.treasures.ascendant = { won: ["jade"], active: "jade" };
  const spar = dispatch(base, { type: "nascentJourney", action: { kind: "sparStar" }, id: "spar" });
  const step = (move: Move) =>
    ({ type: "nascentJourney", action: { kind: "starTurn", move }, id: "step-" + move }) as const;
  const prepared = migrateSave(JSON.parse(JSON.stringify(dispatch(spar, step("discern")))));
  const f = prepared.nascentJourney.starRecovery!.fight!;
  const hit = starExchange(prepared, f, { move: "guard" });
  const after = dispatch(prepared, step("guard"));
  expect(validState(after)).toBe(true);
  expect(after.nascentJourney.note).toContain("山河砚");
  expect(after.nascentJourney.starRecovery!.fight?.hp).toBe(hit.afterHit + hit.guardHeal);
  expect(starExchange(prepared, { ...f, mode: "recovery" }, { move: "guard" }).note).toBeUndefined();
});

it("终局三招能复现太虚梭换招收益", () => {
  const s = equipped("sky");
  const sequence = (["guard", "strike", "discern"] as Move[]).map((move) => ({ move, art: null }));
  const result = trialCombatPower(s, sequence);
  const plain = trialCombatPower(equipped(null), sequence);
  const extra = readiness(s, 1).damage - readiness(equipped(null), 1).damage;
  expect(result.damage - plain.damage).toBe(extra * 3 + 10);
  expect(result.net).toBeLessThan(plain.net);
});

it("竞技场按本地单位计入出战增量，不继承元婴场的千倍量级", () => {
  function profile(id: Ascendant | null) {
    const s = equipped(id);
    s.social.arena.duel = { previous: "strike", opponent: 0, turn: 1, hp: 60, maxHp: 65, enemyHp: 80, log: [] };
    return arenaContext(s, "endure", { pattern: ["endure"], realm: 3, stage: 1, attack: 40 })!.profile;
  }
  const base = profile(null);
  expect(profile("jade")).toMatchObject({
    ascendant: "jade",
    previous: "strike",
    attackBase: base.attackBase + 2,
    armorBase: base.armorBase + 5,
  });
  expect(profile("sky")).toMatchObject({
    ascendant: "sky",
    previous: "strike",
    attackBase: base.attackBase + 7,
    armorBase: base.armorBase + 2,
  });
});

it("雷劫先取势再守，灵宝按金丹量级只发动一次，实扣气势与预览一致", () => {
  const s = migrateSave(thunder);
  s.treasures.ascendant = { won: ["jade"], active: "jade" };
  const first = dispatch(s, {
    type: "nascentSoul",
    action: { kind: "thunderMove", move: "discern" },
    id: "thunder-first",
  });
  expect(first).not.toBe(s);
  const next = migrateSave(JSON.parse(JSON.stringify(first)));
  const quote = thunderRound(next, "guard")!;
  expect(quote.exchange.note.match(/镇岳回澜/g)).toHaveLength(1);
  expect(quote.exchange.note).toMatch(/削势 \+\d+00/);
  const after = dispatch(next, {
    type: "nascentSoul",
    action: { kind: "thunderMove", move: "guard" },
    id: "thunder-next",
  });
  expect(after.nascentSoul.thunder.battle?.hp).toBe(quote.battle.hp);
  expect(validState(after)).toBe(true);
});
