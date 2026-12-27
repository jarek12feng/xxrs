import { expect, it } from "vitest";
import { dispatch, migrateSave, validState } from "../src/core";
import { arenaArts, arenaPlan, arenaRound, duelIntent, turnPreview } from "../src/social";
import { qiPreview, qiEnemy } from "../src/qi-journey/rules";
import { qiBattleSnapshot } from "../src/qi-journey/battle-presentation";
import { arenaFixture } from "../tools/growth-balance";
import { qiBattleCheckpoint } from "../tools/early-combat-checkpoint";
import { draw } from "../src/combat/random";

it.each([
  ["横臂守辙", 0], ["疾步探锋", 1], ["双星照影", 2],
] as const)("试剑 · %s 同一来招驱动预告、逐合记忆、实扣与读档", (name, opponent) => {
  const s = arenaFixture("spring", 42, "vial", "herb", "low", opponent);
  expect(!!arenaPlan(s.social.arena.duel!)?.melee).toBe(opponent !== 2);
  const before = structuredClone(s);
  const preview = turnPreview(s, "endure", "springBind")!;
  expect(preview.note).toContain(name);
  const round = arenaRound(s, "endure", "springBind")!;
  expect(round.note).toBe(preview.note);
  expect(round.enemyLoss).toBeGreaterThanOrEqual(preview.forecast.enemyLoss[0]);
  expect(round.enemyLoss).toBeLessThanOrEqual(preview.forecast.enemyLoss[1]);
  expect(s).toEqual(before);
  const cmd = { id: "bind", type: "arenaTurn", stance: "endure", art: "springBind" } as const;
  const next = dispatch(s, cmd);
  expect(next).toEqual(dispatch(s, cmd));
  expect(next.month).toBe(s.month);
  expect(next.seed).toBe(draw(s.seed).seed);
  expect(next.herbs).toBe(s.herbs - 1);
  const d = next.social.arena.duel!;
  expect(d.rival).toMatchObject({history:"g", pools:{playerMana:4, focus:1, mana:s.social.arena.duel!.rival!.pools.mana-1}});
  expect(d.enemyHp).toBe(s.social.arena.duel!.enemyHp - round.enemyLoss);
  expect(d.hp).toBe(round.battle.hp);
  expect(d.log[0]).toContain(name);
  expect(migrateSave(JSON.parse(JSON.stringify(next)))).toEqual(next);
  d.rival!.history = "d";
  expect(validState(next)).toBe(false);
});

it("裴逐风第二剑耗尽剑势并动用剑穗，应招能卸劲，失手要承受连攻", () => {
  const start = arenaFixture("spring", 42, "vial", "herb", "low", 1);
  const s = dispatch(start,{ id:"first",type:"arenaTurn",stance:"endure" });
  const plan = arenaPlan(s.social.arena.duel!)!;
  expect(plan.invoke).toBe(true);
  expect(plan.skill.name).toBe("逐风连剑");
  const old = structuredClone(s);
  delete old.social.arena.duel!.rival;
  expect(turnPreview(s,"endure")!.incoming).toBe(turnPreview(old,"endure")!.incoming);
  expect(turnPreview(s,"break")!.incoming).toBeGreaterThan(turnPreview(old,"break")!.incoming);
  const second = arenaRound(s,"endure")!;
  expect(second.battle.rival?.pools).toMatchObject({ uses:0, focus:0, mana:2 });
  expect(second.note).toContain("追风剑穗已动用");
});

it("压境邱教习另使流光阵步，追击上合剑招，灵力不足时不可透支", () => {
  const s = arenaFixture("spring", 42, "vial", "herb", "low");
  const next = dispatch(s, { id:"strike", type:"arenaTurn", stance:"break" });
  expect(duelIntent(next)).toBe("endure");
  expect(turnPreview(next,"endure")?.note).toContain("移宫困敌");
  expect(turnPreview(next,"break")?.note).toContain("移宫困敌");
  const d = next.social.arena.duel!;
  d.rival!.pools.playerMana = 0;
  expect(arenaArts(next).find(a => a.id === "springBind")?.error).toContain("灵力不足");
  expect(turnPreview(next,"endure","springBind")).toBeNull();
  expect(dispatch(next, {id:"overdraw",type:"arenaTurn",stance:"endure",art:"springBind"})).toBe(next);
  expect(arenaRound(next,"endure")?.battle.rival?.pools.playerMana).toBe(1);
});

it("旧档不在试剑中途补造对手招式和记忆", () => {
  const s = arenaFixture("spring");
  delete s.social.arena.duel!.rival;
  const migrated = migrateSave({...s,version:163});
  expect(migrated.social.arena.duel?.rival).toBeUndefined();
  expect(turnPreview(migrated,"endure")?.note ?? "").not.toContain("灵力余量");
  expect(dispatch(migrated,{id:"legacy",type:"arenaTurn",stance:"endure"}).social.arena.duel).not.toHaveProperty("rival");
});

it.each([0,1])("宗门第 %i 场刀客能耗灵、破招鸣铃、存读并拒绝越界", gates => {
  const ready = dispatch(qiBattleCheckpoint(), { id:"leave",type:"qiJourney",action:"withdraw" });
  const q = ready.qiJourney;
  q.gates = gates;
  ready.qi = gates ? 240 : 120;
  q.preparations[gates]!.sect = 2;
  const s = dispatch(ready, { id:"start",type:"qiJourney",action:"prep:sect:trial" });
  expect(qiEnemy(s)?.name).toBe(gates ? "守帖刀客" : "试招刀客");
  const cast = qiBattleSnapshot(s)!.rival!;
  expect(cast.melee).toBe(true);
  expect(cast.style.motion).toBe(gates ? "twin" : "cleave");
  const preview = qiPreview(s, "guard")!;
  expect(preview.note).toContain(cast.skill.name);
  const next = dispatch(s, { id:"guard",type:"qiJourney",action:"guard" });
  expect(next.qiJourney.trialProgress).toBe(s.qiJourney.trialProgress + 1);
  const d = next.qiJourney.duel!;
  expect(d.rival).toMatchObject({history:"g", pools:{focus:1}});
  expect(migrateSave(JSON.parse(JSON.stringify(next)))).toEqual(next);
  expect(next.qiJourney.last).toContain("铜铃");
  let won = next;
  for (let i = 0; i < 4 && won.qiJourney.duel; i++) {
    const action = qiBattleSnapshot(won)!.tell!;
    won = dispatch(won, { id:"answer-"+i, type:"qiJourney", action });
  }
  expect(won.qiJourney.preparations[gates]!.sect).toBe(3);
  expect(won.qiJourney.last).toContain("试帖");
  expect(won.stones).toBe(s.stones + 8);
  expect(won.month).toBe(s.month);
  const old = structuredClone(next);
  delete old.qiJourney.duel!.rival;
  expect(qiBattleSnapshot(migrateSave({...old,version:163}))?.rival).toBeUndefined();
  d.rival!.pools.mana = 999;
  expect(validState(next)).toBe(false);
});
