import { beforeInsights } from "./before-atlas";
import { trialWard } from "../src/high-realms/ordeals";
import { resonate } from "../src/equipment/resonance";
import type { CombatAdjustment } from "../src/combat";
import { beforeAll, expect, it } from "vitest";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { journey } from "../docs/verification/second-volume-1228/play";
import { run } from "../docs/verification/high-1229/play";
import { view } from "../src/second-volume/rules";
import { highView } from "../src/high-realms/rules";
import { readiness } from "../src/combat/game";
import { readSigns, trialBeat, trialExchange, vesselResponse } from "../src/combat";
import { goldenChance } from "../src/progression/breakthrough";
import { realmPressure } from "../src/realm-pressure";

const at: Record<string, State> = {};
beforeAll(() => {
  journey("blade", 56231, "friend", (s) => {
    if (s.ascension?.step === 2) at.core ??= s;
  });
  run(
    "blade",
    56231,
    "friend",
    (s) => {
      const d = s.high!.duel;
      if (d && !d.turn) at[d.source] ??= s;
      if (!d) at["before-" + s.high!.scene] ??= s;
    },
    { ford: ["sail"], north: ["north"] },
  );
});
function play(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  const next = dispatch(s, {
    id: "power-" + step,
    type: "volume",
    step,
    action,
  });
  expect(next).not.toBe(s);
  expect(validState(next)).toBe(true);
  return migrateSave(JSON.parse(JSON.stringify(next)))!;
}
it("同一身行装只改修为，每次小境界都有破敌收益", () => {
  const s = structuredClone(at.core!);
  s.realm = 0;
  const power = [0, 120, 240, 360].map((qi) => readiness({ ...s, qi }).damage);
  expect(power.slice(1).map((n, i) => n - power[i]!)).toEqual([2, 2, 2]);
  const soul = structuredClone(at.north!);
  const strength = [0, 600, 1200, 2400].map((n) => {
    soul.high!.power = n;
    return readiness(soul);
  });
  for (let i = 1; i < 4; i++) {
    expect(strength[i]!.damage).toBeGreaterThan(strength[i - 1]!.damage);
    expect(strength[i]!.armor).toBeGreaterThan(strength[i - 1]!.armor);
  }
});
it("丹气外泄收、内裂分，读对可清逆流，护持能挽救失手", () => {
  for (const seed of [12, 14]) {
    const s = structuredClone(at.core!);
    s.birthSeed = seed;
    const out = view(s).frame.story.includes("外泄");
    const right = play(s, out ? "method" : "split");
    const wrong = play(s, out ? "split" : "method");
    expect(right.seed).toBe(s.seed);
    expect(right.goldenCore.pills).toBe(s.goldenCore.pills);
    expect(goldenChance(right)).toBeGreaterThan(goldenChance(wrong));
    expect(wrong.ascension!.strain - right.ascension!.strain).toBeGreaterThan(
      0,
    );
    expect(
      play(
        migrateSave(JSON.parse(JSON.stringify(s)))!,
        out ? "split" : "method",
      ),
    ).toEqual(wrong);
  }
});
it("北台金丹对元婴按双方单位交手，v191在战者沿用原上限", () => {
  const s = at.north!,
    d = s.high!.duel!;
  expect(d).toMatchObject({
    combatScale: 1000,
    enemyScale: 100,
    maxEnemy: 54200,
  });
  expect(play(s, "strike").high!.duel).toBeNull();
  const prior = structuredClone(s);
  const old = prior.high!.duel!;
  old.enemyScale = 1000;
  old.maxEnemy = old.enemy = 542000;
  const loaded = migrateSave({ ...beforeInsights(prior), version: 191 })!;
  expect(loaded.high!.duel).toEqual(old);
  expect(play(loaded, "guard").high!.duel!.enemyScale).toBe(1000);
  expect(() => migrateSave({ ...s, version: 191 })).toThrow();
  old.maxEnemy = 542001;
  expect(validState(prior)).toBe(false);
});
it("问心只说旧事，三雷招解按需展开，暗招不会被提示泄露", () => {
  const s = at["before-heart"]!;
  const before = structuredClone(s);
  const { frame, list } = highView(s);
  expect(frame.story).not.toMatch(/先守势化劲|虚雷入心|雷锁收紧/);
  expect(frame.reading).toMatch(/首雷 丹纹张开.*次雷 虚雷入心.*末雷 雷锁收紧/);
  expect(list.find(a => a.id === "break")?.hint).toContain("耗凝婴丹");
  expect(s).toEqual(before);
  expect(readSigns("human", "guard", true)).toEqual(readSigns("human", "strike", true));
  const seals = structuredClone(at.seals!);
  seals.high!.duel!.roll = 0;
  expect(highView(seals).frame.tell).toContain("气机未明");
  expect(highView(seals).list.some(a => a.advice?.includes("破招"))).toBe(false);
  seals.high!.focus = 1;
  const moves = highView(seals).list;
  expect(moves.some(a => a.advice?.includes("破招"))).toBe(true);
  expect(moves.some(a => a.hint.includes("破招"))).toBe(false);
});
it("试雷亮出先手，照势反制，推演逐雷消耗，复读不重掷", () => {
  const s = structuredClone(at.storm1!);
  s.high!.focus = 4;
  expect(highView(s).frame.tell).toContain("丹纹张开");
  expect(highView(s).frame.tell).not.toContain("先守势化劲再破绽反击");
  expect(highView(s).frame.reading).toContain("先守势化劲再破绽反击");
  const guarded = play(s, "guard");
  const choices = highView(guarded).list;
  expect(choices.some(a => /反制|失守/.test(a.hint))).toBe(false);
  expect(choices.find(a => a.id === "strike")?.advice).toContain("丹纹张开·反制");
  const counter = play(guarded, "strike");
  expect(counter.qiJourney.volume!.last).toContain("丹纹张开·反制");
  expect(play(guarded, "strike")).toEqual(counter);
  expect(counter.high!.duel).toBeTruthy();
  expect(counter.qiJourney.volume!.last).toContain("只卸正招");
  let next = play(guarded, guarded.high!.duel!.roll < 50 ? "wardLeft" : "wardRight");
  while (next.high!.duel) next = play(next, "auto");
  expect(next.high!.scene).toBe("storm2");
  expect(next.high!.focus).toBe(3);
  expect(play(next, "storm2").high!.duel!.hp).toBe(next.high!.residual);
});
it("越阶不能靠败次抵消，推演抵一阶，不跨大境界", () => {
  const s = structuredClone(at.champion!);
  s.journey.equipped = null;
  s.high!.tries = 4;
  s.high!.focus = 0;
  const foe = { realm: 2 as const, stage: 2 };
  expect(realmPressure(s, foe).uncovered).toBe(1);
  s.high!.focus = 2;
  expect(realmPressure(s, foe).uncovered).toBe(0);
  expect(realmPressure(s, { realm: 3, stage: 0 }).uncovered).toBe(4);
});
it("剑截蓄势、印卸正击、珠惧重击，灵宝与通天灵宝各有天关反制", () => {
  const c = {
    previous: "discern",
    tell: "strike" as const,
    tools: ["tideBlade" as const],
  };
  expect(vesselResponse(c, "strike", undefined, true)?.interrupt).toBe(true);
  expect(vesselResponse(c, "strike", undefined, false)?.interrupt).toBe(false);
  expect(
    vesselResponse({ ...c, tools: [] }, "strike", undefined, true),
  ).toBeUndefined();
  expect(
    vesselResponse(
      { ...c, tell: "guard", tools: ["tideSeal"] },
      "guard",
      undefined,
      false,
    )!.incoming,
  ).toBeLessThan(0);
  expect(
    vesselResponse(
      { ...c, tell: "guard", tools: ["spiritPearl"] },
      "discern",
      "pearlReflect",
      false,
    )!.incoming,
  ).toBeGreaterThan(0);
  expect(
    trialExchange(
      trialBeat("protect", 1),
      "strike",
      "guard",
      undefined,
      0,
      "jade",
    )?.note,
  ).toBe("山河砚封雷");
  expect(
    trialExchange(
      trialBeat("split", 1),
      "discern",
      "strike",
      undefined,
      0,
      "sky",
    )?.note,
  ).toBe("太虚梭贯隙");
});

it("逆流能凭功底、推演、研修或御器化解，重复败阵不能换取定脉", () => {
  const s = structuredClone(at.seals!);
  s.high!.focus = 0;
  s.high!.tries = 8;
  s.mastery = 2;
  s.growth.training.blade = 1;
  s.estate!.art = 0;
  delete s.estate!.forge;
  delete s.treasures.ascendant;
  expect(trialWard(s, "seals")).toBeNull();
  expect(trialWard(s, "storm2")).toBeUndefined();
  expect(trialWard({ ...s, mastery: 6 }, "storm1")).toBe("功底定脉");
  s.high!.focus = 1;
  expect(trialWard(s, "seals")).toBe("推演定脉");
  s.high!.focus = 0;
  s.growth.training.blade = 2;
  expect(trialWard(s, "storm1")).toBe("功底定脉");
  s.growth.training.blade = 1;
  s.estate!.art = 1;
  s.conclave.method = "inherit";
  s.outerSea.method = "continue";
  expect(trialWard(s, "split")).toBe("心法定脉");
  s.outerSea.method = "clear";
  expect(trialWard(s, "split")).toBeNull();
  s.treasures.ascendant = { active: "jade", won: ["jade"] };
  expect(trialWard(s, "split")).toBe("御器定脉");
});

it("导流只在蓄势时出现，征兆可读，误判反噬，自动不替玩家押招", () => {
  for (const roll of [10, 80]) {
    const s = structuredClone(at.storm1!);
    s.high!.duel!.roll = roll;
    const saved = structuredClone(s);
    const p = highView(s);
    const scatter = p.frame.tell.includes("灵息四散");
    expect(scatter).toBe(roll === 10);
    const good = scatter ? "gatherFlow" : "ventFlow";
    const bad = scatter ? "ventFlow" : "gatherFlow";
    expect(p.list.find((a) => a.id === "auto")?.hint).toContain("不导流");
    expect(s).toEqual(saved);
    const n = play(s, good),
      miss = play(s, bad);
    expect(play(migrateSave(JSON.parse(JSON.stringify(s)))!, good)).toEqual(n);
    expect(n.seed).toBe(miss.seed);
    expect(n.month).toBe(s.month);
    expect(n.herbs).toBe(s.herbs);
    expect(n.high!.duel!.effect).toBe("guard");
    expect(n.high!.duel!.hp).toBeGreaterThan(miss.high!.duel?.hp ?? 0);
    expect(miss.qiJourney.volume!.last).toContain(
      scatter ? "气散难继" : "逆流冲心",
    );
    expect(highView(n).list.some((a) => a.id === good || a.id === bad)).toBe(
      false,
    );
    expect(play(n, "strike").qiJourney.volume!.last).toContain("丹纹张开·反制");
    expect(play(s, "auto").qiJourney.volume!.last).not.toMatch(
      /收息归脉|分流走脉/,
    );
  }
});

it("六印先辨影才可截印，误截仍拆正招，重载不换落点，自动不替人押注", () => {
  const first = at.seals!;
  const waiting = play(first, "discern");
  // 两边均能接完这一合，单独比较原有六印反制。
  waiting.high!.duel!.roll = 23;
  const options = highView(waiting).list.filter(a=>a.id.startsWith("ward"));
  expect(options).toHaveLength(2);
  const target = options.find(a=>a.text.includes("消融"))!;
  const feint = options.find(a=>a.text.includes("凝结"))!;
  const right = play(waiting, target.id);
  const wrong = play(waiting, feint.id);
  expect(play(migrateSave(JSON.parse(JSON.stringify(waiting)))!,target.id)).toEqual(right);
  expect(right.qiJourney.volume!.last).toContain("听松追剑");
  expect(wrong.qiJourney.volume!.last).toContain("误中虚影");
  expect(wrong.qiJourney.volume!.last).not.toMatch(/六印合围·失守|六印合围·反制/);
  expect(right.high!.duel!.enemy).toBeLessThan(wrong.high!.duel!.enemy);
  expect([right.seed, right.month, right.herbs]).toEqual([wrong.seed, waiting.month, waiting.herbs]);
  expect(highView(right).frame.tell).toContain("守势化劲可散余劲");
  expect(dispatch(waiting,{type:"volume",id:"wait",action:"auto",step:waiting.qiJourney.volume!.step})).toBe(waiting);
  for (const s of [first, right]) {
    expect(dispatch(s,{ type:"volume",id:"no-target",step:s.qiJourney.volume!.step,action:target.id })).toBe(s);
  }
});

it("沉钟已开战的旧档保留原上限，拒绝相差一点的伪上限", () => {
  const s = structuredClone(at.bell!);
  const d = s.high!.duel!;
  expect(d.maxEnemy).toBe(367 * d.enemyScale!);
  d.enemy = d.maxEnemy = 460 * d.enemyScale!;
  const restored = migrateSave(JSON.parse(JSON.stringify(s)))!;
  expect(play(restored,"guard").high!.duel!.maxEnemy).toBe(d.maxEnemy);
  d.maxEnemy++;
  expect(validState(s)).toBe(false);
});

it("四阶首合随主修起势，预览不落账，三阶和停用时不能冒领", () => {
  for (const main of ["blade", "breath", "spring"] as const) {
    const s = structuredClone(at.storm1!);
    s.journey.main = main;
    s.conclave.method = "inherit";
    s.outerSea.method = "continue";
    const a = s.estate!;
    const cue = { blade: "双剑入鞘", breath: "归元起阵", spring: "春种护脉" }[
      main
    ];
    const preview = () => {
      const list: CombatAdjustment[] = [];
      const before = structuredClone(a.history);
      const next = resonate(s, "strike", "strike", list);
      expect(a.history).toEqual(before);
      return { next, notes: list.map((e) => e.note) };
    };
    a.art = 3;
    expect(preview().notes).not.toContain(cue);
    a.art = 4;
    const active = preview();
    expect(active.notes).toContain(cue);
    if (main === "blade") expect(active.notes).toContain("万剑归一");
    if (main === "breath") expect(active.next?.pulse).toBe(1);
    if (main === "spring") expect(active.notes).toContain("春雷破土");
    s.outerSea.method = "clear";
    expect(preview().notes).not.toContain(cue);
  }
});

it("三雷各有失手代价，借雷须蓄势、实持相配的灵器、启用主修，自动不替人押注", () => {
  const penalties = ["丹裂反震", "错认虚身", "雷锁缠身"];
  for (const n of [1, 2, 3]) {
    const name = "storm" + n;
    const s = structuredClone(at[name]!);
    const beat = trialBeat(name, 0)!;
    expect(
      trialExchange(trialBeat(name, 1), "", beat.prepare, undefined, 0)?.note,
    ).toContain(penalties[n - 1]);
    expect(highView(s).frame.title).toContain(["裂丹", "守神", "出窍"][n - 1]);
    expect(s.journey.equipped).toBe("sword");
    s.qiJourney.traces = ["bladeChip"];
    expect(validState(s)).toBe(true);
    const has = (t: State) =>
      highView(t).list.some((a) => a.id === "thunderLeft");
    expect(has(s)).toBe(false);
    const ready = play(s, s.high!.duel!.roll < 50 ? "gatherFlow" : "ventFlow");
    expect(has(ready)).toBe(true);
    const counter = play(ready, beat.answer);
    const left = ready.high!.duel!.roll < 50;
    const drawn = play(ready, left ? "thunderLeft" : "thunderRight");
    const wrong = play(ready, left ? "thunderRight" : "thunderLeft");
    expect(wrong.qiJourney.volume!.last).toContain("失守");
    expect(wrong.seed).toBe(drawn.seed);
    expect(highView(ready).frame.tell).toContain("错引");
    const stored = migrateSave(JSON.parse(JSON.stringify(ready)));
    expect(play(stored, left ? "thunderLeft" : "thunderRight")).toEqual(drawn);
    const fork = highView(ready).list.filter((a) => a.id.startsWith("thunder"));
    expect(fork).toHaveLength(2);
    expect(fork[0]!.hint).toBe(fork[1]!.hint);
    expect(drawn.qiJourney.volume!.last).toContain("借雷入剑 · 孤锋");
    expect([drawn.seed, drawn.month, drawn.herbs]).toEqual([
      counter.seed,
      counter.month,
      counter.herbs,
    ]);
    expect(dispatch(ready,{type:"volume",id:"hold",action:"auto",step:ready.qiJourney.volume!.step})).toBe(ready);
    const noForm = structuredClone(ready);
    noForm.journey.equipped = null;
    expect(has(noForm)).toBe(false);
    noForm.journey.equipped = "sword";
    delete noForm.qiJourney.traces;
    expect(has(noForm)).toBe(false);
    noForm.qiJourney.traces = ["bladeChip"];
    noForm.outerSea.method = "clear";
    expect(has(noForm)).toBe(false);
  }
});
