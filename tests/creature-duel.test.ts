import { expect, it } from "vitest";
import { migrateSave, validState } from "../src/core";
import { openRival, rivalIntent, rivalCast, validRival } from "../src/combat/rivals";
import { creatures, echoCreature, echoNames } from "../src/combat/creatures";
import { spar, sparTurn } from "../src/combat/spar";
import { contestCheckpoint } from "../tools/sect-contest-checkpoint";
import { expeditionSession } from "../tools/expedition-simulation";
import { foundationStep } from "../tools/foundation-playthrough";
import { qiEnemy, qiRound } from "../src/qi-journey/rules";
it("only opens registered nonhumans on fresh battles, keeping old progress intact", () => {
  for (const [name, style] of Object.entries(creatures)) {
    expect(openRival(162, name)).toEqual({});
    const d = { hp: 70, enemy: 70, turn: 0, ...openRival(163, name) };
    expect(d.rival?.pools.mana).toBe(style.mana);
    expect(validRival(163, d, name)).toBe(true);
    expect(validRival(162, d, name)).toBe(false);
    expect(rivalCast(d, name, 70)?.style.motion).toBe(style.motion);
    expect(validRival(163, d, "古道归流阵")).toBe(false);
  }
});
it.each(echoNames)("%s can spend a full charge, replenish energy and react at low vigor", (name) => {
  const s = contestCheckpoint(false, "blade");
  const p = spar(s, echoCreature(name, 1));
  const d = p.battle;
  d.turn = 2;
  d.rival.history = "gd";
  d.rival.pools.focus = 2;
  const burst = sparTurn(s, p, "guard")!;
  expect(burst.battle.rival!.pools.focus).toBe(0);
  expect(burst.battle.rival!.pools.mana).toBe(d.rival.pools.mana - 2);
  expect(burst.battle.rival!.pools.uses).toBe(name === "巡廊石傀" ? 0 : 1);
  d.rival.pools.mana = 1;
  const rest = sparTurn(s, p, "strike")!;
  expect(rest.battle.rival!.pools.mana).toBeGreaterThan(1);
  expect(rest.battle.rival!.pools.focus).toBe(2);
  d.enemy = Math.ceil(d.maxEnemy! / 4);
  d.rival.pools.mana = 3;
  const reply = rivalIntent(d, name, d.maxEnemy!, p.enemy)!;
  expect(reply.tactic).toBe(name === "巡廊石傀" ? "finish" : name === "荒冢符尸" ? "shelter" : "desperate");
  expect(reply.invoke).toBe(true);
  expect(sparTurn(s, p, "strike")!.battle.rival!.pools.uses).toBe(0);
});
it("distinguishes guard-breaking beasts, sealing puppets and life-draining corpses", () => {
  const s = contestCheckpoint(false, "blade");
  for (const [name, history, tactic] of [
    ["赤背岩獾", "gg", "pierce"],
    ["巡廊石傀", "ss", "counter"],
    ["荒冢符尸", "dd", "build"],
  ] as const) {
    const enemy = echoCreature(name, 1),
      p = spar(s, enemy),
      d = p.battle;
    d.turn = 2;
    d.rival.history = history;
    const intent = rivalIntent(d, name, d.maxEnemy!, enemy)!;
    expect(intent.tactic).toBe(tactic);
    const answer = sparTurn(s, p, intent.skill.response)!;
    const miss = sparTurn(s, p, intent.skill.response === "guard" ? "strike" : "guard")!;
    expect(miss.exchange.intent).toBe(answer.exchange.intent);
    expect(miss.battle.rival!.pools.mana).toBeLessThan(d.rival.pools.mana);
    if (name === "荒冢符尸") {
      expect(miss.exchange.note).toContain("汲回");
      expect(answer.exchange.note).not.toContain("汲回");
      d.enemy = 1;
      expect(sparTurn(s, p, "strike")!.battle.enemy).toBe(0);
    }
    d.rival.pools.mana = 0;
    expect(rivalIntent(d, name, d.maxEnemy!, enemy)?.tactic).toBe("rest");
  }
});
it.each(["妖兽", "傀儡"])("round-trips %s and matches the committed exchange with its preview", (kind) => {
  const p = expeditionSession();
  for (let i = 0; i < 400 && (!p.state.qiJourney.duel || qiEnemy(p.state)?.kind !== kind); i++)
    p.send(foundationStep(p.state));
  const initial = p.state;
  expect(qiEnemy(initial)?.kind).toBe(kind);
  expect(initial.qiJourney.duel!.rival?.history).toBe("");
  const turn = qiRound(initial, "guard")!;
  p.send({ type: "qiJourney", action: "guard" });
  expect(p.state.qiJourney.duel!.rival).toEqual(turn.battle.rival);
  const loaded = migrateSave(JSON.parse(JSON.stringify(p.state)));
  expect(qiRound(loaded, "strike")).toEqual(qiRound(p.state, "strike"));
  loaded.qiJourney.duel!.rival!.pools.uses = 99;
  expect(validState(loaded)).toBe(false);
  const legacy = structuredClone(initial);
  delete legacy.qiJourney.duel!.rival;
  expect(qiRound(migrateSave({ ...legacy, version: 162 }), "guard")!.battle.rival).toBeUndefined();
});
