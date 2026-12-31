import { nascentFighter } from "./realm-fixtures";
import { expect, it } from "vitest";
import { foundationCombatFixture } from "../tools/foundation-combat-fixture";
import { gearPower, bondTrial, unarmed } from "../src/feedback/gear-power";
import { combatGrowth } from "../src/feedback/combat-growth";
import { recordBattleTurn } from "../src/scene2d/combat/battle-contribution";
import { foundationTurn } from "../src/foundation-journey/combat";
import { journalText } from "../src/journal/entry-text";
import { loadoutComparison } from "../src/feedback/loadout-preview";
import { readiness } from "../src/combat/game";
import { migrateSave } from "../src/core";
const late = nascentFighter();

it("元婴装备显示与实际起手战力一致，包含境界取整和专精，入囊未出战不计", () => {
  const s = migrateSave(late);
  const held = unarmed(s);
  const before = structuredClone(s);
  expect(gearPower(held)).toMatchObject({ damage: 0, armor: 0, names: [] });
  expect(gearPower(s)).toMatchObject({ names: ["归元灵瓶", "定神珠"], current: readiness(s), armor: 8000 });
  const one = { ...s, treasures: { ...s.treasures, artifacts: [] } };
  const diff = loadoutComparison(s, { kind: "withdraw", id: "spiritPearl" });
  expect(diff.turns[0]).toContain("承伤 +6000");
  expect(readiness(s).armor - readiness(one).armor).toBe(6000);
  expect(gearPower(one).armor).toBe(readiness(one).armor - readiness(held).armor);
  expect(s).toEqual(before);
});

it("三件灵器的试演用实际配装，缺草或缺招时不虚报收益", () => {
  const s = migrateSave(late);
  expect(bondTrial(s, "lamp").reason).toContain("灵草");
  expect(bondTrial(unarmed(s), "mirror").reason).toContain("缺少");
  const lamp = bondTrial({ ...s, herbs: 1 }, "lamp");
  expect(lamp.bonded!.healing - lamp.plain!.healing).toBe(8000);
  const bell = bondTrial(s, "bell");
  expect(bell.bonded!.damage).toBeGreaterThan(bell.plain!.damage);
  expect(bell.bonded!.incoming - bell.plain!.incoming).toBe(3000);
  const bonded = structuredClone(s);
  bonded.treasures.rare = { found: ["mirror"], bonded: "mirror", misses: 0 };
  const gain = combatGrowth(s, bonded)!;
  expect(gain.move).toContain("护识反照");
  expect(gain.rows[0].after - gain.rows[0].before).toBeGreaterThanOrEqual(5000);
  expect(combatGrowth(bonded, s)?.rows[0].after).toBe(gain.rows[0].before);
  expect(readiness(bonded)).toEqual(readiness(s));
});

it("实际战报按同合扣除无契收益，击倒溢出和免反击不计为灵契收益", () => {
  const s = foundationCombatFixture("deer", "spring", "vial");
  const d = s.foundationJourney.duel!;
  d.effect = "discern";
  d.hp -= 200;
  const plain = foundationTurn(s, "guard", "vialStream")!;
  s.treasures.rare = { found: ["lamp"], bonded: "lamp", misses: 0 };
  const cast = { type: "foundationJourney", action: { kind: "move", move: "guard", art: "vialStream" } } as const;
  const actual = foundationTurn(s, "guard", "vialStream")!;
  const before = structuredClone(s);
  const report = recordBattleTurn(undefined, s, cast, false)!;
  expect(report.gear?.bond?.name).toBe("照骨灯");
  expect(report.gear?.bond?.delta.healing).toBe(actual.healing - plain.healing);
  expect(s).toEqual(before);
  d.enemy = 1;
  const final = recordBattleTurn(undefined, s, cast, false)!;
  expect(final.gear?.bond).toBeUndefined();
  expect(final.gear?.total.damage).toBe(0);
  expect(final.gear?.total.incoming).toBe(0);
});

it("旧存档仅在显示异象所得时改名", () => {
  expect(journalText("灵草 · 稀有灵器「含霜古鉴」")).toBe("灵草 · 灵器「含霜古鉴」");
  expect(journalText("木牌依稀有字")).toBe("木牌依稀有字");
});
