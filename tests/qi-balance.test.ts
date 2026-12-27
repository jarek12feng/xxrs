import { it, expect } from "vitest";
import { createGame, dispatch, migrateSave, type State, type Intent } from "../src/core";
import {
  arenaMove,
  stances,
  artStance,
  arenaArts,
  turnPreview,
  rivals,
  duelIntent,
  type Stance,
} from "../src/social";
import { foundationStep } from "../tools/foundation-playthrough";
import { qiEnemy, qiPower, qiArtContext, qiError } from "../src/qi-journey/rules";
import { qiCombatOptions } from "../src/qi-journey/combat-options";
import { arenaAutoForecast } from "../src/arena/forecast";
import { obscuredExchange } from "../src/arena/formation";
import { autoDecision, availableStyle, type AutoChoice } from "../src/combat/auto-plan";
import { combatArts, type CombatArt } from "../src/combat/arts";
import type { Move } from "../src/combat";
import { safeExchange } from "../src/scene2d/combat/auto-response";

const rules = { recover: false, defend: false, pursue: false };
it("未看清来招时只按战术和可用资源选择，不偷看哪一项能赢", () => {
  const pick = (best: string, hidden: boolean, planned?: string) => {
    const options = ["strike", "discern", "guard", "swordRush", "releaseEdge"].map((id) => ({
      id,
      concealed: hidden,
      forecast: { damage: best === id ? 50 : 2, incoming: best === id ? 0 : 12, healing: 0, herbs: 0 },
    }));
    return autoDecision(options, 30, "style", 1, planned, {
      main: "blade",
      previous: "guard",
      rules,
      playerMax: 40,
      enemy: 50,
      enemyMax: 60,
    })?.id;
  };
  expect(pick("guard", true)).toBe(pick("discern", true));
  expect(pick("releaseEdge", true)).not.toBe("releaseEdge");
  expect(pick("strike", true, "discern")).toBe("discern");
  expect(pick("guard", false)).toBe("guard");
  expect(pick("discern", false)).toBe("discern");
});

it("来势未明时，原招会败就停手，不根据其他招的伤害改选", () => {
  const options = ["swordRush", "guard", "discern"].map((id) => ({
    id,
    concealed: true,
    forecast: { damage: 10, incoming: id === "swordRush" ? 20 : 0, healing: 0, herbs: 0 },
  }));
  expect(autoDecision(options, 20, "aggressive", 1)).toBeUndefined();
  expect(autoDecision(options, 21, "aggressive", 1)?.id).toBe("swordRush");
  expect(autoDecision(options, 20, "aggressive", 1, "guard")?.id).toBe("guard");
  const risky = [{ id: "discern", concealed: true, forecast: { damage: 5, incoming: 15, healing: 0, herbs: 0 } }];
  expect(autoDecision(risky, 20, "balanced", 1)).toBeUndefined();
  expect(autoDecision(risky, 21, "balanced", 1)?.id).toBe("discern");
  expect(autoDecision(risky, 20, "balanced", 1, "discern")?.id).toBe("discern");
});

function send(s: State, a: Intent) {
  const n = dispatch(s, {
    ...a,
    id:
      "qi-balance-" +
      s.seen.length +
      "-" +
      s.month +
      "-" +
      (s.qiJourney.duel?.turn ?? s.social.arena.duel?.turn ?? 0) +
      "-" +
      a.type,
  });
  if (n === s) throw Error(JSON.stringify(a) + " " + [s.qi, s.stones, s.injury, s.herbs]);
  return n;
}
function auto(s: State, budget: number) {
  const initial = s.herbs;
  while (s.social.arena.duel || s.qiJourney.duel) {
    const d = s.social.arena.duel,
      q = s.qiJourney.duel!;
    const options: AutoChoice[] = d
      ? [
          ...(Object.keys(stances) as Stance[]).map((k) => ({
            id: arenaMove(k),
            ...arenaAutoForecast(turnPreview(s, k)),
          })),
          ...arenaArts(s).map((a) => ({
            id: a.id,
            detail: a.error || a.hint,
            ...arenaAutoForecast(turnPreview(s, artStance(a.move), a.id)),
          })),
        ].map((o) => ({ ...o, concealed: obscuredExchange(d) }))
      : qiCombatOptions(s);
    const main = availableStyle(s.journey.main, options);
    const hp = d?.hp ?? q.hp;
    const decision = autoDecision(
      options,
      hp,
      main ? "style" : "balanced",
      Math.min(s.herbs, budget - initial + s.herbs),
      undefined,
      {
        main,
        units: q ?? undefined,
        rules,
        previous: d ? (d.previous ?? "") : q.effect,
        heavy: d ? duelIntent(s) === "endure" : qiArtContext(s)?.tell === "guard",
        playerMax: d ? d.maxHp : qiPower(s).hp,
        enemy: d ? d.enemyHp : q.enemy,
        enemyMax: d ? rivals[d.opponent]!.hp : qiEnemy(s)!.hp,
      },
    );
    const chosen = options.find((o) => o.id === decision?.id);

    if (!chosen || !safeExchange({ ...chosen, label: chosen.id }, hp)) return { s, stop: true };
    const key = chosen.id,
      art = Object.hasOwn(combatArts, key) ? (key as CombatArt) : undefined,
      move = art ? combatArts[art].move : (key as Move);
    s = send(s, d ? { type: "arenaTurn", stance: artStance(move), art } : { type: "qiJourney", action: move, art });
    expect(initial - s.herbs).toBeLessThanOrEqual(budget);
  }
  return { s, stop: false };
}
function read(s: State) {
  while (s.qiJourney.duel || s.social.arena.duel) {
    const d = s.social.arena.duel;
    const tell = d ? arenaMove(duelIntent(s)!) : qiArtContext(s)!.tell;
    const art =
      !d && s.qiJourney.node === 3 && tell === "guard" && s.qiJourney.duel!.effect === "strike"
        ? "shedForce"
        : !d && s.qiJourney.node === 3 && tell === "strike" && s.qiJourney.duel!.effect === "guard"
          ? "releaseEdge"
          : tell === "strike" &&
              s.journey.main === "blade" &&
              (d ? d.previous : s.qiJourney.duel!.effect) !== "strike"
            ? "swordRush"
            : undefined;
    s = send(s, d ? { type: "arenaTurn", stance: duelIntent(s)!, art } : { type: "qiJourney", action: tell, art });
  }
  return s;
}
function route(seed: number) {
  let s = createGame("林昭", "sword", seed, "insightful", "male");
  function go(a: Intent) {
    if (a.type === "advance" && a.activity === "work") throw Error("work");
    s = send(s, a);
  }
  while (s.qi < 120) go(foundationStep(s));
  for (let i = 0; i < 2; i++) {
    go(i === 0 ? { type: "arenaScout", flag: true } : { type: "arenaScout" });
    go({ type: "arenaStart" });
    s = auto(s, 1).s;
    expect(s.social.arena.wins).toBe(i + 1);
  }
  while (s.qi < 239 || s.pending) {
    if (s.pending) go(foundationStep(s));
    else go({ type: "advance", activity: "cultivate", months: 12 });
  }
  if (s.injury) go({ type: "advance", activity: "rest", months: 3 });
  while (s.sense < 8) go({ type: "advance", activity: "meditate", months: 3 });
  for (const action of ["prep:wander:prepare", "prep:wander:careful", "prep:wander:trial"] as const)
    go({ type: "qiJourney", action });
  s = auto(s, 1).s;
  expect(s.qiJourney.duel).toBeNull();
  go({ type: "qiJourney", action: "enter:array" });
  s = auto(s, 1).s;
  expect(s.qiJourney.node).toBe(2);
  go({ type: "qiJourney", action: "sense" });
  return s;
}
it("不劳作的剑修能靠读招过泉，淬脉时要取舍，交一次蟒蜕可继续", () => {
  const python = route(42);
  expect(python.qiJourney.node).toBe(3);
  const automatic = auto(python, 1);
  expect(automatic.stop).toBe(true);
  expect(automatic.s.qiJourney.duel!.hp).toBeGreaterThan(0);
  expect(automatic.s.qiJourney.essence).toBe(false);
  expect(automatic.s).toBe(python);
  const won = read(automatic.s);
  expect(won.qiJourney.essence).toBe(true);
  expect(won.qiJourney.last).toContain("拾得散落灵石 4 枚");
  expect(read(migrateSave(python))).toEqual(won);
  expect(won.stones).toBe(28);
  const supplied = send(won, { type: "supplies" });
  expect(supplied.stones).toBe(20);
  expect(qiError(supplied, "refine")).toContain("灵石");
  const met = send(supplied, { type: "qiJourney", action: "person:scout" });
  const paid = send(met, { type: "qiJourney", action: "reward:scales-money" });
  expect(paid.stones - met.stones).toBe(24);
  expect(qiError(paid, "reward:scales-money")).toBeTruthy();
  const refined = send(paid, { type: "qiJourney", action: "refine" });
  expect(refined.qiJourney.gates).toBe(1);
  const late = send(refined, { type: "advance", activity: "cultivate", months: 12 });
  function challenge(start: State) {
    return send(send(start, { type: "arenaScout" }), { type: "arenaStart" });
  }
  const survey = send(late, { type: "qiJourney", action: "markSpring" });
  expect(survey.stones).toBe(late.stones + 20);
  expect(survey.month).toBe(late.month);
  expect(qiError(survey, "commission:survey")).toBeTruthy();
  expect(qiError(survey, "markSpring")).toBeTruthy();
  const bare = challenge(late);
  expect(auto(bare, 1).stop).toBe(true);
  expect(read(bare).social.arena.wins).toBe(2);
  const trained = send(send(late, { type: "prepare", kind: "retreat" }), { type: "prepare", kind: "retreat" });
  const armored = send(trained, { type: "equip", technique: "guard" });
  expect(armored.stones).toBe(4);
  const equipped = challenge(armored);
  expect(auto(equipped, 1).stop).toBe(true);
  expect(read(equipped).social.arena.wins).toBe(3);
});
