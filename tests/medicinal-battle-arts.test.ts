import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { combatArts, type CombatArt, type Move } from "../src/combat";
import { gardenOptions } from "../src/golden-core/garden-options";
import { gardenRound, goldenQuote } from "../src/golden-core/rules";
import { lizhaoArts, lizhaoRound } from "../src/lizhao/combat";
import { lizhaoQuote, type LizhaoAction } from "../src/lizhao/rules";
import { condensationCheckpoint } from "../tools/golden-core-checkpoint";
import { lizhaoCheckpoint } from "../tools/lizhao-checkpoint";
import { chooseLizhaoMove } from "../tools/lizhao-fixture";
import { seaPlayer } from "../tools/outer-sea-checkpoint";

const sites = ["garden", "outer", "inner"] as const;
type Site = (typeof sites)[number];
const starts = {} as Record<Site, State>;
beforeAll(() => {
  const g = seaPlayer(condensationCheckpoint());
  g.work(300);
  g.herbs(12);
  for (const action of [{ kind: "prepare" }, { kind: "route", route: "alone" }, { kind: "fight" }] as const)
    g.send({ type: "goldenCore", action });
  starts.garden = g.state;
  const p = seaPlayer(lizhaoCheckpoint());
  const act = (action: LizhaoAction) => p.send({ type: "lizhao", action });
  act({ kind: "visit" });
  act({ kind: "route", route: "independent" });
  act({ kind: "prepare", preparation: "purify" });
  act({ kind: "enter" });
  act({ kind: "fight" });
  starts.outer = p.state;
  while (p.state.lizhao.duel) act({ kind: "move", move: chooseLizhaoMove(p.state) });
  act({ kind: "deeper" });
  act({ kind: "fight" });
  starts.inner = p.state;
});

function command(s: State, move: Move, art?: CombatArt) {
  const action = { kind: "move", move, art } as const;
  const id = "garden-" + (s.goldenCore.duel ?? s.lizhao.duel)!.turn;
  return s.goldenCore.duel ? { type: "goldenCore", action, id } as const : { type: "lizhao", action, id } as const;
}
function prepare(s: State, setup: readonly Move[]) {
  for (const move of setup) {
    s = dispatch(s, command(s, move));
    expect(validState(s)).toBe(true);
  }
  return s;
}

for (const site of sites) {
  const garden = site === "garden";
  const round = garden ? gardenRound : lizhaoRound;
  it.each([
    ["blade", "sword", ["discern"], "swordRush", "孤锋", 0],
    ["blade", "vial", ["guard"], "swordRush", "回澜剑", 0],
    ["spring", "sword", ["strike"], "springBind", "棘刃", 1],
    ["spring", "vial", ["discern"], "vialStream", "枯荣", 1],
    ["breath", "sword", "discern", "qiWave", "分雨斩", 0],
    ["breath", "vial", "guard", "qiWave", "纳川", 0],
  ] as const)(site + " · %s 配 %s 读档后打出联动，推演、耗草和结算一致", (main, tool, lead, art, form, herbs) => {
    const start = structuredClone(starts[site]);
    start.journey.main = main;
    if (!start.journey.known.includes(main)) start.journey.known.push(main);
    start.journey.equipped = tool;
    start.journey.relics[tool] = 1;
    start.qiJourney.traces = ["seedShell", "wakeShard", "splitCone"];
    const pressure: Record<Site, Move[]> = {
      garden: ["guard", "discern", "guard"], outer: ["guard"], inner: ["guard", "discern", "guard"],
    };
    const feint: Record<Site, Move[]> = {
      garden: ["guard"], outer: ["guard", "discern", "guard"], inner: ["guard", "guard"],
    };
    const s = prepare(start, lead === "discern" ? feint[site] : lead === "guard" ? pressure[site] : lead);
    const resumed = migrateSave(JSON.parse(JSON.stringify(s)));
    const move = combatArts[art].move;
    const name = garden
      ? gardenOptions(resumed).find(o => o.id === art)?.label
      : lizhaoArts(resumed).find(o => o.id === art)?.name;
    expect(name).toContain(form);
    const preview = round(resumed, move, art)!;
    expect(preview.exchange.note).toContain(form);
    const action = command(resumed, move, art);
    const after = dispatch(resumed, action);
    expect(after).toEqual(dispatch(s, action));
    expect(dispatch(after, action)).toBe(after);
    expect(after.herbs).toBe(s.herbs - herbs);
    expect([after.month, after.seed]).toEqual([s.month, s.seed]);
    expect(validState(after)).toBe(true);
    const d = after.goldenCore.duel ?? after.lizhao.duel;
    if (preview.outcome === "ongoing") {
      expect(d).toMatchObject({ hp: preview.battle.hp, enemy: preview.battle.enemy, effect: move });
      if ("toxin" in preview.exchange) expect(after.lizhao.duel?.toxin).toBe(preview.exchange.toxin);
    } else expect(d).toBeNull();
  });

  it(site + " · 拒绝假招、错位、无灵草及前招不符", () => {
    const s = { ...starts[site], herbs: 0 };
    for (const art of ["springBind", "vialStream", "unknown", "constructor", "", null, false, "qiWave"]) {
      const c = command(s, "guard", art as CombatArt);
      expect((garden ? goldenQuote : lizhaoQuote)(s, c.action).error).toBeTruthy();
      expect(dispatch(s, c)).toBe(s);
    }
    expect(round(s, "guard", "springBind")).toBeNull();
    expect(round(s, "discern", "vialStream")).toBeNull();
    expect(round(s, "guard")).not.toBeNull();
  });
}

it("守药战的战报、结算、预览都采用实际追风连剑；裂金铃加成随孤锋结算", async () => {
  const { recordBattleTurn } = await import("../src/scene2d/combat/battle-contribution");
  const s = structuredClone(starts.garden);
  s.journey.main = "blade";
  if (!s.journey.known.includes("blade")) s.journey.known.push("blade");
  s.journey.equipped = "sword";
  s.journey.relics.sword = 1;
  s.qiJourney.traces = ["splitCone"];
  s.treasures.rare = { found: ["bell"], bonded: "bell", misses: 0 };
  const before = prepare(s, ["discern"]);
  const cast = gardenOptions(before).find(a => a.id === "swordRush")!;
  expect(cast.label).toContain("孤锋 · 裂金铃");
  const beforeBell = structuredClone(before);
  beforeBell.treasures.rare!.bonded = null;
  expect(cast.forecast!.damage).toBeGreaterThan(gardenRound(beforeBell, "strike", "swordRush")!.damage);
  const c = command(before, "strike", "swordRush");
  const next = dispatch(before, c);
  expect(validState(next)).toBe(true);
  expect(recordBattleTurn(undefined, before, c, true)?.damage).toBe(cast.forecast!.damage);
  expect(before.goldenCore.duel!.enemy - (next.goldenCore.duel?.enemy ?? 0)).toBe(cast.forecast!.damage);
});

it("离照内层卸尽石臂时保留长春守势免耗，主动运瓶耗一草且回气止于上限", () => {
  const s = prepare(structuredClone(starts.inner), ["strike"]);
  const d = s.lizhao.duel!;
  d.toxin = 44;
  d.hp = d.maxHp! - 100;
  expect(lizhaoRound(s, "guard")).toMatchObject({ incoming: 0, healing: 0, herbs: 0 });
  const forecast = lizhaoRound(s, "guard", "vialStream")!;
  expect(forecast).toMatchObject({ incoming: 0, herbs: 1, healing: 100 });
  const next = dispatch(s, command(s, "guard", "vialStream"));
  expect(validState(next)).toBe(true);
  expect(next.lizhao.duel?.hp).toBe(d.maxHp);
  expect(next.herbs).toBe(s.herbs - 1);
});
