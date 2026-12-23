import { moves, type Move } from "../combat";
import type { State } from "../world";
import {
  cartMark,
  cartOpening,
  cartResponse,
} from "../nascent-journey/cart-legacy";
import type { Run } from "./encounter";

export const ordinary = {
  whet: {
    move: "discern",
    name: "引锋入鞘",
    hint: "减伤少攻。下合可抢攻，或先守再斩。",
  },
  provoke: {
    move: "strike",
    name: "以伤换势",
    hint: "抢攻，若未击倒则多承伤。下合留势三成内可反扑。",
  },
} as const;
const escort = {
  holdCord: { move: "guard", name: "压绳定势", hint: "守起，先卸劲" },
  splitLoad: { move: "discern", name: "分篓照影", hint: "辨起，分引两劲" },
  turnBlade: { move: "strike", name: "截车回锋", hint: "攻起，抢先手，多承伤" },
} as const;
export const openings = { ...ordinary, ...escort };
export function isEscort(k: string): k is keyof typeof escort {
  return Object.hasOwn(escort, k);
}

const returns = {
  strike: { name: "回车斩", hint: "反击增伤", damage: 19, incoming: 0 },
  discern: { name: "铜盘辨流", hint: "辨影增伤卸力", damage: 13, incoming: -6 },
  guard: {
    name: "轻舟卸浪",
    hint: "守势留劲，减轻下次失手",
    damage: 0,
    incoming: -5,
  },
} as const;
export function escortOption(s: State, r: Run) {
  if (
    r.escorted ||
    !canOpen(s.realm, r) ||
    (s.rift?.phase === "active" && s.rift.rules !== 2)
  )
    return;
  const id = cartOpening(s);
  if (!id) return;
  const action = escort[id],
    finish = returns[cartResponse(s.nascentJourney)];
  return {
    id,
    name: action.name,
    hint:
      "郁青 · " +
      cartMark(s)!.sign +
      "。" +
      action.hint +
      "，下合" +
      finish.hint +
      "。每趟一次",
  };
}

export type Opening = keyof typeof openings;
export type Plan = Move | "drawn" | "charged" | "exposed";
export function isOpening(id: string): id is Opening {
  return Object.hasOwn(openings, id);
}
export function canOpen(realm: number, r: Run) {
  return (
    realm >= 2 && r.layer > 0 && r.battle.turn === 0 && r.outcome === "ongoing"
  );
}
export function desperate(r: Run) {
  return r.battle.hp * 10 <= r.battle.maxHp! * 3;
}

export function standoff(r: Run) {
  switch (r.plan) {
    case "guard":
    case "discern":
    case "strike":
      return (
        "郁青旧式 · 此合接「" +
        moves[r.plan] +
        "」或同路术法可破招，" +
        returns[r.plan].hint +
        "。"
      );
    case "drawn":
      return "对手步步紧逼。此刻抢攻会遭反扑，守住一合则剑意蓄满。";
    case "charged":
      return "剑意已满，反击可截断来招。对手绕到身侧，再守将被破防。";
    case "exposed":
      return desperate(r)
        ? "血气冲顶！趁隙反击可施背水一斩，转守也能卸力。"
        : "对手追着伤处逼近。转守可卸力，余势不超三成时可背水一斩。";
    default:
      return "";
  }
}

// One opening per layer. Alternative responses carry through to the engine, including art and relic checks.
export function resolvePlan(
  r: Run,
  opener: Opening | undefined,
  move: Move,
  s: State,
) {
  const effect = (
    name: string,
    damage: number,
    incoming: number,
    plan?: Plan,
    answer = true,
  ) => ({ name, damage, incoming, plan, answer });
  if (opener && isEscort(opener)) {
    const next = cartResponse(s.nascentJourney);
    if (opener === "holdCord")
      return effect(escort[opener].name, -13, -9, next);
    if (opener === "splitLoad")
      return effect(escort[opener].name, -6, -2, next);
    return effect(escort[opener].name, 6, 9, next);
  }
  if (r.plan === move) {
    const finish = returns[move];
    return effect(finish.name, finish.damage, finish.incoming);
  }
  if (opener === "whet") return effect(openings.whet.name, -14, -8, "drawn");
  if (opener === "provoke")
    return effect(openings.provoke.name, 15, 12, "exposed");
  if (r.plan === "drawn") {
    if (move === "guard") return effect("藏锋", -7, -7, "charged");
    if (move === "strike") return effect("抢攻", 23, 8);
  }
  if (r.plan === "charged") {
    if (move === "strike") return effect("截势断流", 46, -16);
    if (move === "guard") return effect("绕背破防", -8, 16, undefined, false);
  }
  if (r.plan === "exposed") {
    if (move === "guard") return effect("卸去追劲", -8, -15);
    if (move === "strike" && desperate(r))
      return { ...effect("背水一斩", 31, -12), burst: true };
  }
}
