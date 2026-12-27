import { withoutOriginRoad } from "./legacy-world";
import { it, expect } from "vitest";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { combatArts, type Move } from "../src/combat";
import { gameArts } from "../src/combat/game";
import { starExchange, starArtContext } from "../src/nascent-journey/star-recovery";
import { startThunder, thunderRound } from "../src/nascent-soul/thunder";
import { nascentInteractions } from "../src/nascent-soul/view";
import thunder from "../docs/promotion-save-play-20261116/thunder-start.json";
import forge from "../docs/wenlan-cloud-forge-20261120/before-forge.json";

function prepare(s: State, main: "spring" | "breath" | "blade", tool: "sword" | "vial") {
  s.qiJourney.traces = ["wakeShard", "seedShell", "splitCone"];
  if (!s.journey.known.includes(main)) s.journey.known.push(main);
  s.journey.main = main;
  s.journey.relics[tool] = 1;
  s.journey.equipped = tool;
  return s;
}
function reload(s: State) {
  expect(validState(s)).toBe(true);
  return migrateSave(JSON.parse(JSON.stringify(s)));
}

it.each([
  ["blade", "sword", ["discern"], "swordRush", "孤锋", 0],
  ["blade", "vial", ["guard"], "swordRush", "回澜剑", 0],
  ["spring", "sword", ["strike"], "springBind", "棘刃", 1],
  ["spring", "vial", ["discern"], "vialStream", "枯荣", 1],
  ["breath", "sword", ["guard"], "qiWave", "分雨斩", 0],
  ["breath", "vial", ["discern", "guard"], "qiWave", "纳川", 0],
] as const)("%s 配 %s 在试雷、天劫、云鹤切磋按真实前招触发联动", (main, tool, setup, art, name, cost) => {
  const move = combatArts[art].move;
  for (const mode of ["practice", "tribulation", "spar"]) {
    let s = prepare(migrateSave(mode === "spar" ? forge : thunder), main, tool);
    if (mode === "practice") {
      s.nascentSoul.thunder.practiced = false;
      startThunder(s, mode);
    }
    if (mode === "tribulation" && name === "分雨斩") s.nascentSoul.thunder.battle!.wave = 1;
    if (mode === "spar") s = dispatch(s, { type: "nascentJourney", action: { kind: "sparStar" }, id: "spar" });
    const action = (move: Move, i: number, turnArt?: typeof art) => mode === "spar"
      ? { type: "nascentJourney", action: { kind: "starTurn", move, art: turnArt }, id: "stars-" + i } as const
      : { type: "nascentSoul", action: { kind: "thunderMove", move, art: turnArt }, id: "storms-" + i } as const;
    for (const [i, step] of setup.entries()) s = reload(dispatch(s, action(step, i)));
    const cmd = action(move, 3, art);
    const t = dispatch(s, cmd);
    expect(t, mode).not.toBe(s);
    expect(t).toEqual(dispatch(s, cmd));
    expect(dispatch(t, cmd)).toBe(t);
    expect(t.herbs).toBe(s.herbs - cost);
    expect([t.seed, t.month]).toEqual([s.seed, s.month]);
    reload(t);
    if (mode === "spar") {
      const f = s.nascentJourney.starRecovery!.fight!;
      expect(gameArts(starArtContext(s, f)).find(a => a.id === art)?.name).toContain(name);
      const p = starExchange(s, f, { move, art });
      expect(t.nascentJourney.note).toContain(name);
      expect(t.nascentJourney.starRecovery?.fight?.hp).toBe(p.afterHit + p.guardHeal);
    } else {
      const row = nascentInteractions(s).find(a => a.action.kind === "thunderMove" && a.action.art === art);
      expect(row?.label).toContain(name);
      expect(row?.error).toBe("");
      const p = thunderRound(s, move, true, art)!;
      if (mode === "practice" && name === "纳川") expect(p.exchange.correct).toBe(true);
      expect(row?.forecast).toEqual(p);
      expect(t.nascentSoul.thunder.last).toMatchObject({ move, art, damage: p.damage, incoming: p.incoming });
      expect(t.log.some(x => x.text.includes(name))).toBe(true);
    }
  }
});

it("雷台拒绝不符招式、禁用灵草、无草、旧天劫与伪造记录", () => {
  const s = migrateSave(thunder);
  const run = (s: State, useHerbs = true, move: Move = "guard") =>
    dispatch(s, { type: "nascentSoul", action: { kind: "thunderMove", move, useHerbs, art: "vialStream" }, id: "vial" });
  expect(run(s, false)).toBe(s);
  expect(run(s, true, "strike")).toBe(s);
  const empty = { ...s, herbs: 0 };
  expect(run(empty)).toBe(empty);
  const t = run(s);
  expect(t).not.toBe(s);
  expect(() => migrateSave({ ...withoutOriginRoad(t), version: 118 })).toThrow();
  t.nascentSoul.thunder.last!.art = "swordRush";
  expect(validState(t)).toBe(false);
  s.nascentSoul.thunder.battle!.ruleset = 2;
  expect(run(s)).toBe(s);
});

it("石卫招式不能穿插进归索，灵瓶不能连用", () => {
  const base = migrateSave(forge);
  const start = (kind: "enterStar" | "sparStar") => dispatch(base, { type: "nascentJourney", action: { kind }, id: "start" });
  const fire = (s: State, id: string) => dispatch(s, { type: "nascentJourney", action: { kind: "starTurn", move: "guard", art: "vialStream" }, id });
  const puzzle = start("enterStar");
  expect(puzzle.nascentJourney.starRecovery!.fight!.rival).toBeUndefined();
  expect(fire(puzzle, "blocked")).toBe(puzzle);
  const t = reload(fire(start("sparStar"), "fire"));
  const crane = t.nascentJourney.starRecovery!.fight!;
  expect(crane.previous).toBe("guard");
  expect(crane.rival).toMatchObject({ history: "g", pools: { focus: 1 } });
  expect(crane.rival!.pools.playerMana).toBeLessThan(6);
  const corrupt = structuredClone(t);
  corrupt.nascentJourney.starRecovery!.fight!.rival!.pools.mana = 99;
  expect(validState(corrupt)).toBe(false);
  expect(fire(t, "again")).toBe(t);
  expect(() => migrateSave({ ...withoutOriginRoad(t), version: 118 })).toThrow();
  puzzle.nascentJourney.starRecovery!.fight!.previous = "guard";
  expect(validState(puzzle)).toBe(false);
});

it("照骨灯与枯荣并用，余气能回到自身，陨落点不会凭灯起死回生", () => {
  const s = prepare(migrateSave(thunder), "spring", "vial");
  const t = dispatch(s, { type: "nascentSoul", action: { kind: "thunderMove", move: "discern" }, id: "see" });
  t.nascentSoul.thunder.battle!.hp = 6000;
  const vial = () => thunderRound(t, "guard", true, "vialStream")!;
  const basic = vial();
  t.treasures.rare = { found: ["lamp"], bonded: "lamp", misses: 0 };
  expect(vial().healing).toBe(basic.healing + 800);
  const cmd = { type: "nascentSoul", action: { kind: "thunderMove", move: "guard", art: "vialStream" }, id: "lamp" } as const;
  const result = reload(dispatch(t, cmd));
  expect(result.nascentSoul.last).toContain("枯荣 · 照骨灯");
  expect(result.nascentSoul.thunder.battle!.hp).toBe(vial().battle.hp);
  t.nascentSoul.thunder.battle!.hp = 1;
  expect(vial().healing).toBe(0);
  expect(dispatch(t, cmd).status).toBe("dead");
});
