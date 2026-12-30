import { moves, type Move, type BattleState } from "./types";

export function forecastHint(
  r: {
    herbs: number;
    damage: number;
    incoming: number;
    healing: number;
    counterRisk: boolean;
  },
  hidden: boolean,
  correct: boolean,
) {
  const cost = r.herbs ? "耗草 " + r.herbs + " · " : "";
  if (hidden) return cost + "待看虚实";
  return (
    cost +
    (correct ? "破招 · " : "") +
    "破敌 " +
    r.damage +
    " · 承伤 " +
    r.incoming +
    (r.healing ? " · 回气 " + r.healing : "") +
    (r.counterRisk ? " · 防反击" : "")
  );
}

export function defeatNote(
  d: BattleState,
  correct: boolean,
  expected: Move,
  skill?: string,
) {
  const last = skill || "这一招";
  return (
    (d.hp ? "十二合已尽" : "气势耗尽") +
    "，敌余 " +
    d.enemy +
    "。" +
    (!correct
      ? last + "可用" + moves[expected] + "拆解。"
      : d.hp
        ? "试着抢攻破阵。"
        : "下一战留力接末招。")
  );
}
