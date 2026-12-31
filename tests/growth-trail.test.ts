import { expect, it } from "vitest";
import { dispatch, validState, migrateSave } from "../src/core";
import { hiddenSite } from "../src/progression/hidden-sites";
import { lizhaoArts, lizhaoRound, lizhaoTell } from "../src/lizhao/combat";
import { tideStudy } from "../src/conclave/tide-study";
import { equipmentChangeError, equipmentControl } from "../src/equipment";
import { dutyTerms } from "../src/preparation-rates";
import { methodQuote } from "../src/techniques";
import { inheritedTurn } from "../src/techniques/continuity";
import { foundationCombatFixture } from "../tools/foundation-combat-fixture";
import { foundationExchange } from "../src/foundation-journey/combat";
import {
  conclaveCheckpoint,
  conclavePlayer,
} from "../tools/conclave-checkpoint";
import { runLizhao } from "../src/lizhao/rules";
import { lizhaoFixture, lizhaoTick } from "../tools/lizhao-fixture";

function equippedCultivator() {
  const s = lizhaoFixture("blade");
  Object.assign(s.outerSea, { seal: true, attuned: true, method: "continue" });
  Object.assign(s.conclave, { depth: 2, attuned: true, method: "inherit" });
  s.itemGrowth.golden.blade = "attuned";
  return s;
}

it.each([
  [0, 12],
  [2, 18],
])("云游已悟 %i 次，神识不足可纳丹，不能绕过命令层", (i, required) => {
  const s = conclaveCheckpoint("blade");
  if (i)
    s.tideStudy = {
      form: "blade",
      lessons: ["insight", "insight"],
      wandering: true,
    };
  const q = tideStudy(s)!;
  const c = {
    type: "tideStudy",
    form: q.form,
    index: q.index,
    mark: q.chapter.answer,
    id: "learn",
    take: "insight",
  } as const;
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
  const s = equippedCultivator();
  s.treasures.artifacts = [];
  s.journey.equipped = null;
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
function outerArray() {
  const start = equippedCultivator();
  Object.assign(start.lizhao, {
    location: "outer",
    route: "cooperate",
    preparation: "purify",
  });
  start.tideStudy = {
    form: "blade",
    lessons: ["insight", "insight", "insight"],
    wandering: true,
  };
  start.journey.relics.sword = 1;
  return runLizhao(start, { kind: "fight" }, "start", lizhaoTick);
}

it("离照外阵三道水痕倒转，有预兆，可改道或用主修破阵", () => {
  let s = outerArray();
  for (const move of [
    "discern",
    "guard",
    "strike",
    "discern",
    "guard",
  ] as const)
    s = runLizhao(
      s,
      { kind: "move", move },
      "gate-" + s.lizhao.duel!.turn,
      lizhaoTick,
    );
  expect(lizhaoTell(s)).toContain("石瓣倒转");
  expect(lizhaoRound(s, "strike")!.damage).toBe(0);
  expect(lizhaoRound(s, "discern")!.damage).toBeGreaterThan(0);
  expect(lizhaoRound(s, "strike", "swordRush")!.damage).toBeGreaterThan(0);
});

function afterGuard() {
  const seen = runLizhao(
    outerArray(),
    { kind: "move", move: "discern" },
    "see",
    lizhaoTick,
  );
  return runLizhao(seen, { kind: "move", move: "guard" }, "hold", lizhaoTick);
}

it("三主修、三辅修、三种主器选择、七套法宝和四种运功状态的招式与实扣一致", () => {
  const s = afterGuard();
  expect(s.lizhao.duel).toBeTruthy();
  s.sense = 54;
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
                const result = runLizhao(
                  s,
                  { kind: "move", move: a.move, art: a.id },
                  "matrix",
                  lizhaoTick,
                );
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

it("备药合单与一捆一买同价，不超买、不多扣", () => {
  const s = conclaveCheckpoint("blade");
  s.stones = 24;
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

it("旧物引路，启藏独占本次机缘，不重复结算，不受瓶颈吞奖", () => {
  const s = conclaveCheckpoint("blade");
  s.outerSea.cultivation = 299;
  s.conclave.stage = 0;
  s.discoveries = { chamber: "keep" };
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
  const p = conclavePlayer("blade");
  p.arrive();
  p.work(40);
  p.herbs(30);
  p.battle("contest");
  p.battle("contest");
  p.act({ kind: "route", route: "current" });
  const s = p.state;
  s.tideStudy = {
    form: "blade",
    lessons: ["insight", "insight", "insight"],
    wandering: true,
    echoes: [1, 10],
  };
  expect(validState(s)).toBe(true);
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

it("早年所学续到筑基，金丹以后换成云游所悟，主修暂歇时不借招", () => {
  const s = foundationCombatFixture("well", "blade", "sword");
  s.qiJourney.preparations[0]!.sect = 3;
  Object.assign(s.foundationJourney.duel!, { turn: 2, effect: "guard" });
  const r = foundationExchange(s, "strike", "swordRush")!;
  expect(r.imprintName).toBe("回辙劲");
  s.qiJourney.preparations[0]!.sect = 0;
  expect(r.damage - foundationExchange(s, "strike", "swordRush")!.damage).toBe(
    60,
  );
  const gold = afterGuard();
  gold.tideStudy!.lessons = ["insight", "insight", "core"];
  const move = () => lizhaoRound(gold, "strike", "swordRush")!;
  const goldHit = move();
  expect(goldHit.exchange.note).toContain("逆潮剑，伤害 +1200");
  expect(goldHit.exchange.note).not.toContain("回辙劲");
  gold.tideStudy!.lessons = ["core", "core", "core"];
  expect(goldHit.damage).toBeGreaterThan(move().damage);
  expect(move().exchange.imprintName).toBeUndefined();
  gold.tideStudy!.lessons = ["insight", "insight", "core"];
  expect(inheritedTurn(gold, "guard", "strike", "swordRush")?.damage).toBe(12);
  expect(inheritedTurn(gold, "strike", "strike", "swordRush")).toBeUndefined();
  gold.outerSea.method = "clear";
  expect(inheritedTurn(gold, "guard", "strike", "swordRush")).toBeUndefined();
});

it("分潮石瓣预警后守势无功，辨影可排毒，御印可破招", () => {
  let s = outerArray();
  s.treasures.artifacts = ["tideSeal"];
  for (const move of ["strike", "guard", "strike"] as const)
    s = runLizhao(
      s,
      { kind: "move", move },
      "gate-" + s.lizhao.duel!.turn,
      lizhaoTick,
    );
  expect(lizhaoTell(s)).toContain("基础守势");
  expect(lizhaoRound(s, "guard")!.damage).toBe(0);
  expect(lizhaoRound(s, "discern")!.exchange.toxin).toBe(0);
  expect(lizhaoRound(s, "guard", "sealAnchor")!.damage).toBeGreaterThan(0);
  const n = runLizhao(
    s,
    { kind: "move", move: "guard", art: "sealAnchor" },
    "seal",
    lizhaoTick,
  );
  expect(n).not.toBe(s);
  expect(n.lizhao.duel?.rhythm).toBeUndefined();
});
