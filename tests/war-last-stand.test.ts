import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import type { NascentJourneyMove } from "../src/nascent-journey/rules";
import { moves, warArtContext, warPosition, warRound, warTell } from "../src/nascent-journey/war/bout";
import { answerPressure, pressure } from "../src/nascent-journey/war/pressure";
import lamp from "../docs/nascent-completion-20261120/normal-lamp-complete.json";

it.each([
  ["he", "贺崇", "discern"],
  ["furnace", "顾沧遥", "discern"],
  ["valley", "纪闻霜", "strike"],
  ["siege", "沈渡虚", "discern"],
] as const)("%s 气势余三成半时随上一手换招，识破、卸力与失手分开结算", (field, name, againstGuard) => {
  const s = migrateSave(lamp);
  const battle = { turn: 3, hp: 85, enemy: 35 };
  const previous = ["guard", "discern", "strike"] as const;
  const cues = previous.map(move => pressure(s, field, battle, 100, 100, "guard", move));
  expect(cues[0]!.response).toBe(againstGuard);
  expect(new Set(cues.map(c => c.response)).size).toBe(3);
  expect(pressure(s, field, { ...battle, enemy: 36 }, 100, 100, "guard", "guard").broken).toBeUndefined();
  // A legacy save without stance history retains the ordinary response type.
  expect(pressure(s, field, battle, 100, 100, "strike").response).toBe("strike");
  for (const cue of cues) {
    expect(cue.sign).toContain(name);
    const hit = answerPressure(cue, cue.response, battle.turn)!;
    expect(hit.note).toBe(cue.broken);
    expect(hit.damage).toBeGreaterThan(0);
    expect(hit.incoming).toBeLessThan(0);
    const miss = answerPressure(cue, cue.response === "strike" ? "discern" : "strike", battle.turn)!;
    expect(miss.incoming).toBeGreaterThan(0);
    const brace = answerPressure(cue, "guard", battle.turn)!;
    if (cue.response !== "guard") {
      expect(brace.damage).toBeLessThan(hit.damage);
      expect(brace.incoming).toBeLessThan(miss.incoming);
    }
  }
});

it("余势不足时依旧优先处理三印和反扑", () => {
  const s = migrateSave(lamp);
  const clash = { hp: 35, enemy: 31, turn: 4 };
  const counter = pressure(s, "siege", clash, 100, 100, "guard", "guard");
  expect(counter.counter).toBe(true);
  expect(counter.broken).toBeUndefined();
  const seal = pressure(s, "siege", { ...clash, turn: 5 }, 100, 100, "guard", "guard");
  expect(seal.seal?.title).toBe("裂印");
  expect(seal.broken).toBeUndefined();
});

function act(s: State, kind: NascentJourneyMove) {
  const turn = s.nascentJourney.war?.fight?.battle.turn ?? 0;
  const next = dispatch(s, { type: "nascentJourney", action: { kind }, id: "last-" + turn + "-" + kind });
  expect(next, kind).not.toBe(s);
  return next;
}

it.each(["flyValley", "flyFurnace"] as const)("%s 低血预兆、招式预判、读档实战和致胜回执一致", site => {
  let s = migrateSave(lamp);
  for (const kind of ["returnHome", "visitFerry", "hearCouncil", "league", site, "raidSite"] as const)
    s = act(s, kind);
  for (let i = 0; i < 3; i++)
    s = act(s, moves[warPosition(s)!.enemy.pressure!.response]);
  const saved = JSON.stringify(s);
  const current = warPosition(s)!.enemy;
  const cue = current.pressure!;
  expect(cue.broken).toBeTruthy();
  expect(warTell(s)).toContain(cue.sign);
  expect(warTell(s)).not.toContain(cue.broken);
  expect(warArtContext(s)?.tell).toBe(cue.response);
  expect(current.pattern).toEqual([cue.response]);
  const forecast = warRound(s, cue.response)!;
  expect(forecast.exchange.correct).toBe(true);
  expect(forecast.outcome).toBe("win");
  expect(forecast.incoming).toBe(0);
  expect(warRound(s, "guard")!.exchange.correct).toBe(false);
  expect(JSON.stringify(s)).toBe(saved);
  const resume = migrateSave(JSON.parse(saved));
  expect(warTell(resume)).toBe(warTell(s));
  const won = act(resume, moves[cue.response]);
  expect(won).toEqual(act(s, moves[cue.response]));
  expect(won.nascentJourney.note).toContain(cue.broken);
  expect(won.nascentJourney.war?.fight).toBeUndefined();
  expect([won.month, won.herbs, won.seed]).toEqual([s.month, s.herbs, s.seed]);
  expect(validState(won)).toBe(true);
});
