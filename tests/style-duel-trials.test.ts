import { expect, it } from "vitest";
import { foundationTurn } from "../src/foundation-journey/combat";
import { foundationCombatFixture } from "../tools/foundation-combat-fixture";
import { runStyleDuel } from "../tools/style-duel-trials";

const mains = ["blade", "spring", "breath"] as const;

// At sense 8 both sword policies can now finish the estate in the same four
// moves. At 12 the balanced policy can justify spending a herb on vialStream.
function trial(foe: "salamander" | "estate" | "snow", main: typeof mains[number]) {
  const s = foundationCombatFixture(foe, main, "vial");
  if (foe === "estate") s.sense = 12;
  return s;
}

it.each(["salamander", "estate", "snow"] as const)("%s 同装同额对照逐合重放并核对实扣", foe => {
  const paths = new Set<string>();
  for (const main of mains) {
    const start = trial(foe, main);
    const result = runStyleDuel(start, 2, "style");
    const { state, report } = result;
    const baseline = runStyleDuel(start, 2, "balanced").report;
    if (process.env.STYLE_DUEL_TRIALS) {
      console.log(JSON.stringify(report));
      console.log(JSON.stringify(baseline));
    }
    const path = report.rounds.map(round => round.id);
    paths.add(path.join("/"));
    expect(report.rounds.some(round => round.reason)).toBe(true);
    expect(baseline.rounds.some(round => round.reason)).toBe(false);
    expect(report.outcome).toBe("win");
    expect(state.foundationJourney.won).toContain(foe);
    expect(state.injury).toBe(start.injury);
    expect(report.turns).toBeLessThanOrEqual(12);
    expect(report.herbs).toBe(start.herbs - state.herbs);
    expect(report.herbs).toBeLessThanOrEqual(2);
    expect(state.seed).toBe(start.seed);
    expect(state.month).toBe(start.month);
    expect(result).toEqual(runStyleDuel(trial(foe, main), 2, "style"));
    if (foe === "estate") expect(path).not.toEqual(baseline.rounds.map(round => round.id));
    if (main === "blade" && foe === "snow") {
      // 第三合余势 300，追剑要吃 160 点，平斩只受 140 点，随后运瓶再收招。
      expect(report.rounds[1]?.hp).toBe(300);
      expect(report.rounds[2]).toMatchObject({ id: "strike", incoming: 140 });
      expect(path.slice(3)).toEqual(["vialStream", "strike"]);
      expect(report.herbs).toBe(1);
    } else if (main === "blade") expect(path).toContain("swordRush");
    if (main === "spring") {
      expect(report.healing).toBeGreaterThan(0);
      expect(report.herbs).toBeGreaterThan(0);
    }
    if (main === "breath") {
      expect(path).toContain("qiWave");
      expect(report.rounds[path.indexOf("qiWave") - 1]?.move).toBe("guard");
    }
  }
  expect(paths.size).toBe(3);
});

it("药庄剑修神识由 8 练到 12 时，均衡与主修打法对灵草的取舍分开", () => {
  const ordinary = foundationCombatFixture("estate", "blade", "vial");
  const trained = trial("estate", "blade");
  const ordinaryPlan = runStyleDuel(ordinary, 2, "balanced").report;
  const balanced = runStyleDuel(trained, 2, "balanced").report;
  const style = runStyleDuel(trained, 2, "style").report;
  expect([ordinaryPlan.outcome, balanced.outcome, style.outcome]).toEqual(["win", "win", "win"]);
  expect([ordinaryPlan.herbs, balanced.herbs, style.herbs]).toEqual([0, 1, 0]);
  expect(balanced.rounds.map(round => round.id)).toContain("vialStream");
});

it("长春仍有八株库存，零额度不能用草，额度耗尽后不重置", () => {
  const start = foundationCombatFixture("salamander", "spring", "vial");
  for (const budget of [0, 1]) {
    const { report, state } = runStyleDuel(start, budget, "style");
    if (process.env.STYLE_DUEL_TRIALS) console.log(JSON.stringify(report));
    if (budget === 0) {
      expect(report.outcome).toBe("stop");
      expect(state.foundationJourney.duel?.turn).toBe(report.turns);
      expect(state.foundationJourney.duel?.hp).toBeGreaterThan(0);
    } else {
      expect(report.outcome).toBe("win");
      expect(report.rounds.map(round => round.id)).toContain("releaseEdge");
    }
    expect(report.herbs).toBe(budget);
    expect(state.herbs).toBe(8 - budget);
    expect(state.injury).toBe(start.injury);
  }
});

it("首合承伤恰好耗尽气势时，即使有草也停手，不提交命令", () => {
  const start = foundationCombatFixture("salamander", "breath", "vial");
  start.foundationJourney.duel!.hp = foundationTurn(start, "guard", "vialStream")!.incoming;
  expect(foundationTurn(start, "guard", "vialStream")!.outcome).toBe("loss");
  const { state, report } = runStyleDuel(start, 2, "style");
  expect(report).toMatchObject({ outcome: "stop", turns: 0, herbs: 0, healing: 0 });
  expect(state).toBe(start);
});

it("同一首合不因种子与后续护脉收益而改招，守后才兑现气刃差异", () => {
  const start = foundationCombatFixture("snow", "breath", "vial");
  const alternate = structuredClone(start);
  alternate.seed = 42;
  alternate.secretPact.manual = true;
  const normal = runStyleDuel(start, 0, "style").report.rounds;
  const enhanced = runStyleDuel(alternate, 0, "style").report.rounds;
  expect(normal[0].move).toBe("guard");
  expect(enhanced[0]).toEqual(normal[0]);
  expect(normal[1].id).toBe("qiWave");
  expect(enhanced[1].id).toBe("qiWave");
  expect(enhanced[1].damage).toBeGreaterThan(normal[1].damage);
});
