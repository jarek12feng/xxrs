import { expect, it } from "vitest";
import { dispatch, validState, migrateSave } from "../src/core";
import { applyCombatArt, type ArtContext } from "../src/combat/arts";
import { gameArts } from "../src/combat/game";

import { insightOf } from "../src/field-signs/signs";
import { findingHere, findingIds } from "../src/field-signs/places";

import { openingRun } from "../tools/opening-pace";

it("十处现场各有时机，错过不能隔空回收，也不额外扣月或抽取随机数", () => {
  const { steps, finish } = openingRun("blade", false);
  expect(findingIds).toHaveLength(10);
  const at = steps.find((x) => findingHere(x.game, "splitCone"))!.game;
  const cmd = { type: "qiJourney", action: "entry:splitCone", id: "twig" } as const;
  const seen = dispatch(at, cmd);
  expect(insightOf(seen)).toEqual({ edge: 1 });
  expect([seen.seed, seen.month]).toEqual([at.seed, at.month]);
  expect(dispatch(seen, { ...cmd, id: "again" })).toBe(seen);
  expect(dispatch(finish, cmd)).toBe(finish);
  expect(migrateSave(JSON.parse(JSON.stringify(seen)))).toEqual(seen);
  expect(() => migrateSave({ ...seen, version: 115 })).toThrow();
  expect(validState({ ...seen, qiJourney: { ...seen.qiJourney, traces: ["splitCone", "splitCone"] } })).toBe(
    false,
  );
});

it.each([
  ["blade", "sword", "discern", "strike", "swordRush", "孤锋"],
  ["blade", "vial", "guard", "strike", "swordRush", "回澜剑"],
  ["spring", "sword", "strike", "guard", "springBind", "棘刃"],
  ["spring", "vial", "discern", "guard", "vialStream", "枯荣"],
  ["breath", "sword", "guard", "discern", "qiWave", "分雨斩"],
  ["breath", "vial", "guard", "guard", "qiWave", "纳川"],
] as const)("%s 配 %s 在对应出手时才有联动，保留原有药耗", (main, tool, previous, tell, id, label) => {
  const c: ArtContext = {
    main,
    mainActive: true,
    tools: [tool],
    previous,
    tell,
    herbs: 1,
    opponent: "beast",
    insight: { rain: 1, root: 1, edge: 1 },
  };
  const hit = (context: ArtContext, hp = 40) => applyCombatArt(context, id, 24, 5, { hp, max: 40 });
  const base = hit({ ...c, insight: {} });
  const active = hit(c);
  expect(gameArts(c).find((a) => a.id === id)?.name).toContain(label);
  expect(active.note).toContain(label);
  expect(hit({ ...c, mainActive: false })).toEqual(base);
  expect(hit({ ...c, previous: "none" }).note).not.toContain(label);
  expect(active.herbs).toBe(base.herbs);
  if (label === "纳川") expect(active.healing).toBeGreaterThan(base.healing);
  else if (label === "回澜剑") expect(active.incoming).toBeLessThan(base.incoming);
  else expect(active.damage).toBeGreaterThan(base.damage);
  if (label === "孤锋") expect(hit(c, 20).damage).toBeGreaterThan(active.damage);
  if (label === "枯荣") expect(hit(c, 20).damage).toBe(base.damage);
});
