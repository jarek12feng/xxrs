import { expect, it } from "vitest";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { applyCombatArt, type ArtContext } from "../src/combat/arts";
import { gameArts } from "../src/combat/game";
import { openShadow, shadowBeat, shadowStroke, type Stroke } from "../src/field-signs/shadow-duel";
import { insightOf } from "../src/field-signs/signs";
import { findingHere, findingIds } from "../src/field-signs/places";
import { passagePlan } from "../src/qi-journey/passage";
import { canCrossShadows } from "../src/expedition/array-current";
import { sluiceChoice } from "../src/outer-sea/sluice";
import { openingRun } from "../tools/opening-pace";
import { springStart, springRun } from "../tools/spring-pressure";
import { withoutShadows } from "./legacy-world";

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

function readMoves(game: State, foe: "raider" | "badger" | "python") {
  let r = openShadow(game, foe, true);
  const strokes: Stroke[] = [];
  while (r.outcome === "ongoing") {
    const move = shadowBeat(r).move;
    strokes.push(move);
    r = shadowStroke(game, r, move)!;
  }
  return { strokes, r };
}
it("旧档不补首胜，破影必须逐招获胜，不可加招冒领或刷资源", () => {
  const s = springStart("blade", "sword");
  expect(s.qiJourney.shadows?.raider?.first).toBeGreaterThan(0);
  const old = withoutShadows(s);
  expect(migrateSave({ ...old, version: 115 })).toEqual(old);
  expect(() => migrateSave({ ...s, version: 115 })).toThrow();
  const { strokes, r } = readMoves(s, "raider");
  expect(r.outcome).toBe("win");
  const claim = (game: State, moves: Stroke[], id = "proof") =>
    dispatch(game, { type: "shadowDuel", action: { foe: "raider", strokes: moves }, id });
  expect(claim(s, strokes.slice(0, -1))).toBe(s);
  expect(claim(s, [...strokes, "strike"])).toBe(s);
  expect(claim(s, ["qiWave"])).toBe(s);
  const won = claim(s, strokes);
  expect(won.qiJourney.shadows?.raider?.best).toBe(strokes.length);
  expect(claim(migrateSave(JSON.parse(JSON.stringify(s))), strokes)).toEqual(won);
  expect(claim(won, strokes, "retry")).toBe(won);
  expect(insightOf(won).edge).toBe(3);
  expect([won.herbs, won.seed, won.month, won.injury]).toEqual([s.herbs, s.seed, s.month, s.injury]);
  expect(validState(won)).toBe(true);
  for (const shadows of [
    { raider: { best: 0 } },
    { raider: { first: 13 } },
    { python: { best: 1 } },
    { raider: { best: 11 } },
  ])
    expect(validState({ ...won, qiJourney: { ...won.qiJourney, shadows } })).toBe(false);
});

it("破影手法分别用于过水、越石影和外府分潮，保留原有石槽解法", () => {
  const { steps, finish } = springRun(springStart("blade", "sword"), "read");
  const at = steps.find((x) => x.qiJourney.node === 2)!;
  expect(passagePlan(at, "rootBridge", 40).error).toBeTruthy();
  const retry = dispatch(at, { type: "qiJourney", action: "withdraw", id: "retreat" });
  const { strokes } = readMoves(retry, "badger");
  const ready = dispatch(retry, { type: "shadowDuel", action: { foe: "badger", strokes }, id: "practice" });
  expect(validState(ready)).toBe(true);
  expect(passagePlan(ready, "rootBridge", 40)).toMatchObject({ error: "", lead: 6, recovery: 14 });
  const bank = dispatch(ready, { type: "qiJourney", action: "enter:brook:medicine", id: "back" });
  expect(bank.qiJourney.node).toBe(2);
  const bridge = dispatch(bank, { type: "qiJourney", action: "rootBridge", id: "roots" });
  expect(bridge.qiJourney.duel?.enemy).toBe(94);
  expect(bridge.herbs).toBe(bank.herbs);
  expect(bridge.month).toBe(bank.month);
  expect(validState(bridge)).toBe(true);
  const site = structuredClone(finish);
  site.realm = 1;
  site.expedition.cleared = 2;
  site.expedition.duel = { ...steps[0]!.qiJourney.duel!, turn: 0 };
  expect(canCrossShadows(site)).toBeFalsy();
  site.qiJourney.shadows = { raider: { best: 3 } };
  expect(canCrossShadows(site)).toBe(true);
  site.expedition.duel.turn++;
  expect(canCrossShadows(site)).toBeFalsy();
  site.realm = 2;
  Object.assign(site.outerSea, { location: "ruins", prepared: true });
  site.qiJourney.traces = ["listen"];
  expect(sluiceChoice(site, "split")).toBeUndefined();
  site.qiJourney.shadows.python = { best: 4 };
  expect(sluiceChoice(site, "split")?.effect).toBe("guard");
  expect(sluiceChoice(site, "echo")?.effect).toBe("guard");
});

it.each(["blade", "spring", "breath"] as const)("%s 同进度重战，读招能赢，连续抢攻会被变招截住", (main) => {
  for (const tool of ["sword", "vial"] as const) {
    const s = springStart(main, tool);
    const { finish } = springRun(s, "read");
    for (const foe of ["raider", "badger", "python"] as const) {
      const { r } = readMoves(finish, foe);
      let rush = openShadow(finish, foe, true);
      while (rush.outcome === "ongoing") rush = shadowStroke(finish, rush, "strike")!;
      expect.soft(r.outcome).toBe("win");
      expect.soft(rush.outcome).toBe("loss");
    }
  }
});
