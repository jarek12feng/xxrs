import { nascentFighter } from "./realm-fixtures";
import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { migrateSave } from "../src/core";
import { openingRun } from "../tools/opening-pace";
import { comparison, giftTrial, lessonMove, start, strike } from "../src/first-proof/duel";
import { focuses } from "../src/first-proof/trials";
import { outerSeaCheckpoint } from "../tools/outer-sea-checkpoint";
import { mistCheckpoint } from "../tools/mist-checkpoint";
it.each(["spring","blade","breath"] as const)("选器时的两合示范与实际试锋一致 · %s", main => {
  const s = openingRun(main, false).finish;
  s.expedition.cleared = 1;
  const before=structuredClone(s);
  for(const tool of ["sword","vial"] as const) {
    const sample=giftTrial(s,tool)!;
    expect(sample).toBeTruthy();
    const equipped={...s,journey:{...s.journey, equipped:tool,relics:{...s.journey.relics,[tool]:1}}};
    const focus=focuses(equipped).find(f=>f.tool===tool)!;
    let duel=start(focus);
    for (const move of sample.moves) {
      expect(lessonMove(focus,duel)).toBe(move);
      duel=strike(focus,duel,move);
    }
    expect(sample.moves).toHaveLength(2);
    expect(sample.result).toBe(comparison(duel));
    expect(lessonMove(focus,duel)).toBeUndefined();
    expect(giftTrial(equipped,tool)).toBeUndefined();
  }
  expect(s).toEqual(before);
});
const late = nascentFighter();

it("携瓶过井，试阵的两边分别用草、承伤，撤器一侧败退后不能再回身", () => {
  const s = outerSeaCheckpoint("blade");
  s.growth.training.guard = 1;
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

it("初入道试锋，辨影追剑抢先截刀，先反击则会败，撤剑对照不补伤害", () => {
  const s = openingRun("blade", false).practice;
  s.sense = 8;
  s.qiJourney.traces = ["splitCone"];
  s.journey.relics.sword = 1;
  const f = focuses(s).find((x) => x.name === "听松灵剑")!;
  const win = strike(f, strike(f, start(f), "discern"), "swordRush");
  expect(win.action).toContain("孤锋");
  expect(win.player.outcome).toBe("win");
  expect(win.control.battle.enemy).toBeGreaterThan(0);
  expect(comparison(win)).toContain("带器已破阵");
  expect(strike(f, strike(f, start(f), "strike"), "swordRush").player.outcome).toBe("loss");
});

it("长春初学者可用灵瓶接下井底重压再破阵，撤瓶的一侧先败", () => {
  const s = openingRun("spring", false).practice;
  s.journey.relics.vial = 1;
  const f = focuses(s).find((x) => x.name === "归元灵瓶")!;
  const next = strike(f, strike(f, start(f), "discern"), "vialStream");
  expect(next.control.outcome).toBe("loss");
  expect(strike(f, next, "strike").player.outcome).toBe("win");
});

it.each([
  ["blade", "sword", "discern", "swordRush", "孤锋"],
  ["blade", "vial", "guard", "swordRush", "回澜剑"],
  ["spring", "sword", "strike", "springBind", "棘刃"],
  ["spring", "vial", "discern", "vialStream", "枯荣"],
  ["breath", "sword", "guard", "qiWave", "分雨斩"],
  ["breath", "vial", "guard", "qiWave", "纳川"],
] as const)("%s 配 %s 须领悟才能演练，练成与打赢分开计算", (main, tool, first, second, label) => {
  const s = openingRun(main, false).practice;
  s.sense = 8;
  s.journey.relics[tool] = 1;
  expect(
    start(
      focuses(s).find((f) => f.tool === tool)!,
      true,
    ).drill,
  ).toBeUndefined();
  s.qiJourney.traces = ["splitCone", "seedShell", "wakeShard"];
  const f = focuses(s).find((f) => f.tool === tool)!;
  const before = structuredClone(s);
  const d = start(f, true);
  expect(d.drill?.form.name).toBe(label);
  const a = strike(f, d, first);
  expect(a.performed).toBe(false);
  const hit = strike(f, a, second);
  expect(hit.action).toContain(label);
  expect(hit.performed).toBe(true);
  expect(hit.player.herbs).toBe(main === "spring" ? 2 : 3);
  expect(strike(f, a, "strike").performed).toBe(false);
  expect(strike(f, strike(f, hit, d.foe.pattern[2]!), d.foe.pattern[3]!).player.outcome).toBe("win");
  expect(s).toEqual(before);
});

it.each([
  [0, "劫药客", "三应铜钟", "护泉青鳞蟒"],
  [1, "邱星罗", "三应铜钟", "玄鳞螈"],
  [2, "顾沧遥", "照神阵枢", "衔月灵虺"],
  [3, "纪闻霜", "山河印影", "霜角雷灵"],
] as const)("境界 %i 的试锋和组合演练使用本境对手、场地、读招与收势", (realm, cut, ward, reflect) => {
  const s = openingRun("blade", false).practice;
  s.realm = realm;
  s.qiJourney.traces = ["splitCone", "wakeShard"];
  s.journey.relics.sword = 1;
  const f = focuses(s).find((f) => f.tool === "sword")!;
  const scenes = [
    start(f).foe,
    start({ ...f, trial: "ward" }).foe,
    start({ ...f, trial: "reflect" }).foe,
    start(f, true).foe,
  ];
  expect(scenes.map((x) => x.name)).toEqual([cut, ward, reflect, cut]);
  if (realm) expect(JSON.stringify(scenes)).not.toMatch(/劫药客|药车|车辙|车辕|raider|青鳞蟒|qingzhang-pass/);
  for (const foe of scenes) {
    expect(existsSync("public/art/" + foe.image)).toBe(true);
    expect(existsSync("public/art/" + foe.ground + ".webp")).toBe(true);
  }
});
