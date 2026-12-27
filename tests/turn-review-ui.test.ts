// @vitest-environment happy-dom
import { createApp, h, nextTick } from "vue";
import { expect, it } from "vitest";
import { foundationCombatFixture } from "../tools/foundation-combat-fixture";
import { qiBattleCheckpoint } from "../tools/early-combat-checkpoint";
import { dispatch, type Intent } from "../src/core";
import { qiCombatOptions } from "../src/qi-journey/combat-options";
import { autoDecision } from "../src/combat/auto-plan";
import { foundationTurn } from "../src/foundation-journey/combat";
import { recordBattleTurn } from "../src/scene2d/combat/battle-contribution";
import { moves, type Move } from "../src/combat";
import { reviewStart, reviewTurn } from "../src/scene2d/combat/turn-review";
import BattleSettlement from "../src/scene2d/combat/BattleSettlement.vue";

it("旧招只记在实际触发的回合，试算不混入实战", () => {
  const round = { damage: 8500, incoming: 1700, healing: 0, herbs: 0 };
  const moon = reviewTurn("破绽反击", undefined, { ...round, exchange: { sourceArt: "照月锋" } });
  const ink = reviewTurn("凝神辨影", undefined, { ...round, exchange: { imprintName: "照墨诀" } });
  expect(moon.source).toBe("照月锋");
  expect(ink.source).toBe("照墨诀");
  expect(reviewTurn("守势化劲", undefined, round).source).toBeUndefined();
  const trial = reviewTurn("追风连剑", "swordRush", round,
    { ...round, exchange: { sourceArt: "照月锋" } }, "破绽反击");
  expect(trial.source).toBeUndefined();
  expect(trial.alternative?.source).toBe("照月锋");
});

it("章节结算与战斗回执重复时只显示一次，保留不同的后续提示", () => {
  const message = "追风连剑，护泉青鳞蟒气势 −47。取得凝露草。";
  const receipt = { title: "战斗胜利", ritual: null, notes: ["青蟒退入深潭。", "本场交锋：" + message],
    payoff: [" " + message, "回山炼化。"], changes: [], months: 0, tone: "success" as const, next: "", cost: "" };
  const host = document.createElement("div");
  const app = createApp({ render: () => h(BattleSettlement, { receipt, nextLabel: "回到现场" }) });
  app.mount(host);
  try {
    expect(host.textContent?.split(message)).toHaveLength(2);
    expect(host.textContent).toContain("回山炼化。");
  } finally { app.unmount(); }
});

it("古阵铜卫仅余一线时，足量灵草也救不了常规招，复盘先看逆转的一合", () => {
  let s = qiBattleCheckpoint();
  const herbs = s.herbs;
  let contribution: ReturnType<typeof recordBattleTurn>;
  const inputs = [
    { type: "qiJourney", action: "strike", art: "offerBlood" },
    { type: "qiJourney", action: "guard", art: "shedForce" },
    { type: "qiJourney", action: "strike", art: "releaseEdge" },
    { type: "qiJourney", action: "strike", art: "backlash" },
  ] as const satisfies readonly Intent[];
  for (const [i, intent] of inputs.entries()) {
    if (i === 3) {
      const options = qiCombatOptions(s), d = s.qiJourney.duel!;
      expect(s.herbs).toBeGreaterThan(1);
      expect(options.filter(o => !o.disabled && o.forecast?.outcome !== "loss").map(o => o.id)).toEqual(["backlash"]);
      expect(autoDecision(options, d.hp, "style", s.herbs, undefined, {
        units: d, playerMax: d.maxHp!, enemyMax: d.maxEnemy!, enemy: d.enemy, previous: d.effect,
        main: s.journey.main, rules: { defend: false, recover: false, pursue: false },
      })).toBeUndefined();
    }
    contribution = recordBattleTurn(contribution, s, intent, true);
    s = dispatch(s, { ...intent, id: "copper-" + i });
  }
  expect(s.qiJourney.duel).toBeNull();
  expect(s.injury).toBe(0);
  expect(s.herbs).toBe(herbs);
  expect(contribution?.highlight).toMatchObject({ reversal: true, turn: 4 });
  expect(reviewStart(contribution!.sequence!)).toBe(3);
  expect(contribution?.sequence?.[3]).toMatchObject({ outcome: "win", alternative: { outcome: "loss" } });
});

it("战后按实战和同一局面的招式逐合复盘，不改种子、物品和战果", async () => {
  const s = foundationCombatFixture("snow", "blade", "sword");
  const before = structuredClone(s);
  const choices = (Object.keys(moves) as Move[]).map(move => ({ move, turn: foundationTurn(s, move)! }));
  const counter = choices.find(({ turn }) => turn.exchange.correct)!;
  const missed = choices.find(({ turn }) => !turn.exchange.correct && turn.incoming > counter.turn.incoming)!;
  const first = recordBattleTurn(undefined, s, {
    type: "foundationJourney", action: { kind: "move", move: missed.move },
  }, true)!;
  expect(s).toEqual(before);
  expect(first.sequence?.[0]).toMatchObject({
    name: moves[missed.move], damage: missed.turn.damage, incoming: missed.turn.incoming,
    alternative: { name: moves[counter.move], damage: counter.turn.damage, remaining: counter.turn.battle.hp },
  });
  s.foundationJourney.duel = { ...s.foundationJourney.duel!, ...missed.turn.battle, effect: missed.move };
  s.herbs = missed.turn.remainingHerbs;
  const last = foundationTurn(s, "strike", "swordRush")!;
  const contribution = recordBattleTurn(first, s, {
    type: "foundationJourney", action: { kind: "move", move: "strike", art: "swordRush" },
  }, true)!;
  const snapshot = structuredClone(contribution);
  const receipt = { title: "战报", ritual: null, notes: [], changes: [], months: 0, tone: "success" as const, next: "", cost: "", contribution };
  const host = document.createElement("div");
  let continued = 0;
  const app = createApp({ render: () => h(BattleSettlement, { receipt, nextLabel: "回到雪线", onContinue: () => continued++ }) });
  app.mount(host);
  try {
    const details = host.querySelector<HTMLDetailsElement>(".battle-contribution")!;
    expect(details.open).toBe(false);
    details.open = true;
    const steps = host.querySelectorAll<HTMLButtonElement>(".turn-order button");
    const line = () => host.querySelector(".turn-reading")!.textContent;
    expect(line()).toContain("续战第 1 合");
    expect(line()).toContain("若用「" + moves[counter.move] + "」");
    steps[1]!.click();
    await nextTick();
    expect(line()).toContain("续战第 2 合");
    expect(line()).toContain("削势 " + last.damage);
    expect(line()).toContain("若用「破绽反击」");
    expect(steps[1]!.getAttribute("aria-pressed")).toBe("true");
    expect(contribution).toEqual(snapshot);
    expect(continued).toBe(0);
    host.querySelector<HTMLButtonElement>(".settlement-actions button")!.click();
    expect(continued).toBe(1);
  } finally { app.unmount(); }
});

it("只有单合记录时不推测隐藏来招，必败或无改善的替代手段不作提示", () => {
  const round = { damage: 17, incoming: 3, healing: 0, herbs: 0, battle: { hp: 7 } };
  const missed = { ...round, exchange: { correct: false } };
  const other = { ...round, exchange: { correct: true } };
  expect(reviewTurn("试探", undefined, round, null, undefined, () => { throw Error(); }).alternative).toBeUndefined();
  expect(reviewTurn("试探", undefined, missed, null, undefined, () => other).alternative).toBeUndefined();
  expect(reviewTurn("试探", undefined, missed, null, undefined, () =>
    ({ ...other, damage: 30, outcome: "loss" })).alternative).toBeUndefined();
});
