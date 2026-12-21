import type { State } from "../world";

export const poolTactics = {
  spring: {
    name: "长春诀护根", price: 20,
    hint: "破枢后守势护丹，母株吸尽潮毒、回满气势。毒满可伤退，气势耗尽仍陨落。",
  },
  blade: {
    name: "剑经斩链", price: 16,
    hint: "守势护丹后趁石瓣错开破枢，一剑斩断炉链。毒满或气势耗尽仍陨落。",
  },
  breath: {
    name: "归元息听潮", price: 30,
    hint: "积毒达40后守势护丹，炉轮抽潮时辨影。留傀取药并学会药理，免试炉。毒满或气势耗尽仍陨落。",
  },
} as const;

export type PoolTactic = keyof typeof poolTactics;

export function canUsePoolTactic(s: State, tactic: unknown): tactic is PoolTactic {
  return (tactic === "spring" || tactic === "blade" || tactic === "breath") &&
    s.journey?.main === tactic && s.lizhao.location === "inner" &&
    s.lizhao.outerCleared && !s.lizhao.cleared && !s.lizhao.recovery;
}

export function validPoolTactic(s: State, version: number) {
  const d = s.lizhao?.duel;
  if (!d || !Object.hasOwn(d, "tactic")) return true;
  return version >= 124 && s.realm === 2 && d.kind === "inner" &&
    !!d.combatScale && canUsePoolTactic(s, d.tactic);
}
