import { withoutOriginRoad } from "./legacy-world";
import { riftImpact } from "../src/retreat-rift/gear-report";
import { wonder, hiddenCache, ventureTerms } from "../src/retreat-rift/wonders";
import { applyCombatArt, draw, type ArtContext } from "../src/combat";
import { practiceMusic } from "../src/presentation/practice-score";

import { it, expect } from "vitest";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { mistCheckpoint } from "../tools/mist-checkpoint";
import { conclaveCheckpoint } from "../tools/conclave-checkpoint";
import { outerSeaCheckpoint } from "../tools/outer-sea-checkpoint";
import { choices, tell } from "../src/retreat-rift/encounter";
import { opening, resume, type RiftAction } from "../src/retreat-rift/rules";
import { insightOf } from "../src/field-signs/signs";
import { materialStock } from "../src/economy/realm";
import late from "../docs/nascent-journey-20261120/normal-month3853.json";
let n = 0;
function command(s: State, step: Exclude<RiftAction["step"], "burn">) {
  const index = s.rift?.phase === "active" ? s.rift.path.length : 0;
  return { type: "rift", action: { step, index }, id: "rift-" + ++n } as const;
}
function act(s: State, step: Exclude<RiftAction["step"], "burn">) {
  const c = command(s, step),
    next = dispatch(s, c);
  expect(next, step).not.toBe(s);
  expect(validState(next)).toBe(true);
  expect(dispatch(next, c)).toBe(next);
  expect(next.month).toBe(s.month);
  return next;
}
function win(s: State) {
  for (let i = 0; i < 6; i++) {
    const { run } = resume(s)!;
    if (run.outcome === "win") return s;
    s = act(s, tell(run));
    expect(s.rift?.phase).toBe("active");
  }
  expect(resume(s)!.run.outcome).toBe("win");
  return s;
}
it("读档不重掷，开战后不能换装备或推进，旧存档不带异象和上回合", () => {
  const original = mistCheckpoint();
  const old = { ...withoutOriginRoad(original), version: 117 };
  expect(migrateSave(old)).toEqual(withoutOriginRoad(original));
  for (const step of ["take", "leave", "restore", "deeper", "tideCut", "invalid"])
    expect(dispatch(original, command(original, step as Exclude<RiftAction["step"], "burn">))).toBe(original);
  const c = command(original, "guard"),
    s = act(original, "guard");
  expect(s.seed).not.toBe(original.seed);
  expect(dispatch(s, c)).toBe(s);
  expect(dispatch(s, { id: "else", type: "advance", activity: "work", months: 1 })).toBe(s);
  expect(dispatch(s, { id: "swap", type: "equip", technique: "spring" })).toBe(s);
  const next = command(s, "discern");
  expect(dispatch(migrateSave(JSON.parse(JSON.stringify(s))), next)).toEqual(dispatch(s, next));
  expect(() => migrateSave({ ...withoutOriginRoad(s), version: 117 })).toThrow();
  for (const patch of [
    { mark: -1 },
    { signs: ["rain", "rain"] },
    { path: ["deeper"] },
    { initial: 0 },
    { path: ["invalid"] },
    { path: [] },
    { realm: 2 },
    { seed: 0 },
    { phase: "taken" },
  ]) {
    expect(validState({ ...s, rift: { ...s.rift, ...patch } })).toBe(false);
  }
  for (const block of [
    { status: "dead" },
    { status: "complete" },
    { injury: 1 },
    { pending: { kind: "relic" } },
  ]) {
    const input = { ...original, ...block } as State;
    expect(dispatch(input, c)).toBe(input);
  }
});
it("第一重可以见好就收，未过门槛不得重领，闭关后能再遇", () => {
  const s = mistCheckpoint(),
    first = win(s);
  expect(first.stones).toBe(s.stones);
  const taken = act(first, "take");
  expect(taken.foundationJourney.cultivation).toBe(s.foundationJourney.cultivation + 3);
  expect(taken.stones - s.stones).toBe(20);
  expect(opening(taken)).toBeUndefined();
  expect(dispatch(taken, command(taken, "take"))).toBe(taken);
  let next = taken;
  for (let i = 0; i < 8 && !opening(next); i++)
    next = dispatch(next, { type: "advance", activity: "cultivate", months: 60, id: "sit-" + i });
  expect(next.foundationJourney.cultivation).toBeGreaterThanOrEqual(39);
  expect(next.rift).toEqual(taken.rift);
  expect(opening(next)?.fresh).toBe(true);
});
it("失手耗草、受伤，静养后敌人不变；深入后撤离不带回灵石", () => {
  const s = mistCheckpoint();
  let a = s;
  for (let i = 0; i < 6 && a.rift?.phase !== "lost"; i++) a = act(a, "strike");
  expect(a.injury).toBe(1);
  expect(a.stones).toBe(s.stones);
  const back = dispatch(a, { type: "advance", activity: "rest", months: 1, id: "heal" });
  expect(back.injury).toBe(0);
  expect(opening(back)?.seed).toBe(opening(s)?.seed);
  const go = act(win(back), "deeper");
  expect(go.herbs).toBeLessThan(s.herbs);
  const out = act(go, "leave");
  expect([out.stones, out.herbs, out.injury, out.seed]).toEqual([s.stones, go.herbs, 0, back.seed]);
  expect(dispatch(out, command(out, "take"))).toBe(out);
});
it("三重尽破能补悟早期错过的机缘，随现有功法灵器触发，闭关不清空", () => {
  const s = mistCheckpoint(),
    second = win(act(win(s), "deeper"));
  const deep = act(second, "deeper");
  const ritual = act(second, "temper");
  expect(resume(deep)!.run.battle.rival?.pools).toMatchObject({ playerMana: 6, focus: 0 });
  expect(resume(ritual)!.run.battle.rival).toBeUndefined();
  expect(resume(migrateSave(JSON.parse(JSON.stringify(ritual))))!.run).toEqual(resume(ritual)!.run);
  const result = act(win(deep), "take");
  expect(result.foundationJourney.cultivation).toBe(15);
  expect(insightOf(result).root).toBe(1);
  expect(result.log[0].text).toContain("枯荣");
  expect(result.qiJourney.traces).toEqual(s.qiJourney.traces);
  const newer = dispatch(result, { type: "advance", activity: "cultivate", months: 24, id: "grow" });
  expect(insightOf(newer).root).toBe(1);
  const test = act({ ...newer, foundationJourney: { ...newer.foundationJourney, cultivation: 51 } }, "discern");
  expect(choices(test, resume(test)!.run).some((a) => a.name.includes("枯荣"))).toBe(true);
});
it("初结金丹尚未在外海古渡相识，读档收功将修行折为灵材，不提前开启外海进度", () => {
  const start = outerSeaCheckpoint("blade");
  expect(start.outerSea.met).toBe(false);
  const before = migrateSave(JSON.parse(JSON.stringify(win(start))));
  const result = act(before, "take");
  expect(result.outerSea).toEqual(start.outerSea);
  expect(materialStock(result, 2)).toBe(materialStock(start, 2) + 1);
  expect(result.log[0].text).toContain("余韵化草");
  expect(opening(result)).toBeUndefined();
});
it("金丹二重炼化奇遇可抬高第三重起手，折损额外收获", () => {
  const s = conclaveCheckpoint();
  const second = win(act(win(s), "deeper"));
  const plain = act(second, "deeper"),
    healed = act(second, "restore");
  expect(resume(healed)!.run.battle.hp).toBeGreaterThan(resume(plain)!.run.battle.hp);
  const a = act(win(plain), "take"),
    b = act(win(healed), "take");
  expect(a.stones > b.stones || a.herbs > b.herbs || materialStock(a, 2) > materialStock(b, 2)).toBe(true);
  expect(a.outerSea.cultivation).toBe(s.outerSea.cultivation + 30);
  expect(a.seed).toBe(b.seed);
});
it("元婴灵悟止于瓶颈，不能凭异象越过实证或攒下溢出", () => {
  const s = migrateSave(late);
  s.nascentJourney.growth.cultivation = 1198;
  s.nascentJourney.growth.remainder = 310;
  const a = act(win(s), "take");
  expect(a.nascentJourney.growth).toEqual({ ...s.nascentJourney.growth, cultivation: 1199, remainder: 0 });
  expect(materialStock(a, 3)).toBe(materialStock(s, 3) + 1);
  expect(validState(a)).toBe(true);
});
it("实际修行重新开境，三重悟分雨后下次守势可接回澜剑", () => {
  const start = migrateSave(late);
  const closed = dispatch(start, { type: "advance", activity: "cultivate", months: 120, id: "late-first" });
  const won = act(win(act(win(act(win(closed), "deeper")), "deeper")), "take");
  expect(insightOf(won).rain).toBe(1);
  expect(won.nascentJourney.growth).toMatchObject({ cultivation: 693, remainder: 960 });
  const before = dispatch(migrateSave(JSON.parse(JSON.stringify(won))), {
    type: "advance",
    activity: "cultivate",
    months: 262,
    id: "late-second",
  });
  expect(before.nascentJourney.growth).toMatchObject({ cultivation: 800, remainder: 856 });
  expect(opening(before)).toBeUndefined();
  const again = dispatch(before, { type: "advance", activity: "cultivate", months: 1, id: "late-reopen" });
  expect(again.nascentJourney.growth).toMatchObject({ cultivation: 801, remainder: 264 });
  const first = act(again, "guard");
  const answer = act(first, "swordRush");
  expect(resume(answer)!.run.line).toContain("回澜剑");
  expect(answer.herbs).toBe(0);
  expect(answer.seed).toBe(first.seed);
});
it("失败失去前层未收获的全部奖励，已用药草照扣", () => {
  const start = mistCheckpoint();
  let next = act(win(start), "deeper");
  for (let i = 0; i < 6 && next.rift?.phase === "active"; i++) next = act(next, "strike");
  expect(next.rift?.phase).toBe("lost");
  expect(next.injury).toBe(1);
  expect(next.stones).toBe(start.stones);
  expect(next.herbs).toBeLessThan(start.herbs);
  expect(next.foundationJourney.cultivation).toBe(start.foundationJourney.cultivation);
});

it("三境各有三处岔路和四种代价，取舍写进本趟招序，离开不领奇遇", () => {
  const scenes = new Set<string>();
  const risks = new Set<string>();
  for (const realm of [1, 2, 3] as const) {
    for (let seed = 1; seed <= 80; seed++) {
      const w = wonder(realm, draw(seed).seed);
      scenes.add(w.action);
      risks.add(w.risk);
    }
  }
  expect(scenes.size).toBe(9);
  expect(risks.size).toBe(4);
  const original = mistCheckpoint();
  for (let seed = 1; risks.size && seed <= 80; seed++) {
    const s = { ...original, seed };
    const { seed: roll } = opening(s)!;
    const before = win(s);
    const battle = resume(before)!.run.battle;
    const terms = ventureTerms(1, roll, battle.hp, battle.maxHp!, before.herbs);
    if (!risks.delete(terms.risk)) continue;
    expect(dispatch(s, command(s, "venture"))).toBe(s);
    expect(migrateSave({ ...withoutOriginRoad(before), version: 118 })).toEqual(withoutOriginRoad(before));
    const deeper = act(before, "deeper");
    const paid = act(before, "venture");
    expect(paid.seed).toBe(deeper.seed);
    expect(paid.herbs).toBe(before.herbs - terms.fee);
    expect(resume(paid)!.run.battle.hp).toBe(battle.hp - terms.toll);
    expect(resume(paid)!.run.limit).toBe(terms.limit);
    expect(resume(paid)!.run.enemy.attack).toBe(resume(deeper)!.run.enemy.attack + terms.force);
    expect(migrateSave(JSON.parse(JSON.stringify(paid)))).toEqual(paid);
    expect(() => migrateSave({ ...withoutOriginRoad(paid), version: 118 })).toThrow();
    expect(dispatch(paid, command(paid, "venture"))).toBe(paid);
    const out = act(paid, "leave");
    expect(out.treasures.rare).toBeUndefined();
    expect(out.herbs).toBe(paid.herbs);
    expect(opening(out)?.seed).toBe(roll);
  }
  expect(risks.size).toBe(0);
});

it("旧档自然涉险得古鉴，收功才结契，深入撤离无奖，换契不耗月也不重掷", () => {
  const s = migrateSave(late);
  const first = win(s);
  const second = win(act(first, "venture"));
  const held = resume(second)!;
  expect(hiddenCache(second, 3, held.seed).prize).toBe("mirror");
  expect(second.treasures.rare).toBeUndefined();
  const back = act(act(second, "deeper"), "leave");
  expect(back.treasures.rare).toBeUndefined();
  const claim = act(migrateSave(JSON.parse(JSON.stringify(second))), "take");
  expect(claim.log[0].text).toContain("灵器「含霜古鉴」");
  expect(claim.log[0].text).not.toContain("稀有");
  expect(claim.treasures.rare).toEqual({ found: ["mirror"], bonded: "mirror", misses: 0 });
  expect(() => migrateSave({ ...withoutOriginRoad(claim), version: 118 })).toThrow();
  const off = { type: "treasure", action: { kind: "bond", item: null }, id: "off" } as const;
  const disarmed = dispatch(claim, off);
  expect(disarmed.treasures.rare?.bonded).toBeNull();
  expect([disarmed.month, disarmed.seed]).toEqual([claim.month, claim.seed]);
  expect(dispatch(disarmed, { ...off, id: "fake", action: { kind: "bond", item: "bell" } })).toBe(disarmed);
  const on = dispatch(disarmed, { ...off, id: "on", action: { kind: "bond", item: "mirror" } });
  expect(on.treasures.rare).toEqual(claim.treasures.rare);
  const advance = dispatch(on, { type: "advance", activity: "cultivate", months: 265, id: "again" });
  expect(advance.nascentJourney.growth.cultivation - on.nascentJourney.growth.cultivation).toBe(108);
  const guarded = act(advance, "guard");
  expect(dispatch(guarded, off)).toBe(guarded);
  const answer = act(guarded, "pearlReflect");
  expect(resume(answer)!.run.line).toContain("含霜古鉴");
  const restored = migrateSave(JSON.parse(JSON.stringify(answer)));
  const impact = riftImpact(restored, resume(restored)!.run);
  expect(impact?.bond).toMatchObject({ name: "含霜古鉴", delta: { damage: 5000 } });
  expect(impact?.total.incoming).toBeLessThan(0);
  expect(restored).toEqual(answer);
  const plain = structuredClone(advance);
  plain.treasures.rare!.bonded = null;
  const without = act(act(plain, "guard"), "pearlReflect");
  expect(resume(without)!.run.battle.enemy - resume(answer)!.run.battle.enemy).toBe(5000);
  for (const bad of [
    { found: ["mirror", "mirror"] },
    { bonded: "lamp" },
    { misses: 3 },
    { found: ["fake"] },
    { extra: true },
  ])
    expect(
      validState({ ...claim, treasures: { ...claim.treasures, rare: { ...claim.treasures.rare, ...bad } } }),
    ).toBe(false);
});
it("涉险连续两次未获灵器后，第三次收功补齐未得灵器，不替换旧契", () => {
  const s = migrateSave(late);
  s.treasures.rare = { found: ["mirror", "lamp"], bonded: "lamp", misses: 2 };
  const claimed = act(win(act(win(s), "venture")), "take");
  expect(claimed.treasures.rare).toEqual({ found: ["mirror", "lamp", "bell"], bonded: "lamp", misses: 0 });
  expect(hiddenCache(claimed, 3, 3).prize).toBeUndefined();
});
it("三件契器各有触发招路，古鉴卸尽仍有寒芒，未接上时不生效", () => {
  const c: ArtContext = {
    main: "blade",
    mainActive: true,
    tools: ["sword", "vial"],
    previous: "guard",
    herbs: 2,
    opponent: "human",
    tell: "discern",
  };
  const cast = (rare: ArtContext["rare"], art: "swordRush" | "vialStream" | "pearlReflect", previous: string) =>
    applyCombatArt({ ...c, rare, previous }, art, 80, 10);
  expect(cast("lamp", "vialStream", "discern").healing).toBe(18);
  expect(cast("lamp", "vialStream", "strike").healing).toBe(10);
  expect(cast("bell", "swordRush", "guard").incoming).toBe(cast(undefined, "swordRush", "guard").incoming + 3);
  expect(cast("bell", "swordRush", "guard").damage).toBeGreaterThan(
    cast(undefined, "swordRush", "guard").damage,
  );
  expect(cast("mirror", "pearlReflect", "guard").damage).toBe(
    cast(undefined, "pearlReflect", "guard").damage + 5,
  );
});
it("阵影与异象按可见危局切乐", () => {
  const battle = { turn: 1, hp: 31, maxHp: 100, enemy: 20 };
  expect(practiceMusic({ battle, danger: false })).toBe("crossing-blades");
  expect(practiceMusic({ battle, danger: false, practice: true })).toBe("trade-moves");
  expect(practiceMusic({ battle, danger: true })).toBe("iron-pass");
  expect(practiceMusic({ battle: { ...battle, hp: 30 }, danger: false })).toBe("iron-pass");
});

it("初结金丹可引潮连破三重，涉险与旧档的普通深入不带潮力", () => {
  const start = outerSeaCheckpoint("blade");
  const first = win(start);
  const old = act(first, "deeper");
  expect(resume(migrateSave({ ...withoutOriginRoad(old), version: 119 }))!.run.undertow).toBe(false);
  if (dispatch(first, command(first, "venture")) !== first)
    expect(resume(act(first, "venture"))!.run.undertow).toBe(false);
  const second = act(first, "undertow");
  expect(second.seed).toBe(first.seed);
  expect(second.herbs).toBe(first.herbs);
  expect(() => migrateSave({ ...withoutOriginRoad(second), version: 119 })).toThrow();
  const once = act(second, tell(resume(second)!.run));
  const run = resume(once)!.run;
  expect(run.line).not.toContain("丹火回潮");
  const miss = act(once, tell(run) === "guard" ? "discern" : "guard");
  expect(resume(miss)!.run.parried).toBe(false);
  const twice = act(migrateSave(JSON.parse(JSON.stringify(once))), tell(run));
  expect(resume(twice)!.run.line).toContain("丹火回潮");
  const won = win(twice);
  expect(dispatch(won, command(won, "undertow"))).toBe(won);
  const third = act(won, "deeper");
  expect(resume(third)!.run.parried).toBe(false);
  expect(resume(third)!.run.undertow).toBe(true);
  expect(act(win(third), "take").rift?.phase).toBe("taken");
  const early = win(mistCheckpoint());
  expect(dispatch(early, command(early, "undertow"))).toBe(early);
});

it("引潮后炼化所得，第三重潮衣只抵一次失手，读档不再生", () => {
  const start = outerSeaCheckpoint("breath");
  const won = win(act(win(start), "undertow"));
  const third = act(won, "restore");
  expect(resume(third)!.run.tideWard).toBe(true);
  const first = act(third, tell(resume(third)!.run));
  expect(resume(first)!.run.tideWard).toBe(true);
  const failed = act(first, tell(resume(first)!.run) === "guard" ? "discern" : "guard");
  const reloaded = migrateSave(JSON.parse(JSON.stringify(failed)));
  expect(resume(reloaded)!.run.line).toContain("潮衣碎裂");
  expect(resume(reloaded)!.run.tideWard).toBe(false);
  expect(act(win(reloaded), "take").rift?.phase).toBe("taken");
});
