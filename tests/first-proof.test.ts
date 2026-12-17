import { expect, it } from "vitest";
import { migrateSave } from "../src/core";
import { start, strike } from "../src/first-proof/duel";
import { focuses } from "../src/first-proof/trials";
import { outerSeaCheckpoint } from "../tools/outer-sea-checkpoint";
import { mistCheckpoint } from "../tools/mist-checkpoint";
import late from "../docs/nascent-journey-20261120/normal-month3853.json";

it("携瓶过井，试阵的两边分别用草、承伤，撤器一侧败退后不能再回身", () => {
  const s = outerSeaCheckpoint("blade");
  s.journey.relics.vial = 1;
  const before = structuredClone(s);
  const f = focuses(s).find((f) => f.name === "归元灵瓶")!;
  const begin = start(f);
  expect(strike(f, begin, "sealAnchor")).toBe(begin);
  const first = strike(f, begin, "discern");
  const next = strike(f, first, "vialStream");
  expect(next.player.herbs).toBe(2);
  expect(next.control.herbs).toBe(3);
  expect(next.control.outcome).toBe("loss");
  const final = strike(f, next, "strike");
  expect(final.control).toBe(next.control);
  expect(final.player.outcome).toBe("win");
  expect(strike(f, final, "guard")).toBe(final);
  expect(strike(f, first, "vialStream")).toEqual(next);
  expect(s).toEqual(before);
});

it("试古鉴只去灵契，试定神珠则撤去珠子，缺招改作辨影", () => {
  const s = migrateSave(late);
  s.treasures.rare = { found: ["mirror"], bonded: "mirror", misses: 0 };
  const [mirror, pearl] = focuses(s);
  expect(mirror.name).toBe("含霜古鉴");
  const used = strike(mirror, strike(mirror, start(mirror), "guard"), "pearlReflect");
  expect(used.control.art).toBe("pearlReflect");
  expect(used.player.damage).toBeGreaterThan(used.control.damage);
  expect(used.player.incoming).toBeLessThan(used.control.incoming);
  const instead = strike(pearl, strike(pearl, start(pearl), "guard"), "pearlReflect");
  expect(instead.control.art).toBeUndefined();
  expect(instead.control.previous).toBe("discern");
  expect(instead.player.incoming).toBeLessThan(instead.control.incoming);
  expect(focuses(pearl.without).map((f) => f.name)).not.toContain("含霜古鉴");
});

it("试配囊中灵剑不改动灵瓶，战斗、死亡、待定事件不能打开试锋", () => {
  const s = mistCheckpoint();
  s.journey.relics.sword = 1;
  const sword = focuses(s).find((f) => f.name === "听松灵剑")!;
  expect(sword.preview).toBe(true);
  expect(sword.equipped.journey.equipped).toBe("sword");
  expect(sword.without.journey.equipped).toBeNull();
  expect(s.journey.equipped).toBe("vial");
  expect(focuses({ ...s, status: "dead" })).toEqual([]);
  expect(focuses({ ...s, pending: {} as NonNullable<typeof s.pending> })).toEqual([]);
  expect(
    focuses({
      ...s,
      rift: { realm: 1, seed: 1, initial: s.herbs, path: ["guard"], mark: 0, signs: [], phase: "active" },
    }),
  ).toEqual([]);
});

it.each([
  ["jade", "guard", "镇岳回澜"],
  ["sky", "strike", "裂隙穿星"],
] as const)("试锋可独立撤去 %s，仍保留法宝", (active, move, art) => {
  const s = migrateSave(late);
  s.treasures.ascendant = { won: ["jade", "sky"], active };
  const f = focuses(s)[0];
  expect(f.without.treasures.artifacts).toEqual(s.treasures.artifacts);
  const d = strike(f, strike(f, start(f), "discern"), move);
  expect(d.action).toContain(art);
  expect(d.player.damage).toBeGreaterThan(d.control.damage);
  expect(d.player.battle.hp).toBeGreaterThan(d.control.battle.hp);
});
