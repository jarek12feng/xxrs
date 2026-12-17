import type { Move } from "../combat";
import type { Run } from "./encounter";

export const openings = {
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
export type Opening = keyof typeof openings;
export type Plan = "drawn" | "charged" | "exposed";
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
export function resolvePlan(r: Run, opener: Opening | undefined, move: Move) {
  const effect = (
    name: string,
    damage: number,
    incoming: number,
    plan?: Plan,
    answer = true,
  ) => ({ name, damage, incoming, plan, answer });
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
