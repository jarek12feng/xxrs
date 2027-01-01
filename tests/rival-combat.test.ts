import { expect, it } from "vitest";
import { dispatch, validState, migrateSave } from "../src/core";
import { SAVE_VERSION } from "../src/save-version";
import { beforeCrossing } from "./legacy-world";
import { conclavePlayer } from "../tools/conclave-checkpoint";
import { conclaveRound } from "../src/conclave/rules";
import { openRival, rivalCast, rivalIntent, rivalStyles } from "../src/combat/rivals";
import { foundationCombatFixture } from "../tools/foundation-combat-fixture";
import { foundationTurn, rankConcession } from "../src/foundation-journey/combat";
import { simulateMove } from "../tools/foundation-tactics-audit";
import { combatExchange } from "../src/scene2d/combat/sequence";
import { readSigns, visibleCast } from "../src/combat/signs";
import { volumeStroke } from "../src/presentation/volume-rival";
import { opponents } from "../src/second-volume/opponents";

it("同门会与高境旧人按剧情持器，斗法、拆招与画面共用当合意图", () => {
  for (const [name, treasure, shape] of [
    ["罗砺", "赤葫双飞刀", "knives"], ["顾沧遥", "镇堤潮铃", "bell"],
    ["阙行舟", "双鸣剑", "star"], ["俞枭", "三纹逆水刀", "lines"],
    ["秦照晚", "听雪", "fire"], ["阮芷", "双芯灯", "lamp"],
    ["沈渡虚", "五桩界印", "gate"], ["苏婉宁", "照水盘", "mirror"],
    ["贺崇", "沉月剑", "moon"], ["纪闻霜", "照雪剑", "frost"],
    ["韩砺舟", "压浪铁镡", "surf"], ["叶问苓", "凝露盘", "dew"],
  ] as const) {
    const d = { ...openRival(SAVE_VERSION, name), hp: 100, enemy: 100, turn: 0 };
    const plan = rivalIntent(d, name, 100)!;
    expect(plan.style.artifact.name).toBe(treasure);
    expect(volumeStroke(name)).toBe(shape);
    expect(visibleCast(plan, true)).toBeUndefined();
    expect(visibleCast(plan, false)?.artifact).toBe("");
    if (name === "阙行舟") expect(plan.style.skills.every(s => !s.name.includes("刀"))).toBe(true);
  }
  for (const foe of Object.values(opponents).filter(e => e.kind === "human")) {
    expect(volumeStroke(foe.name)).toBeTruthy();
    expect(openRival(SAVE_VERSION, foe.name).rival).toBeDefined();
  }
  expect(volumeStroke("青衣人")).toBe("steps");
  expect(openRival(SAVE_VERSION, "青衣人")).toEqual({});
});

it("三纹燃尽只在有余力时祭刀，隐招和用尽次数都不提前显宝", () => {
  const name = "俞枭";
  const d = { ...openRival(SAVE_VERSION, name), hp: 100, enemy: 20, turn: 3 };
  const plan = rivalIntent(d, name, 100)!;
  expect(plan.skill.name).toBe("三纹燃尽");
  const cast = visibleCast(plan, false)!;
  expect(cast.artifact).toBe("三纹逆水刀");
  const read = (hidden: boolean) => readSigns("human", plan.skill.response, hidden,
    plan.skill.name, undefined, undefined, undefined, name, cast);
  expect(read(false).reading).toContain("逆水刀诀 · 祭起三纹逆水刀");
  expect(read(true).reading).toBe("气机未明");
  d.rival!.pools.uses = 0;
  expect(visibleCast(rivalIntent(d, name, 100), false)?.artifact).toBe("");
});

it("carries pools and repeated attacks through the real ranking turn and the route simulator", () => {
  const s = foundationCombatFixture("rank2", "blade", "sword");
  const turn = foundationTurn(s, "strike")!;
  const next = simulateMove(s, "strike")!;
  expect(next.foundationJourney.duel!.rival).toEqual(turn.battle.rival);
  const retaliation = foundationTurn(next, "guard")!;
  expect(retaliation.exchange.note).toContain("归雁环");
  expect(retaliation.battle.rival!.pools.uses).toBe(1);
  const low = next.foundationJourney.duel!;
  low.rival!.pools.playerMana = 0;
  expect(foundationTurn(next, "strike", "swordRush")).toBeNull();
  expect(foundationTurn(next, "guard")!.battle.rival!.pools.playerMana).toBe(1);
});
it("allows only cautious rank opponents to concede when spent and clearly outmatched", () => {
  const b = foundationCombatFixture("rank3", "spring", "vial").foundationJourney.duel!;
  Object.assign(b, { turn: 6, enemy: 10 });
  expect(rankConcession("rank3", b)).toBe(false);
  Object.assign(b.rival!.pools, { uses: 0, mana: 1 });
  expect(rankConcession("rank3", b)).toBe(true);
  expect(rankConcession("rank4", b)).toBe(true);
  expect(rankConcession("pactRival", b)).toBe(false);
  expect(rankConcession("rank3", { ...b, hp: 1 })).toBe(false);
});
it("reads a committed gathering stance, charges once and never spends the next command in advance", () => {
  const s = foundationCombatFixture("rank5", "blade", "sword");
  const turn = foundationTurn(s, "discern", "drawEdge")!;
  expect(turn.battle.rival).toMatchObject({ charging: true, pools: { playerMana: 5 } });
  Object.assign(s.foundationJourney.duel!, turn.battle, { effect: "discern" });
  const turns = (["guard", "strike", "discern"] as const).map((m) => foundationTurn(s, m)!);
  expect(turns.every((t) => t.exchange.intent === "禁灵")).toBe(true);
  expect(turns.find((t) => !t.exchange.correct)!.battle.rival!.pools.playerMana).toBe(5);
  expect(turns.find((t) => t.exchange.correct)!.battle.rival!.pools.playerMana).toBe(6);
  expect(turn.battle.rival!.pools.playerMana).toBe(5);
});
it("spends only available charges and rewards reading an actual finisher", () => {
  const s = foundationCombatFixture("rank2", "blade", "sword");
  const d = s.foundationJourney.duel!;
  d.turn = 3;
  d.effect = "guard";
  d.rival!.history = "dg";
  d.rival!.pools.focus = 2;
  const finish = foundationTurn(s, "guard")!;
  expect(finish.exchange.intent).toBe("双燕回锋");
  expect(finish.battle.rival!.pools.focus).toBe(0);
  expect(finish.battle.rival!.pools.mana).toBe(4);
  d.rival!.pools.focus = 0;
  const normal = foundationTurn(s, "guard")!;
  expect(finish.incoming).toBeGreaterThan(normal.incoming);
  d.rival!.history = "ss";
  d.effect = "strike";
  // A missed guard is already at the one-unit damage floor. Compare successful hits.
  const geared = foundationTurn(s, "discern")!;
  expect(geared.exchange.correct).toBe(true);
  d.rival!.pools.uses = 0;
  const spent = foundationTurn(s, "discern")!;
  expect(geared.damage).toBeLessThan(spent.damage);
  expect(spent.battle.rival!.pools.uses).toBe(0);
});
function situation(name: string) {
  return { hp: 100, enemy: 100, turn: 0, enemyScale: 100, ...openRival(SAVE_VERSION, name) };
}
it("selects the sword probe, stored sword, guard break, reversal, interruption and recovery from visible state", () => {
  const name = "纪闻霜",
    d = situation(name);
  const choose = () => rivalIntent(d, name, 100)!;
  expect(choose().tactic).toBe("probe");
  const memory = d.rival!;
  d.turn = 2;
  memory.history = "gg";
  expect(choose().tactic).toBe("pierce");
  memory.history = "ss";
  expect(choose().tactic).toBe("counter");
  memory.history = "ds";
  memory.pools.focus = rivalStyles[name].focus;
  expect(choose().tactic).toBe("finish");
  memory.pools.mana = 0;
  expect(choose().tactic).toBe("rest");
  memory.pools.mana = 4;
  memory.pools.focus = 0;
  expect(rivalIntent({ ...d, flow: "primed" }, name, 100)?.tactic).toBe("disrupt");
  d.enemy = 29;
  expect(choose().tactic).toBe("desperate");
  expect(rivalIntent(d, "顾沧遥", 100)?.tactic).toBe("shelter");
});
it("assigns individual techniques, treasure, motion and a zero-cost fallback to each opponent", () => {
  const profiles = Object.values(rivalStyles);
  expect(profiles.length).toBeGreaterThanOrEqual(20);
  for (const key of ["technique", "motion"] as const)
    expect(new Set(profiles.map((p) => p[key])).size).toBe(profiles.length);
  expect(new Set(profiles.map((p) => p.artifact.name)).size).toBe(profiles.length);
  for (const name of Object.keys(rivalStyles)) {
    const d = situation(name);
    d.rival!.pools.mana = 0;
    expect(rivalIntent(d, name, 100)?.skill.cost, name).toBe(0);
  }
  for (const name of ["祝庭","苏婉宁","叶照"]) {
    expect(openRival(168, name)).toEqual({});
    expect(openRival(169, name).rival?.history).toBe("");
  }
  expect(openRival(159, "罗砺")).toEqual({});
  expect(openRival(160, "踏罡彪")).toEqual({});
});
it("commits only the chosen round, preserves intent through animation, rejects forged pools and rejects v159 battles", () => {
  const player = conclavePlayer("spring");
  player.arrive();
  player.herbs(10);
  player.act({ kind: "contest" });
  const s = structuredClone(player.state),
    d = s.conclave.duel!;
  const before = structuredClone(s);
  const basic = conclaveRound(s, "strike")!;
  const cast = conclaveRound(s, "guard", true, "springBind")!;
  expect(cast.exchange.intent).toBeTruthy();
  expect(basic.exchange.intent).toBe(cast.exchange.intent);
  expect(s).toEqual(before);
  const cmd = {
    type: "conclave",
    action: { kind: "move", move: "guard", art: "springBind" },
    id: "rival",
  } as const;
  const next = dispatch(s, cmd),
    after = next.conclave.duel!;
  expect(after.rival).toEqual(cast.battle.rival);
  expect(after.rival!.pools.playerMana).toBe(4);
  expect(after.rival!.history).toBe("g");
  expect(validState(next)).toBe(true);
  expect(dispatch(JSON.parse(JSON.stringify(s)), cmd)).toEqual(next);
  const snap = {
    id: "a",
    player: 100,
    enemy: 90,
    enemyName: "顾沧遥",
    effect: "",
    turn: 0,
    rival: rivalCast(d, "顾沧遥", d.maxEnemy!),
  };
  expect(combatExchange(snap, { ...snap, turn: 1, rival: undefined })?.incomingRival?.skill.name).toBe(
    cast.exchange.intent,
  );
  expect(structuredClone(snap)).toEqual(snap);
  expect(() => migrateSave({ ...beforeCrossing(s), version: 159 })).toThrow();
  after.rival!.history = "s";
  expect(validState(next)).toBe(false);
  after.rival!.history = "g";
  after.rival!.pools.mana = 90;
  expect(validState(next)).toBe(false);
  const old = structuredClone(s);
  delete old.conclave.duel!.rival;
  expect(() => migrateSave({ ...beforeCrossing(old), version: 159 })).toThrow("原档未修改");
});
