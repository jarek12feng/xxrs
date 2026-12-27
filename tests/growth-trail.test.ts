import { conclaveRound } from "../src/conclave/rules";
import { replyTell } from "../src/combat";
import { varyRecordedRows } from "../tools/foundation-route-update";
import { thunderRound } from "../src/nascent-soul/thunder";
import { resume, spoils } from "../src/retreat-rift/rules";
import { choices, stroke } from "../src/retreat-rift/encounter";

import { swordExchange } from "../src/nascent-journey/sword-exchange";
import { startBattle, type Move } from "../src/combat";
import { readiness } from "../src/combat/game";
import { readFileSync } from "node:fs";
import { expect, it, beforeAll } from "vitest";
import {
  createGame,
  dispatch,
  validState,
  migrateSave,
  type Intent,
  type State,
} from "../src/core";
import { qiRound } from "../src/qi-journey/rules";
import { foundationExchange } from "../src/foundation-journey/combat";
import { lizhaoArts, lizhaoTell, lizhaoRound } from "../src/lizhao/combat";
import { tideStudy } from "../src/conclave/tide-study";
import { beforeCrossing } from "./legacy-world";
import { inheritedTurn } from "../src/techniques/continuity";
import { hiddenSite } from "../src/progression/hidden-sites";
import { equipmentChangeError, equipmentControl } from "../src/equipment";
import { dutyTerms } from "../src/preparation-rates";
import { methodQuote } from "../src/techniques";

const tape: {
  intent: Intent;
  id: string;
  month: number;
  seed: number;
  stones: number;
  herbs: number;
  status: string;
  realm: number;
}[] = varyRecordedRows(
  readFileSync("docs/verification/growth-1225/play.jsonl", "utf8")
    .trim()
    .split("\n")
    .map((row) => JSON.parse(row)),
);
const saved = new Map<number, State>();
const at = (i: number) => structuredClone(saved.get(i)!);
beforeAll(() => {
  let s = createGame("沈行舟", "sword", 127, "perceptive", "male");
  for (const [
    i,
    { intent, id, month, seed, stones, herbs, status, realm },
  ] of tape.entries()) {
    if (
      [
        94, 95, 98, 99, 210, 371, 372, 377, 381, 384, 401, 411, 419, 427, 438,
        469, 476, 492, 493, 495, 551, 591, 606, 607,
      ].includes(i)
    )
      saved.set(i, s);
    const n = dispatch(s, { ...intent, id });
    // 以老录像的逐步账目为基准。两处散石各少 8、10。先做十一月短工再买药，
    // 入府前的半年劳作改为一月送药，合计多挣 19，结余比旧录像多 1。
    const earlyWork = i === 108 ? 11 : i > 108 && i < 132 ? 5 : 0;
    const balance = i < 105 ? 0 : i < 108 ? -8 : i === 108 ? 55 : i < 132 ? 17 : i < 144 ? 11 : 1;
    if (
      n === s ||
      !validState(n) ||
      n.month !== month + earlyWork ||
      n.seed !== seed ||
      n.stones !== stones + balance ||
      n.herbs !== herbs - (i === 108 ? 4 : 0) ||
      n.status !== status ||
      n.realm !== realm
    )
      throw Error("录像分歧 " + i);
    s = n;
  }
  expect(s.nascentJourney.ending.outcome).toBe("ascend");
  expect(migrateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
}, 15000);
it("炼气误追虚招与过泉借力，v149 在战旧档不追补新敌招", () => {
  const s = at(95);
  const miss = qiRound(s, "guard")!,
    hit = qiRound(s, "discern")!;
  expect(miss.damage).toBe(1);
  expect(hit.damage).toBeGreaterThan(miss.damage);
  expect(hit.incoming).toBeLessThan(miss.incoming);
  const old = { ...s, version: 149 };
  delete old.qiJourney.duel!.rival;
  expect(() => migrateSave(old)).toThrow();
  delete old.qiJourney.duel!.readStep;
  const loaded = migrateSave(old);
  expect(loaded.qiJourney.duel).toEqual(old.qiJourney.duel);
  expect(miss.exchange.note).toContain("刀客翻腕截脉");
  expect(qiRound(loaded, "guard")!.exchange.note).not.toContain("刀客翻腕截脉");
  const q = qiRound(at(99), "strike")!;
  expect(q.incoming).toBe(0);
  expect(q.exchange.note).toContain("回辙劲");
});
it("早年所学续到筑基，金丹以后换成云游所悟，主修暂歇时不借招", () => {
  const s = at(210);
  const r = foundationExchange(s, "strike", "swordRush")!;
  expect(r.imprintName).toBe("回辙劲");
  s.qiJourney.preparations[0]!.sect = 0;
  expect(r.damage - foundationExchange(s, "strike", "swordRush")!.damage).toBe(
    60,
  );
  const gold = at(495);
  const move = () => lizhaoRound(gold, "strike", "swordRush")!;
  const goldHit = move();
  expect(goldHit.exchange.note).toContain("逆潮剑，伤害 +1200");
  expect(goldHit.exchange.note).not.toContain("回辙劲");
  gold.tideStudy!.lessons = ["core", "core", "core"];
  expect(goldHit.damage).toBeGreaterThan(move().damage);
  expect(move().exchange.imprintName).toBeUndefined();
  const late = at(591);
  expect(late.realm).toBe(3);
  expect(inheritedTurn(late, "guard", "strike", "swordRush")?.damage).toBe(12);
  expect(inheritedTurn(late, "strike", "strike", "swordRush")).toBeUndefined();
  const clash = (state: State) =>
    swordExchange(
      state,
      {
        ...startBattle(readiness(state, 1).hp, 400),
        turn: 1,
        previous: "guard",
      },
      { hp: 400, attack: 90, pattern: ["strike"] },
      "strike",
      "swordRush",
    )!;
  const base = structuredClone(late);
  base.tideStudy!.lessons = ["core", "core", "core"];
  expect(clash(late).imprint).toBe("逆潮剑");
  expect(clash(late).damage - clash(base).damage).toBe(12);
  late.outerSea.method = "clear";
  expect(inheritedTurn(late, "guard", "strike", "swordRush")).toBeUndefined();
});
it("旧物引路，启藏独占本次机缘，不重复结算，不受瓶颈吞奖", () => {
  const s = at(372);
  const c = {
    id: "open",
    type: "seekSite",
    site: "tide",
    points: [1],
    trial: [2, 0],
    route: "cache",
    seal: 1,
  } as const;
  const cmd = { ...c, points: [1], trial: [2, 0] };
  expect(hiddenSite(s)?.trail.ready).toBe(true);
  for (const patch of [
    { seal: 0 },
    { trial: [] },
    { points: [2] },
    { route: "keep" as const },
  ])
    expect(dispatch(s, { ...cmd, ...patch })).toBe(s);
  const n = dispatch(s, cmd);
  expect(validState(n)).toBe(true);
  expect(n.month - s.month).toBe(9);
  expect(n.stones - s.stones).toBe(8400);
  expect(n.growth.medicines.spirit - s.growth.medicines.spirit).toBe(1);
  expect(n.outerSea.cultivation).toBe(s.outerSea.cultivation);
  expect(dispatch(n, { ...cmd, id: "again" })).toBe(n);
  expect(dispatch(s, cmd)).toEqual(n);
  expect(() => migrateSave({ ...n, version: 149 })).toThrow();
  s.discoveries!.chamber = "drink";
  expect(dispatch(s, cmd)).toBe(s);
  n.discoveries!.chamber = "drink";
  expect(validState(n)).toBe(false);
});
it("化印代备行装，少一月，收回印痕且不扣第二份物资", () => {
  const s = at(438);
  const cmd = {
    type: "conclave",
    id: "test",
    action: { kind: "prepare", seal: 1 },
  } as const;
  const fast = dispatch(s, cmd),
    normal = dispatch(s, { ...cmd, action: { kind: "prepare" } });
  expect(fast.month).toBe(normal.month - 1);
  expect(fast.stones - normal.stones).toBe(600);
  expect(fast.herbs).toBeGreaterThan(normal.herbs);
  expect(fast.tideStudy?.echoes).toEqual([10]);
  expect(normal.tideStudy?.echoes).toEqual([1, 10]);
  expect(dispatch(s, { ...cmd, action: { kind: "prepare", seal: 2 } })).toBe(s);
  expect(dispatch(fast, { ...cmd, id: "again" })).toBe(fast);
});
it.each([
  [377, 12],
  [381, 18],
])("云游悟招第 %i 步，神识不足可纳丹，不能绕过命令层", (i, required) => {
  const s = at(i);
  const c = {
    ...tape[i]!.intent,
    id: "learn",
    take: "insight" as const,
    omen: undefined,
  };
  if (c.type !== "tideStudy") throw Error("录像不符");
  s.journey.equipped = null;
  s.treasures.artifacts = [];
  s.sense = required - 1;
  expect(validState(s)).toBe(true);
  expect(tideStudy(s)?.studyError).toContain("神识");
  expect(dispatch(s, c)).toBe(s);
  expect(dispatch(s, { ...c, take: "core" })).not.toBe(s);
  s.sense++;
  expect(tideStudy(s)?.canLearn).toBe(true);
  expect(dispatch(s, c)).not.toBe(s);
});
it.each([
  ["sea", "clear", 12],
  ["conclave", "still", 24],
] as const)("参悟 %s 同时检查境界和神识", (book, next, min) => {
  const quote = (realm: number, sense: number) =>
    methodQuote({ realm, sense }, book, "none", next, true, true).error;
  expect(quote(1, min)).toContain("金丹");
  expect(quote(2, min - 1)).toContain("神识");
  expect(quote(2, min)).toBe("");
});
it.each([
  ["tideSeal", 12],
  ["spiritPearl", 18],
  ["tideBlade", 24],
] as const)("单宝 %s 达门槛方可出战，神伤不没收", (id, min) => {
  const s = at(476);
  s.treasures.artifacts = [];
  s.journey.equipped = null;
  s.itemGrowth.golden.blade = "attuned";
  const quote = () => equipmentChangeError(s, { kind: "deploy", id });
  s.sense = min - 1;
  expect(quote()).toContain("神识");
  s.sense++;
  s.spirit.trauma = 2;
  expect(quote()).toBe("");
  s.realm = 1;
  expect(quote()).toContain("金丹");
});
it("筑基护炉缴同阶药引，验图有本金，续阵无须垫资", () => {
  expect(dutyTerms(1, "herbs")).toMatchObject({
    material: { tier: 1, count: 2 },
    income: 200,
  });
  expect(dutyTerms(1, "copy")).toMatchObject({
    cost: { stones: 40 },
    income: 180,
  });
  expect(dutyTerms(1, "watch")).toMatchObject({ cost: {}, income: 120 });
});
it("护送错过两招仍能循影翻盘，固定反击守势无法穿过车辕", () => {
  function fight(moves: ("strike" | "guard" | "discern")[]) {
    let s = at(94);
    for (const [i, action] of moves.entries()) {
      s = dispatch(s, { type: "qiJourney", action, id: "escort-" + i });
      expect(validState(s)).toBe(true);
    }
    return s;
  }
  expect(fight(["strike", "guard", "strike", "guard"]).injury).toBeGreaterThan(
    at(94).injury,
  );
  expect(
    fight(["strike", "guard", "discern", "strike"]).qiJourney.preparations[0]!
      .sect,
  ).toBe(3);
});
it("只温养不出战可过归潮，神识 18 仍有旧法可选，凝神 6 月可转修", () => {
  let s = at(438);
  for (let i = 438; i < 476; i++) {
    if ((i >= 447 && i < 465) || i === 466) continue;
    const { intent, id } = tape[i]!;
    const n = dispatch(s, { ...intent, id });
    expect(n).not.toBe(s);
    expect(validState(n)).toBe(true);
    s = n;
  }
  expect(s.sense).toBe(18);
  const c = {
    type: "conclave",
    action: { kind: "method", method: "still" },
    id: "still",
  } as const;
  expect(dispatch(s, c)).toBe(s);
  expect(
    dispatch(s, { ...c, action: { kind: "method", method: "inherit" } })
      .conclave.method,
  ).toBe("inherit");
  const next = dispatch(s, {
    type: "advance",
    activity: "meditate",
    months: 6,
    id: "meditate",
  });
  expect(next.sense).toBe(24);
  const learned = dispatch(next, c);
  expect(learned.conclave.method).toBe("still");
  expect(learned.month - s.month).toBe(30);
  expect(validState(learned)).toBe(true);
});
it("旧档已装配的定神珠仍生效，收回后重新派出才校验门槛", () => {
  const s = at(476);
  s.sense = 15;
  s.journey.equipped = null;
  s.treasures.artifacts = ["spiritPearl"];
  const n = migrateSave({ ...beforeCrossing(s), version: 149 });
  expect(n.treasures.artifacts).toEqual(["spiritPearl"]);
  const removed = dispatch(n, {
    type: "treasure",
    action: { kind: "withdraw", item: "spiritPearl" },
    id: "off",
  });
  expect(removed.treasures.artifacts).toEqual([]);
  expect(
    dispatch(removed, {
      type: "treasure",
      action: { kind: "deploy", item: "spiritPearl" },
      id: "on",
    }),
  ).toBe(removed);
});

const poolMove = (s: State, move: Move) =>
  dispatch(s, {
    id: "gate-" + s.lizhao.duel!.turn,
    type: "lizhao",
    action: { kind: "move", move },
  });

it("分潮石瓣在出手前示警，破招排毒。旧档不添镜门，战中不能换装", () => {
  const s = at(493);
  const old = at(493);
  delete old.lizhao.duel!.sluice;
  {
    delete old.lizhao.duel!.flanks;
    delete old.lizhao.duel!.flow;
    delete old.lizhao.duel!.cadence;
  }
  expect(() => migrateSave({ ...beforeCrossing(s), version: 150 })).toThrow();
  const t = migrateSave({ ...beforeCrossing(old), version: 150 });
  const steps = ["strike", "guard", "strike"] as const;
  const n = steps.reduce(poolMove, s);
  const before = steps.reduce(poolMove, t);
  expect(lizhaoTell(before)).not.toContain("黑沫倒灌");
  expect(lizhaoTell(n)).toContain("基础守势");
  const saved = migrateSave(JSON.parse(JSON.stringify(n)));
  expect(lizhaoRound(saved, "guard")!.damage).toBe(0);
  expect(lizhaoRound(saved, "discern")!.exchange.toxin).toBe(0);
  expect(lizhaoRound(saved, "guard", "sealAnchor")!.damage).toBeGreaterThan(0);
  const off = {
    type: "treasure",
    action: { kind: "withdraw", item: "tideSeal" },
    id: "withdraw",
  } as const;
  for (const locked of [saved, at(551), at(607)]) {
    expect(dispatch(locked, off)).toBe(locked);
    expect(
      dispatch(locked, {
        type: "equip",
        technique: "blade",
        id: "blocked",
      }),
    ).toBe(locked);
  }
  const safe = at(606);
  const learned = dispatch(safe, {
    type: "learn",
    technique: "spring",
    id: "study",
  });
  const other = dispatch(learned, {
    type: "equip",
    technique: "spring",
    id: "switch",
  });
  expect(other.journey.main).toBe("spring");
  expect(inheritedTurn(other, "guard", "strike", "swordRush")).toBeUndefined();
  const back = dispatch(other, {
    type: "equip",
    technique: "blade",
    id: "again",
  });
  expect(inheritedTurn(back, "guard", "strike", "swordRush")?.name).toBe(
    "逆潮剑",
  );
  expect([back.month, back.seed, back.stones]).toEqual([
    learned.month,
    learned.seed,
    learned.stones,
  ]);
  expect(validState(back)).toBe(true);
  const clean = dispatch(at(492), off);
  expect(clean.treasures.artifacts).toEqual(["spiritPearl"]);
  const duel = dispatch(clean, {
    type: "lizhao",
    action: { kind: "fight" },
    id: "start",
  });
  expect(lizhaoArts(duel).some((a) => a.id === "sealAnchor")).toBe(false);
  expect(lizhaoRound(duel, "guard", "sealAnchor")).toBeNull();
  const restored = dispatch(clean, {
    type: "treasure",
    action: { kind: "deploy", item: "tideSeal" },
    id: "back",
  });
  expect(restored.treasures.artifacts).toContain("tideSeal");
  expect([restored.month, restored.seed]).toEqual([
    at(492).month,
    at(492).seed,
  ]);
  const art = dispatch(saved, {
    type: "lizhao",
    action: { kind: "move", move: "guard", art: "sealAnchor" },
    id: "seal",
  });
  expect(art).not.toBe(saved);
  expect(art.lizhao.duel?.rhythm).toBeUndefined();
  expect(validState(art)).toBe(true);
});

it("三主修、三辅修、三种主器选择、七套法宝和四种运功状态的招式与实扣一致", () => {
  // Adapter fixtures isolate combat. Story ownership and acquisition are tested by the route above.
  const s = at(495);
  s.sense = 54;
  s.itemGrowth!.golden!.blade = "attuned";
  s.journey.known = ["blade", "spring", "breath", "guard", "herb", "lantern"];
  s.journey.relics.vial = 1;
  const items = ["tideSeal", "spiritPearl", "tideBlade"] as const;
  let builds = 0;
  for (const main of ["blade", "spring", "breath"] as const)
    for (const support of ["guard", "herb", "lantern"] as const)
      for (const primary of [null, "sword", "vial"] as const)
        for (const sea of ["continue", "clear"] as const)
          for (const court of ["inherit", "still"] as const)
            for (let mask = 0; mask < 7; mask++) {
              Object.assign(s.journey, { main, support, equipped: primary });
              s.tideStudy!.form = main;
              s.outerSea.method = sea;
              s.conclave.method = court;
              s.treasures.artifacts = items.filter((_, i) => mask & (1 << i));
              expect(equipmentControl(s).error).toBe("");
              const arts = lizhaoArts(s);
              const ids = arts.map((a) => a.id);
              const active = sea === "continue" && court === "inherit";
              expect(ids.includes("swordRush")).toBe(
                (active && main === "blade") || primary === "sword",
              );
              expect(ids.includes("qiWave")).toBe(active && main === "breath");
              expect(ids.includes("springBind")).toBe(
                active && main === "spring",
              );
              expect(ids.includes("vialStream")).toBe(primary === "vial");
              for (const [i, id] of (
                ["sealAnchor", "pearlReflect", "tideCut"] as const
              ).entries())
                expect(ids.includes(id)).toBe(!!(mask & (1 << i)));
              for (const a of arts) {
                const quote = lizhaoRound(s, a.move, a.id);
                if (a.error) {
                  expect(quote).toBeNull();
                  continue;
                }
                if (!quote) throw Error(a.id);
                if (a.id === "swordRush")
                  expect(quote.exchange.note.includes("逆潮剑")).toBe(
                    active && main === "blade",
                  );
                const result = dispatch(s, {
                  type: "lizhao",
                  action: { kind: "move", move: a.move, art: a.id },
                  id: "matrix",
                });
                expect(result).not.toBe(s);
                expect(result.herbs).toBe(quote.remainingHerbs);
                if (quote.outcome === "ongoing")
                  expect([
                    result.lizhao.duel?.hp,
                    result.lizhao.duel?.enemy,
                    result.lizhao.duel?.toxin,
                  ]).toEqual([
                    quote.battle.hp,
                    quote.battle.enemy,
                    quote.exchange.toxin,
                  ]);
              }
              builds++;
            }
  expect(builds).toBe(756);
});

it("劫云先兆、旧档回放与悟招，雷心能借本命招式或反击破开", () => {
  const s = at(607);
  const field = resume(s)!.run;
  expect(choices(s, field).find((a) => a.id === "swordRush")?.name).toContain(
    "逆潮剑",
  );
  expect(stroke(s, field, "swordRush")?.line).toContain("逆潮剑");
  expect(migrateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  expect(() => migrateSave({ ...beforeCrossing(s), version: 150 })).toThrow();
  const old = migrateSave({
    ...beforeCrossing(s),
    version: 150,
    rift: { ...s.rift, rules: 8 },
  });
  expect(stroke(old, resume(old)!.run, "swordRush")?.line).not.toContain(
    "逆潮剑",
  );
  for (const move of ["guard", "strike", "discern"] as const) {
    let state = at(606);
    for (let index = 0; index < 6; index++) {
      state = dispatch(state, {
        type: "rift",
        action: { step: move, index },
        id: "repeat-" + index,
      });
      if (state.rift?.phase === "lost") break;
      expect(resume(state)?.run.outcome).not.toBe("win");
    }
    expect(state.rift?.phase).toBe("lost");
  }
  const scratched = { ...field, battle: { ...field.battle, enemy: 1000 } };
  const resisted = stroke(s, scratched, "guard")!;
  expect(resisted.exchange?.damage).toBe(0);
  expect(resisted.exchange?.incoming).toBeGreaterThan(0);
  const storm = at(551);
  expect(() => migrateSave({ ...beforeCrossing(storm), version: 150 })).toThrow();
  const b = storm.nascentSoul.thunder.battle!;
  Object.assign(b, {
    wave: 2,
    turn: 0,
    enemy: 7200,
    maxEnemy: 36000,
    effect: "",
  });
  expect(thunderRound(storm, "guard")?.damage).toBe(0);
  expect(
    thunderRound(storm, "guard", true, "sealAnchor")?.damage,
  ).toBeGreaterThan(0);
  b.turn = 1;
  b.effect = "guard";
  expect(thunderRound(storm, "strike")!.outcome).toBe("win");
  delete b.seam;
  {
    delete b.flanks;
    delete b.flow;
    delete b.cadence;
  }
  expect(
    migrateSave({ ...beforeCrossing(storm), version: 150 }).nascentSoul.thunder.battle?.seam,
  ).toBeUndefined();
});

it("凭旧学直试变招仍要亲手接招，月费与普通问法相同，拒绝冒用", () => {
  for (const i of [384, 401, 411, 419]) {
    const s = at(i);
    const c = tape[i]!.intent;
    if (c.type !== "goldenStory" || c.action.kind !== "ask") throw Error("ask");
    const ask = {
      type: "goldenStory",
      action: { ...c.action, demonstrate: true },
      id: "ask",
    } as const;
    const direct = dispatch(s, ask);
    if (i === 411) {
      expect(direct).toBe(s);
      s.journey.known.push("herb");
      s.journey.support = "herb";
    }
    const n = dispatch(s, ask);
    const ordinary = dispatch(s, { ...c, id: "ask-plain" });
    expect(ordinary.goldenStory.practice?.step).toBe(0);
    expect(n.goldenStory.practice?.step).toBe(1);
    expect(n.goldenStory.teachings).toEqual(s.goldenStory.teachings);
    expect([n.seed, n.month, n.stones, n.herbs]).toEqual([
      ordinary.seed,
      ordinary.month,
      ordinary.stones,
      ordinary.herbs,
    ]);
    if (i !== 411)
      expect(migrateSave(JSON.parse(JSON.stringify(n)))).toEqual(n);
    if (i === 419) s.treasures.artifacts = [];
    if (i === 401) s.sense = 17;
    if (i === 384) s.outerSea.method = "clear";
    if (i === 411) s.journey.support = "guard";
    expect(dispatch(s, ask)).toBe(s);
  }
});

it("备药合单与一捆一买同价，不超买、不多扣", () => {
  const s = at(427);
  const buy = { type: "supplies", bundles: 3, id: "bulk" } as const;
  const n = dispatch(s, buy);
  expect([n.stones, n.herbs, n.seed, n.month]).toEqual([
    s.stones - 24,
    s.herbs + 12,
    s.seed,
    s.month,
  ]);
  expect(dispatch(n, buy)).toBe(n);
  for (const bundles of [0, 0.5, 6, -1, NaN])
    expect(dispatch(s, { ...buy, bundles })).toBe(s);
  s.stones = 23;
  expect(dispatch(s, buy)).toBe(s);
});
it("元婴涉险从本趟所得扣护路费，第三重和读档不重复扣，旧版照常用草", () => {
  const start = at(606);
  const step = (
    s: State,
    move:
      "discern" | "strike" | "guard" | "venture" | "deeper" | "take" | "leave",
  ) => {
    const index = s.rift?.phase === "active" ? s.rift.path.length : 0;
    const n = dispatch(s, {
      id: "rift" + index,
      type: "rift",
      action: { step: move, index },
    });
    expect(n).not.toBe(s);
    expect(validState(n)).toBe(true);
    return n;
  };
  const first = step(step(start, "discern"), "strike");
  const paid = step(first, "venture");
  const old = step(
    migrateSave({ ...beforeCrossing(first), version: 150, rift: { ...first.rift, rules: 8 } }),
    "venture",
  );
  expect(old.herbs).toBe(first.herbs - 2);
  expect(paid.herbs).toBe(first.herbs);
  expect(step(paid, "leave").stones).toBe(first.stones);
  const next = (s: State) => step(step(step(s, "guard"), "discern"), "guard");
  const risk = next(migrateSave(JSON.parse(JSON.stringify(paid))));
  const safe = next(step(first, "deeper"));
  expect(step(safe, "take").stones - step(risk, "take").stones).toBe(2000);
  expect(step(risk, "take").seed).toBe(step(safe, "take").seed);
  const deep = step(risk, "deeper");
  const seed = resume(deep)!.seed;
  expect(
    spoils(step(safe, "deeper"), 3, seed, 2).stones -
      spoils(deep, 3, seed, 2).stones,
  ).toBe(2000);
});

it("法宝岔路在第二重按出战器物和生效主修开放，落败无预支，读档不重扣", () => {
  function step(
    s: State,
    step: import("../src/retreat-rift/encounter").Step | "take" | "leave",
  ) {
    const index = s.rift?.phase === "active" ? s.rift.path.length : 0;
    return dispatch(s, {
      type: "rift",
      id: "passage-" + index,
      action: { step, index },
    });
  }
  const start = at(606);
  const first = step(step(start, "discern"), "strike");
  expect(first.rift).toMatchObject({ rules: 13 });
  expect(step(first, "cutVein")).toBe(first);
  const old = migrateSave({
    ...beforeCrossing(first),
    version: 151,
    rift: { ...first.rift, rules: 9 },
  });
  expect(step(old, "traceEcho")).toBe(old);
  expect(step(old, "deeper")).toMatchObject({ rift: { rules: 9 } });
  const seal = step(first, "stillPool"),
    pearl = step(first, "traceEcho");
  expect(resume(seal)?.run).toMatchObject({ tideWard: true, limit: 4 });
  expect(resume(pearl)?.run).toMatchObject({
    tideWard: false,
    limit: 3,
    battle: { enemy: 209700 },
  });
  expect(step(pearl, "stillPool")).toBe(pearl);
  expect(step(pearl, "leave").stones).toBe(start.stones);
  const reloaded = migrateSave(JSON.parse(JSON.stringify(pearl)));
  expect(reloaded).toEqual(pearl);
  expect(validState({ ...pearl, rift: { ...pearl.rift, rules: 9 } })).toBe(
    false,
  );
  const won = step(step(step(reloaded, "guard"), "discern"), "sealAnchor");
  expect(won.rift?.phase).toBe("active");
  const taken = step(won, "take");
  expect(validState(taken)).toBe(true);
  expect(taken.log[0]?.text).toContain("婴元 +36");
  expect(step(taken, "take")).toBe(taken);
  expect([taken.seed, taken.month]).toEqual([first.seed, first.month]);
  // Isolate the other acquired loadouts on exactly the same encounter.
  for (const main of ["spring", "blade", "breath"] as const) {
    const s = at(606);
    s.journey.main = main;
    s.sense = 54;
    s.itemGrowth!.golden!.blade = "attuned";
    s.treasures.artifacts = ["tideBlade", "spiritPearl"];
    const base = step(step(s, "discern"), "strike");
    const view = resume(base)!.run;
    expect(view.outcome).toBe("win");
    const cut = resume(step(base, "cutVein"))!.run;
    expect(cut.battle.hp).toBe(
      (main === "spring" ? view.battle.maxHp! : view.battle.hp) - 24000,
    );
    expect(cut.battle.enemy).toBe(main === "blade" ? 163100 : 186400);
    const pool = step(base, "traceEcho");
    const run = resume(pool)!.run;
    expect(run.limit).toBe(main === "breath" ? 4 : 3);
    if (main === "spring") {
      expect(run.sap).toBeGreaterThan(0);
      const next = resume(step(pool, "strike"))!.run;
      expect(next.sap).toBeLessThan(run.sap);
      expect(next.battle.hp).toBeLessThanOrEqual(run.battle.maxHp!);
    }
    expect(step(base, "stillPool")).toBe(base);
    base.outerSea.method = "clear";
    expect(step(base, "traceEcho")).toBe(base);
  }
});

it("出手记忆只随有效命令推进，v151 在途旧战沿用旧招法，拒收错势和伪造记忆", () => {
  const s = at(493);
  const n = poolMove(s, "guard");
  expect(n.lizhao.duel?.cadence).toBe("guard");
  expect(migrateSave(n)).toEqual(n);
  expect(() => migrateSave({ ...beforeCrossing(n), version: 151 })).toThrow();
  for (const cadence of [
    "strike",
    "evil.guard",
    "noSuchArt",
    "guard.guard",
    null,
  ]) {
    const broken = structuredClone(n);
    Object.assign(broken.lizhao.duel!, { cadence });
    expect(validState(broken)).toBe(false);
  }
  {
    delete s.lizhao.duel!.flanks;
    delete s.lizhao.duel!.flow;
    delete s.lizhao.duel!.cadence;
  }
  const old = migrateSave({ ...beforeCrossing(s), version: 151 });
  expect(poolMove(old, "guard").lizhao.duel?.cadence).toBeUndefined();
});

it("离照外阵三道水痕倒转，有预兆，可改道，v151 旧战仍照旧", () => {
  const s = at(493);
  const old = at(493);
  {
    delete old.lizhao.duel!.flanks;
    delete old.lizhao.duel!.flow;
    delete old.lizhao.duel!.cadence;
  }
  const path: Move[] = ["discern", "guard", "strike", "discern", "guard"];
  const n = path.reduce(poolMove, s);
  const legacy = path.reduce(poolMove, migrateSave({ ...beforeCrossing(old), version: 151 }));
  expect(lizhaoTell(legacy)).not.toContain("石瓣倒转");
  expect(lizhaoTell(n)).toContain("石瓣倒转");
  expect(lizhaoRound(n, "strike")!.damage).toBe(0);
  expect(lizhaoRound(n, "discern")!.damage).toBeGreaterThan(0);
  expect(lizhaoRound(n, "strike", "swordRush")!.damage).toBeGreaterThan(0);
  expect(poolMove(migrateSave(n), "discern")).toEqual(poolMove(n, "discern"));
});

it("照神阵枢识破第三势仍可硬接，也能同势御印，或再用珠光点穴救场", () => {
  let s = at(469);
  for (const move of [
    "strike",
    "discern",
    "guard",
    "strike",
    "discern",
  ] as const) {
    s = dispatch(s, {
      type: "conclave",
      id: "turn-" + s.conclave.duel!.turn,
      action: { kind: "move", move },
    });
  }
  const d = s.conclave.duel!;
  expect(replyTell(d, "vault")).toContain("再用守势");
  const stay = conclaveRound(s, "guard")!;
  const use = conclaveRound(s, "guard", true, "sealAnchor")!;
  expect(stay.damage).toBeGreaterThan(0);
  expect(stay.outcome).toBe("ongoing");
  expect(use.outcome).toBe("win");
  expect(use.exchange.note).toContain("藏剑印");
  expect(use.incoming).toBeLessThan(stay.incoming);
  const n = dispatch(s, {
    type: "conclave",
    id: "stay",
    action: { kind: "move", move: "guard" },
  });
  expect(n.conclave.duel!.hp).toBe(stay.battle.hp);
  expect(conclaveRound(n, "discern", true, "pearlReflect")!.outcome).toBe(
    "win",
  );
  // v152 尚无敌方灵力与出招记忆。分别验证两类越版字段都会被拦截。
  expect(d.rival).toBeDefined();
  const legacy = structuredClone(s);
  delete legacy.conclave.duel!.rival;
  expect(() => migrateSave({ ...beforeCrossing(legacy), version: 152 })).toThrow();
  delete d.flanks;
  delete d.flow;
  expect(() => migrateSave({ ...beforeCrossing(s), version: 152 })).toThrow();
  delete d.rival;
  const loaded = migrateSave({ ...beforeCrossing(s), version: 152 });
  expect(loaded.conclave.duel!.rival).toBeUndefined();
  expect(loaded.conclave.duel!.flow).toBeUndefined();
  expect(replyTell(loaded.conclave.duel, "vault")).toBe("");
  expect(conclaveRound(loaded, "guard")!.damage).toBeGreaterThan(stay.damage);
});

it("辨影后的藏剑印可取雷，跨重读档只用一次，旧档不补发", () => {
  function step(s: State, step: import("../src/retreat-rift/encounter").Step) {
    const index = s.rift?.phase === "active" ? s.rift.path.length : 0;
    const n = dispatch(s, {
      type: "rift",
      id: "storm-" + index,
      action: { step, index },
    });
    expect(n).not.toBe(s);
    expect(validState(n)).toBe(true);
    return n;
  }
  const run = (s: State) => resume(s)!.run;
  const opened = step(at(606), "discern");
  expect(run(opened).battle.flow).toBe("primed");
  expect(run(step(at(606), "strike")).battle.flow).toBe("open");
  const old = migrateSave({
    ...beforeCrossing(opened),
    version: 152,
    rift: { ...opened.rift, rules: 10 },
  });
  expect(run(old).battle.flow).toBeUndefined();
  expect(run(step(old, "sealAnchor")).storedThunder).toBeUndefined();
  const seal = step(opened, "sealAnchor");
  expect(run(seal).line).toContain("以印钉住雷眼");
  expect(run(seal).battle.flow).toBe("open");
  const charged = step(step(seal, "guard"), "deeper");
  const fast = step(step(opened, "strike"), "deeper");
  const reload = migrateSave(JSON.parse(JSON.stringify(charged)));
  expect(run(reload).storedThunder).toBe("bolt");
  const hit = step(reload, "guard");
  expect(hit).toEqual(step(charged, "guard"));
  expect(run(hit).line).toContain("引雷追击");
  expect(run(hit).storedThunder).toBeUndefined();
  expect(run(step(fast, "guard")).battle.enemy - run(hit).battle.enemy).toBe(
    20000,
  );
  expect(run(step(hit, "pearlReflect")).line).not.toContain("引雷");
  const ward = step(reload, "sealAnchor");
  expect(run(ward).line).toContain("引雷护身");
  expect(run(ward).storedThunder).toBe("ward");
  const miss = step(migrateSave(JSON.parse(JSON.stringify(ward))), "strike");
  expect(run(miss).line).toContain("雷衣碎裂");
  expect(run(miss).storedThunder).toBeUndefined();
  expect(run(miss).battle.hp).toBeGreaterThan(
    run(step(step(fast, "sealAnchor"), "strike")).battle.hp,
  );
  expect(ward.month).toBe(fast.month);
  expect(ward.seed).toBe(fast.seed);
});
