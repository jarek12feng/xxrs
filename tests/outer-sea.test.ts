import { withoutShadows } from "./legacy-world";
import { describe, it, expect } from "vitest";
import { outerSeaCheckpoint, seaPlayer, observeTide } from "../tools/outer-sea-checkpoint";
import { dispatch, validState, migrateSave } from "../src/core";
import { seaArts, seaFoe, seaQuote, seaGoal, seaRound } from "../src/outer-sea/rules";
import { sluiceReading } from "../src/outer-sea/sluice";
import { outerSeaDialogue } from "../src/outer-sea/dialogue";
import { innerVaultReview } from "../src/outer-sea/retreat-review";
import {currentLandmark,routeNodes} from "../src/landmarks";
import { readiness, tacticalPreview } from "../src/combat/game";
import { cultivationProjection } from "../src/progression";
import { actionReceipt } from "../src/action-feedback";
import { preparationOpportunities } from "../src/growth-continuity/preparation";
import { seaBattleTell } from "../src/outer-sea/retreat-rehearsal";
const start = outerSeaCheckpoint();
function trip(pact: "share" | "private", source = start) {
  const p = seaPlayer(structuredClone(source));
  p.work(40);
  p.herbs(12);
  p.send({ type: "outerSea", action: { kind: "sail" } });
  p.send({ type: "outerSea", action: { kind: "meet" } });
  observeTide(p.send);
  p.send({ type: "outerSea", action: { kind: "pact", pact } });
  p.send({ type: "outerSea", action: { kind: "prepare" } });
  p.send({ type: "outerSea", action: { kind: "enter" } });
  return p;
}
function win(p: ReturnType<typeof seaPlayer>) {
  p.send({ type: "outerSea", action: { kind: "fight" } });
  let count = 0;
  while (p.state.outerSea.duel) {
    if (++count > 16) throw new Error("battle stuck");
    const d = p.state.outerSea.duel;
    p.send({
      type: "outerSea",
      action: { kind: "move", move: seaFoe(d.depth).pattern[d.turn % 3]! },
    });
  }
}
function approachInnerVault(fight = true, pact: "share" | "private" = "share", source = start) {
  const p = trip(pact, source);
  win(p);
  p.send({ type: "outerSea", action: { kind: "reward", reward: "manual" } });
  p.send({ type: "outerSea", action: { kind: "method", method: "continue" } });
  while (p.state.outerSea.cultivation < 60)
    p.send({ type: "advance", activity: "cultivate", months: 12 });
  p.work(12);
  p.herbs(6);
  p.send({ type: "outerSea", action: { kind: "prepare" } });
  p.send({ type: "outerSea", action: { kind: "enter" } });
  if (fight) p.send({ type: "outerSea", action: { kind: "fight" } });
  return p;
}
it("内府沿用同盟气势上限，撤退不能夹带接招，前一合可随档回看", () => {
  const p = approachInnerVault();
  const initial = p.state;
  const fake = { kind: "withdraw", art: "drawEdge" } as const;
  expect(dispatch(initial, { type: "outerSea", action: fake, id: "forged-withdraw" })).toBe(initial);
  expect(seaRound(initial, "strike", "releaseEdge")).toBeNull();
  p.send({ type: "outerSea", action: { kind: "move", move: "discern", art: "drawEdge" } });
  expect(p.state.outerSea.innerReview).toMatchObject({ kind: "round", art: "drawEdge" });
  const copy = migrateSave(JSON.parse(JSON.stringify(p.state)));
  expect(seaArts(copy).map(a => a.id)).toContain("bankEdge");
  expect(seaRound(copy, "guard", "bankEdge")).toEqual(seaRound(p.state, "guard", "bankEdge"));
});

describe("外府门前的石槽", () => {
  it.each([
    ["listen", "echo", "wave", "guard"],
    ["gather", "root", "leaf", "discern"],
  ] as const)("%s 从蒲团边带来的经验须亲自试水，读错照常交锋", (trace, right, wrong, effect) => {
    const before = trip("share", outerSeaCheckpoint("breath")).state;
    before.qiJourney.traces = ["moss", trace];
    expect(validState(before)).toBe(true);
    expect(sluiceReading(before)?.choices.map(c => c.id)).toEqual(expect.arrayContaining([right, wrong]));
    const fight = (sluice?: typeof right | typeof wrong) => {
      const p = seaPlayer(structuredClone(before));
      p.send({ type: "outerSea", action: { kind: "fight", sluice } });
      return p;
    };
    const plain = fight().state;
    const miss = fight(wrong).state;
    expect(miss.outerSea.duel).toEqual(plain.outerSea.duel);
    expect(miss.outerSea.last).not.toBe(plain.outerSea.last);
    const p = fight(right);
    expect(p.state).toMatchObject({
      month: before.month, injury: before.injury, seed: before.seed, herbs: before.herbs, stones: before.stones,
      outerSea: { duel: { ...plain.outerSea.duel, effect, turn: 0 } },
    });
    expect(sluiceReading(p.state)).toBeUndefined();
    expect(seaQuote(p.state, { kind: "fight", sluice: right }).error).toBeTruthy();
    const move = trace === "listen" ? "strike" : "discern";
    const round = seaRound(p.state, move)!;
    const ordinary = seaRound(plain, move)!;
    expect(round.exchange.damage).toBeGreaterThan(ordinary.exchange.damage);
    expect(round.exchange.incoming).toBeLessThan(ordinary.exchange.incoming);
    expect(round.exchange.note).toContain("入阵前");
    if (trace === "listen") {
      expect(seaRound(plain, "discern", "qiWave")).toBeFalsy();
      expect(seaRound(p.state, "discern", "qiWave")).toBeTruthy();
      expect(seaArts(p.state).find(a => a.id === "vialStream")?.error).toContain("入阵前");
    }
    p.send({ type: "outerSea", action: { kind: "move", move } });
    expect(p.state.outerSea.duel).toMatchObject({ hp: round.battle.hp, enemy: round.battle.enemy, turn: 1, effect: move });
    p.send({ type: "outerSea", action: { kind: "withdraw" } });
    expect(p.state.outerSea).toMatchObject({ location: "ferry", duel: null, prepared: true });
    expect(sluiceReading(p.state)).toBeUndefined();
    p.send({ type: "outerSea", action: { kind: "enter" } });
    p.send({ type: "outerSea", action: { kind: "fight" } });
    expect(p.state.outerSea.duel?.effect).toBe("");
  });

  it("旧档、异路、伪造选项、伤重和内府都不能越过入阵限制", () => {
    const road = trip("share").state;
    delete road.qiJourney.traces;
    const inner = approachInnerVault(false).state;
    inner.qiJourney.traces = ["listen"];
    const gather = structuredClone(road);
    gather.qiJourney.traces = ["gather"];
    const injured = structuredClone(road);
    injured.qiJourney.traces = ["listen"];
    injured.injury = 2;
    expect(sluiceReading(road)).toBeUndefined();
    expect(sluiceReading(inner)).toBeUndefined();
    expect(seaQuote(road, { kind: "fight" }).error).toBe("");
    for (const initial of [road, inner, gather, injured]) {
      const action = { kind: "fight", sluice: "echo" } as const;
      expect(seaQuote(initial, action).error).toBeTruthy();
      expect(dispatch(initial, { type: "outerSea", action, id: "sluice-forged" })).toBe(initial);
    }
    expect(seaQuote(gather, { kind: "fight", sluice: "unknown" as "leaf" }).error).toBeTruthy();
  });
});

describe("外海开篇", () => {
  it("外府初败分清气势耗尽与十六合用尽，不误报已通外府", () => {
    for (const timeout of [true, false]) {
      const p = trip("share");
      p.send({ type: "outerSea", action: { kind: "fight" } });
      const d = p.state.outerSea.duel!;
      if (timeout) { d.turn = 15; d.effect = "discern"; d.rival!.history="sd"; d.cadence="strike.discern.guard.strike.discern"; }
      else d.hp = 1;
      expect(validState(p.state)).toBe(true);
      const before = p.state;
      const intent = { type: "outerSea", action: { kind: "move", move: "strike" } } as const;
      p.send(intent);
      const reason = timeout ? "十六合" : "气势耗尽";
      expect(p.state.outerSea).toMatchObject({ cleared: 0, prepared: true, location: "ferry" });
      expect(p.state.outerSea.last).toContain(reason);
      expect(p.state.outerSea.last).not.toContain("已通的外府");
      expect(actionReceipt(before, p.state, intent)?.next).toContain("静养");
    }
  });
  it("先取澄息篇时，通关和温养镇潮印都不再引向已通内府", () => {
    const p = approachInnerVault();
    while (p.state.outerSea.duel) {
      const before = p.state;
      const move = seaFoe(2).pattern[before.outerSea.duel!.turn % 3]!;
      const intent = { type: "outerSea", action: { kind: "move", move } } as const;
      p.send(intent);
      if (!p.state.outerSea.duel) {
        const next = actionReceipt(before, p.state, intent)!.next;
        expect(next).toContain("温养");
        expect(next).toContain("诸宗会帖");
        expect(next).not.toContain("深入退潮内府");
      }
    }
    expect(seaQuote(p.state, { kind: "prepare" }).error).toContain("都已走通");
    const preparation = preparationOpportunities(p.state).find(row => row.id === "seal-attune")!;
    expect(preparation.purpose).toContain("出战");
    expect(preparation.purpose).not.toContain("退潮内府");
    p.work(10);
    const before = p.state;
    const intent = { type: "outerSea", action: { kind: "attune" } } as const;
    p.send(intent);
    const next = actionReceipt(before, p.state, intent)!.next;
    expect(next).toContain("出战");
    expect(next).not.toContain("内府潮压");
  });
  it.each(["spring", "blade", "breath"] as const)("%s 共图路线两府单招受阻，看准来势仍可通关", main => {
    const source = main === "spring" ? start : outerSeaCheckpoint(main);
    const outer = trip("share", source);
    outer.send({ type: "outerSea", action: { kind: "fight" } });
    const inner = approachInnerVault(false, "share", source);
    inner.send({ type: "outerSea", action: { kind: "fight" } });
    for (const initial of [outer.state, inner.state]) {
      for (const move of ["strike", "guard", "discern"] as const) {
        const p = seaPlayer(structuredClone(initial));
        for (let i = 0; i < 16 && p.state.outerSea.duel; i++)
          p.send({ type: "outerSea", action: { kind: "move", move } });
        expect(p.state.outerSea.duel).toBeNull();
        expect.soft(p.state.outerSea.cleared, main + "/" + initial.outerSea.duel!.depth + "/" + move).toBe(initial.outerSea.cleared);
      }
    }
    while (inner.state.outerSea.duel) {
      const move = seaFoe(2).pattern[inner.state.outerSea.duel.turn % 3]!;
      inner.send({ type: "outerSea", action: { kind: "move", move } });
    }
    expect(inner.state.outerSea.cleared).toBe(2);
  });
  it("鳞蛟读招、预览和实际结算一致", () => {
    const outer = trip("share");
    outer.send({ type: "outerSea", action: { kind: "fight" } });
    for (const p of [outer, approachInnerVault()]) {
      const inner = p.state.outerSea.duel!.depth === 2;
      const move = inner ? "guard" : "discern";
      p.send({ type: "outerSea", action: { kind: "move", move } });
      const d = p.state.outerSea.duel!;
      expect(seaBattleTell(d)).toContain(inner ? "第二重暗潮" : "换招");
      const again = seaRound(p.state, move)!;
      const reply = inner ? "strike" : "guard";
      const counter = seaRound(p.state, reply)!;
      expect(again.exchange.note).toContain(inner ? "叠潮" : "封招");
      expect(counter.exchange.incoming).toBeLessThan(again.exchange.incoming);
      p.send({ type: "outerSea", action: { kind: "move", move: reply } });
      expect(p.state.outerSea.duel?.hp).toBe(counter.battle.hp);
    }
  });
  it("外府临近丹元上限时只报实得修行", () => {
    const p = trip("share");
    p.state.outerSea.cultivation = 294;
    win(p);
    expect(p.state.outerSea.cultivation).toBe(299);
    expect(p.state.outerSea.last).toContain("修行 +5。");
    expect(validState(p.state)).toBe(true);
  });
  it("主动撤回保留实际误判，用眼下功法试招并在首合重试", () => {
    const p = approachInnerVault();
    const original = seaRound(p.state, "strike")!;
    expect(original.exchange.correct).toBe(false);
    p.send({ type: "outerSea", action: { kind: "move", move: "strike" } });
    p.send({ type: "outerSea", action: { kind: "move", move: "strike" } });
    expect(p.state.outerSea.innerReview).toMatchObject({ kind: "round", frame: { turn: 0 } });
    expect(innerVaultReview(p.state)).toBeNull();
    const active = p.state;
    p.send({ type: "outerSea", action: { kind: "withdraw" } });
    expect(p.state.month).toBe(active.month);
    expect(p.state.injury).toBe(active.injury);
    expect(p.state.outerSea.prepared).toBe(true);
    const cold = migrateSave(JSON.parse(JSON.stringify(p.state)));
    const review = innerVaultReview(cold)!;
    expect(review.tell).toContain("蛟尾挟潮横扫");
    expect(review.actual).toMatchObject({
      round: 1, label: "反击", matched: false, incoming: original.exchange.incoming,
      remaining: original.battle.hp,
    });
    expect(innerVaultReview(cold)).toEqual(review);
    expect(cold).toEqual(p.state);
    const oldGuard = review.choices.find(choice => choice.move === "guard")!;
    expect(oldGuard.exchange.incoming).toBeLessThan(review.actual!.incoming);
    expect(() => migrateSave({ ...withoutShadows(cold), version: 91 })).toThrow();
    const candidate = structuredClone(cold);
    const fact = candidate.outerSea.innerReview;
    if (fact?.kind !== "round") throw new Error("missing actual attempt");
    fact.frame.turn = 16;
    expect(validState(candidate)).toBe(false);

    const prepared = seaPlayer(cold);
    prepared.send({ type: "outerSea", action: { kind: "method", method: "clear" } });
    const newGuard = innerVaultReview(prepared.state)!.choices.find(choice => choice.move === "guard")!;
    expect(newGuard.exchange.incoming).toBeLessThan(oldGuard.exchange.incoming);
    expect(innerVaultReview(prepared.state)!.actual).toEqual(review.actual);
    const cost = seaQuote(prepared.state, { kind: "enter" }).months;
    const departing = prepared.state.month;
    prepared.send({ type: "outerSea", action: { kind: "enter" } });
    expect(prepared.state.month).toBe(departing + cost);
    prepared.send({ type: "outerSea", action: { kind: "fight" } });
    expect(prepared.state.outerSea.duel?.turn).toBe(0);
    expect(prepared.state.outerSea.innerReview).toBeUndefined();
    expect(seaRound(prepared.state, "guard")?.exchange.incoming).toBe(newGuard.exchange.incoming);
    const real = seaRound(prepared.state, "guard")!;
    prepared.send({ type: "outerSea", action: { kind: "move", move: "guard" } });
    expect(prepared.state.outerSea.duel?.hp).toBe(real.battle.hp);
  });

  it("旧档和未出招撤回只演练开场，不补写实际出手", () => {
    const arrived = approachInnerVault(false);
    const beforeReturn = arrived.state.month;
    arrived.send({ type: "outerSea", action: { kind: "return" } });
    expect(arrived.state.month).toBe(beforeReturn + 1);
    expect(innerVaultReview(arrived.state)?.actual).toBeNull();
    const entered = approachInnerVault().state;
    const old = migrateSave({ ...withoutShadows(entered), version: 91 });
    expect(old.outerSea.innerReview).toBeUndefined();
    const p = seaPlayer(old);
    p.send({ type: "outerSea", action: { kind: "withdraw" } });
    const opening = innerVaultReview(p.state)!;
    expect(opening.actual).toBeNull();
    expect(opening.openingNote).toContain("落招前撤回");
    expect(opening.choices).toHaveLength(3);
    const fought = seaPlayer(entered);
    fought.send({ type: "outerSea", action: { kind: "move", move: "guard" } });
    const legacy = structuredClone(fought.state);
    delete legacy.outerSea.innerReview;
    const continued = dispatch(migrateSave({ ...withoutShadows(legacy), version: 91 }), {
      type: "outerSea", action: { kind: "withdraw" }, id: "inner-review-legacy-withdraw",
    });
    expect(validState(continued)).toBe(true);
    expect(innerVaultReview(continued)?.actual).toBeNull();
    expect(innerVaultReview(continued)?.openingNote).toContain("旧记止于第 1 合");
  });

  it("内府第十六合存活伤退可复盘，致命结算没有返渡机会", () => {
    const nearTimeout = structuredClone(approachInnerVault().state);
    const battle = nearTimeout.outerSea.duel!;
    battle.turn = 15;
    battle.effect = "discern";
    const p = seaPlayer(nearTimeout);
    p.send({ type: "outerSea", action: { kind: "move", move: "guard" } });
    expect(p.state.status).toBe("alive");
    expect(p.state.outerSea.location).toBe("ferry");
    expect(p.state.injury).toBe(nearTimeout.injury + 2);
    expect(innerVaultReview(p.state)?.actual).toMatchObject({ round: 16, matched: true });
    const fatal = structuredClone(nearTimeout);
    fatal.outerSea.duel!.hp = 1;
    const doomed = seaPlayer(fatal);
    doomed.send({ type: "outerSea", action: { kind: "move", move: "strike" } });
    expect(doomed.state.status).toBe("dead");
    expect(doomed.state.outerSea.location).toBe("ruins");
    expect(innerVaultReview(doomed.state)).toBeNull();
  });
  it.each([
    ["share", "seal"],
    ["share", "manual"],
    ["private", "seal"],
    ["private", "manual"],
  ] as const)(
    "%s/%s 两层遗迹、真实成长、机缘兑现与五十年告知",
    (pact, reward) => {
      const p = trip(pact);
      win(p);
      expect(currentLandmark(p.state).title).toBe("外海古渡");
      expect(routeNodes(p.state).filter(n=>n.current).map(n=>n.key)).toEqual(["outer-ferry"]);
      expect(p.state.outerSea.cleared).toBe(1);
      expect(p.state.outerSea.cultivation).toBe(30);
      p.send({ type: "outerSea", action: { kind: "reward", reward } });
      const reportMonth = p.state.month;
      p.send({ type: "outerSea", action: { kind: "report" } });
      expect(p.state.month).toBe(reportMonth);
      expect(p.state.outerSea.notice).toBe(reportMonth);
      expect(p.state.outerSea.last).toContain(pact === "share" ? "你将共用副图摊开" : "将你新勘的支路图推回你手边");
      expect(outerSeaDialogue(p.state.outerSea, "gu")[0]).toContain(pact === "share" ? "副图我带去潮堤" : "旧卷里记的靠岸处");
      expect(outerSeaDialogue(p.state.outerSea, "ye")[0]).toContain(pact === "share" ? "旁边标了潮时" : "要不要画给他们，由你定");
      const before = readiness(p.state);
      p.work(8);
      p.send({
        type: "outerSea",
        action:
          reward === "seal"
            ? { kind: "attune" }
            : { kind: "method", method: "continue" },
      });
      if (reward === "seal") {
        expect(readiness(p.state)).toEqual(before);
        while (p.state.sense < 18) p.send({ type: "advance", activity: "meditate", months: 1 });
        p.send({ type: "treasure", action: { kind: "deploy", item: "tideSeal" } });
      }
      expect(readiness(p.state).damage).toBeGreaterThan(before.damage);
      expect(seaQuote(p.state, { kind: "enter" }).error).not.toBe("");
      const projection = cultivationProjection(p.state, 60, 120);
      const old = p.state.outerSea.cultivation;
      p.send({
        type: "advance",
        activity: "cultivate",
        months: projection.batchMonths,
      });
      expect(p.state.outerSea.cultivation - old).toBe(projection.batchGain);
      while (p.state.outerSea.cultivation < 60)
        p.send({ type: "advance", activity: "cultivate", months: 12 });
      p.work(12);
      p.herbs(6);
      p.send({ type: "outerSea", action: { kind: "prepare" } });
      p.send({ type: "outerSea", action: { kind: "enter" } });
      win(p);
      expect(p.state.outerSea.cleared).toBe(2);
      expect(outerSeaDialogue(p.state.outerSea, "gu")[0]).toContain(pact === "share" ? "旧堤补齐" : "阵眼还在旧桩下");
      expect(outerSeaDialogue(p.state.outerSea, "ye")[0]).toContain(pact === "share" ? "两宗往来册" : "我叫他当面问你");
      expect(p.state.outerSea.seal && p.state.outerSea.manual).toBe(true);
      expect(validState(p.state)).toBe(true);
      expect(migrateSave(JSON.parse(JSON.stringify(p.state)))).toEqual(p.state);
      expect(seaQuote(p.state, { kind: "prepare" }).error).not.toBe("");
    },
  );
  it.each(["share", "private"] as const)("先通内府再问会期（%s）沿用已经完成的交接", pact => {
    const p = approachInnerVault(false, pact);
    win(p);
    const before = p.state;
    expect(before.outerSea.cleared).toBe(2);
    expect(before.outerSea.notice).toBeNull();
    p.send({ type: "outerSea", action: { kind: "report" } });
    expect(p.state.outerSea.last).toContain(pact === "share" ? "新补的堤段" : "封好的原卷匣");
    expect(p.state.outerSea.last).not.toMatch(/把水线抄到|支路图推回/);
    expect(p.state.outerSea.notice).toBe(before.month);
  });
  it("遗迹互斥、撤回不丢行装，双修不叠加且保留旧功法", () => {
    const p = trip("share");
    const s = p.state;
    for (const i of [
      { type: "advance", activity: "work", months: 1 },
      { type: "equip", technique: "blade" },
      { type: "goldenCore", action: { kind: "farShore" } },
    ] as const)
      expect(dispatch(s, { ...i, id: "blocked" })).toBe(s);
    p.send({ type: "outerSea", action: { kind: "withdraw" } });
    expect(p.state.outerSea.prepared).toBe(true);
    p.send({ type: "outerSea", action: { kind: "enter" } });
    win(p);
    p.send({ type: "outerSea", action: { kind: "reward", reward: "manual" } });
    const known = structuredClone(p.state.journey.known),
      training = structuredClone(p.state.growth.training);
    p.send({
      type: "outerSea",
      action: { kind: "method", method: "continue" },
    });
    const a = readiness(p.state);
    p.send({ type: "outerSea", action: { kind: "method", method: "clear" } });
    expect(readiness(p.state).damage).toBe(a.damage - 300);
    expect(readiness(p.state).armor).toBe(a.armor + 400);
    expect(tacticalPreview(p.state, {
move: "guard",
encounter: seaFoe(1),
battle: {hp:20,enemy:185,turn:1},
effect: ""
})!.healing).toBe(0);
    expect(p.state.journey.known).toEqual(known);
    expect(p.state.growth.training).toEqual(training);
  });
  it("未知档、非法机缘、死亡、寿元边界和重复命令拒绝", () => {
    const s = structuredClone(start);
    s.age = s.limit - 6;
    expect(
      dispatch(s, { id: "late", type: "outerSea", action: { kind: "sail" } }),
    ).toBe(s);
    const bad = structuredClone(start);
    bad.outerSea.seal = true;
    expect(validState(bad)).toBe(false);
    expect(() => migrateSave({ ...start, version: 999 })).toThrow();
    const p = trip("share");
    const c = {
      id: "once",
      type: "outerSea",
      action: { kind: "withdraw" },
    } as const;
    const n = dispatch(p.state, c);
    expect(dispatch(n, c)).toBe(n);
    expect(
      dispatch(
        { ...n, status: "dead" },
        { id: "dead", type: "outerSea", action: { kind: "enter" } },
      ).status,
    ).toBe("dead");
  });
  it("长关在五十年会期消息处停下，前期瓶颈不可跨境", () => {
    const p = trip("share");
    win(p);
    p.send({ type: "outerSea", action: { kind: "reward", reward: "seal" } });
    p.send({ type: "outerSea", action: { kind: "report" } });
    let s = structuredClone(p.state);
    s.month = s.outerSea.notice! + 599;
    s.outerSea.cultivation = 60;
    const n = dispatch(s, {
      id: "notice",
      type: "advance",
      activity: "cultivate",
      months: 120,
    });
    expect(n.month - s.month).toBe(1);
    expect(n.outerSea.reminded).toBe(true);
    s = structuredClone(n);
    s.outerSea.cultivation = 298;
    s.cultivationRemainder = 239;
    const cap = dispatch(s, {
      id: "cap",
      type: "advance",
      activity: "cultivate",
      months: 120,
    });
    expect(cap.outerSea.cultivation).toBe(299);
    expect(cap.realm).toBe(2);
    expect(cap.cultivationRemainder).toBe(0);
  });
});

it("outer-sea guidance follows outstanding tide work, supplies and loot", () => {
  const s = structuredClone(start);
  s.outerSea.met = true;
  s.outerSea.location = 'ferry';
  s.outerSea.pact = 'none';
  s.goldenStory.tideComplete = false;
  expect(seaGoal(s)).toContain('到潮堤核实水势');
  s.goldenStory.tideComplete = true;
  expect(seaGoal(s)).toContain('商议观潮记录');
  s.outerSea.pact = 'share';
  s.outerSea.prepared = false;
  expect(seaGoal(s)).toContain('备好行装');
  s.outerSea.prepared = true;
  expect(seaGoal(s)).toContain('行装已备');
  s.outerSea.cleared = 1;
  expect(seaGoal(s)).toContain('查看随身法宝与功法');
});
it("古渡交谈认准已勘过的两处，五十年之约到期后不再预告初会", () => {
  const s = outerSeaCheckpoint();
  const sea = s.outerSea;
  sea.met = true;
  s.goldenStory.observations = ["flow", "gauge"];
  for (const person of ["gu", "ye"] as const)
    expect(outerSeaDialogue(sea, person, s.goldenStory).join("")).toContain("图台");
  sea.pact = "share";
  sea.cleared = 1;
  sea.notice = 1200;
  sea.reminded = true;
  expect(outerSeaDialogue(sea, "gu").join("")).toContain("会谷来信了");
});
