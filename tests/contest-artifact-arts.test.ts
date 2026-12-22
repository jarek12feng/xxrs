import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { contestCheckpoint } from "../tools/sect-contest-checkpoint";
import { artifactGrowthCheckpoint } from "../tools/artifact-growth-checkpoint";
import { contestArtContext, contestRound } from "../src/sect-contest/rules";
import { artifactArtContext, artifactRound } from "../src/artifact-growth/rules";
import { combatArts } from "../src/combat";
import { gameArts } from "../src/combat/game";
import { recordBattleTurn } from "../src/scene2d/combat/battle-contribution";

let contest: State, claim: State, proof: State;
beforeAll(() => {
  const s = contestCheckpoint(true);
  const entered = dispatch(s, { type: "sectContest", id: "join", action: { kind: "enter" } });
  contest = dispatch(entered, { type: "sectContest", id: "fight", action: { kind: "fight" } });
  const harbor = artifactGrowthCheckpoint();
  claim = dispatch(harbor, {
    type: "artifactGrowth",
    id: "claim",
    action: { kind: "claim", preparation: "sense" },
  });
  const attuned = structuredClone(harbor);
  attuned.itemGrowth.golden.blade = "attuned";
  attuned.treasures.artifacts = ["tideBlade"];
  proof = dispatch(attuned, { type: "artifactGrowth", id: "prove", action: { kind: "prove" } });
  for (const game of [contest, claim, proof]) expect(validState(game)).toBe(true);
});
function setup(duel: "contest" | "claim" | "proof", main: "blade" | "spring" | "breath", tool: "sword" | "vial") {
  const s = structuredClone({ contest, claim, proof }[duel]);
  s.herbs = 12;
  s.qiJourney.traces = ["wakeShard", "splitCone", "seedShell"];
  s.journey.main = main;
  if (!s.journey.known.includes(main)) s.journey.known.push(main);
  s.journey.relics[tool] = 1;
  s.journey.equipped = tool;
  return s;
}

for (const site of ["contest", "claim", "proof"] as const) {
  const type = site === "contest" ? "sectContest" : "artifactGrowth";
  const round = site === "contest" ? contestRound : artifactRound;
  const context = site === "contest" ? contestArtContext : artifactArtContext;
  it.each([
    ["blade", "sword", ["discern"], "swordRush", "孤锋", 0],
    ["blade", "vial", ["guard"], "swordRush", "回澜剑", 0],
    ["spring", "sword", ["strike"], "springBind", "棘刃", 1],
    ["spring", "vial", ["discern"], "vialStream", "枯荣", 1],
    ["breath", "sword", ["guard", "guard"], "qiWave", "分雨斩", 0],
    ["breath", "vial", ["strike", "discern", "guard"], "qiWave", "纳川", 0],
  ] as const)(site + " · %s 配 %s 预览、存读、结算、战报一致", (main, tool, moves, art, name, herbs) => {
    let s = setup(site, main, tool);
    // Long journeys can already fill the 512-entry command history at the harbor.
    // The stone guardian now counters exposed advances. Meet its descending
    // arms first and leave the guard in place to test the same third-turn art.
    const setupMoves = site !== "contest" && name === "纳川" ? ["guard","strike","guard"] as const : moves;
    for (const [i, move] of setupMoves.entries()) {
      const next = dispatch(s, { type, id: `setup-${site}-${i}`, action: { kind: "move", move } });
      expect(next).not.toBe(s);
      s = next;
    }
    expect(validState(s)).toBe(true);
    const restored = migrateSave(JSON.parse(JSON.stringify(s)));
    const option = gameArts(context(restored)).find(a => a.id === art);
    expect(option?.name).toContain(name);
    expect(option?.error).toBe("");
    const move = combatArts[art].move;
    const quote = round(restored, move, art)!;
    expect(quote.exchange.note).toContain(name);
    const cmd = { type, id: "play", action: { kind: "move", move, art } } as const;
    const next = dispatch(restored, cmd);
    expect(next).toEqual(dispatch(s, cmd));
    expect(next).not.toBe(restored);
    expect(dispatch(next, cmd)).toBe(next);
    expect(validState(next)).toBe(true);
    expect([next.month, next.seed, next.herbs]).toEqual([s.month, s.seed, s.herbs - herbs]);
    const field = site === "contest" ? next.sectContest : next.itemGrowth.golden;
    expect(field.last).toContain(name);
    if (quote.outcome === "ongoing")
      expect(field.duel).toMatchObject({ hp: quote.battle.hp, enemy: quote.battle.enemy, effect: move });
    else expect(field.duel).toBeNull();
    const report = recordBattleTurn(undefined, s, cmd, true)!;
    expect(report.entries[0]).toMatchObject({ damage: quote.damage, herbs, healing: quote.healing });
    expect(report.sequence?.[0].art).toBe(art);
  });
  it(site + " · 不得错配、无草用药、借撤退夹带招式", () => {
    const s = setup(site, "spring", "vial");
    s.herbs = 0;
    for (const [move, art] of [["strike", "vialStream"], ["guard", "vialStream"], ["guard", "bogus"]] as const) {
      const cmd = { type, id: "fake", action: { kind: "move", move, art } } as const;
      expect(dispatch(s, cmd as never)).toBe(s);
    }
    const leave = { type, id: "leave", action: { kind: "withdraw", art: "vialStream" } } as const;
    expect(dispatch(s, leave)).toBe(s);
  });
}
it("镇潮印与定神珠续炼是处置，不能用交锋招式绕过", () => {
  for (const kind of ["seal", "pearl"] as const) {
    const s = setup("claim", "blade", "sword");
    Object.assign(s.itemGrowth.golden.duel!, { hp: 8, enemy: 3, kind });
    expect(artifactArtContext(s)).toBeNull();
    expect(artifactRound(s, "strike", "swordRush")).toBeNull();
    expect(dispatch(s, { id: "intrude", type: "artifactGrowth", action: { kind: "move", move: "strike", art: "swordRush" } })).toBe(s);
  }
});
