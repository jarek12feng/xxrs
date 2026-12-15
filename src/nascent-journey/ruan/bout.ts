import type { State } from "../../world";
import { resolveTurn, type Move } from "../../combat";
import { readiness, tacticalPreview } from "../../combat/game";
import { inherited, opponent } from "./record";

export function ruanTell(s: State) {
  const d = s.nascentJourney.ruan?.duel;
  if (!d) return "";
  if (d.turn === 1)
    return (
      (inherited(s)
        ? "她反转灯芯，正是你传给贺崇的回灯式。抢攻会被借力。"
        : "她忽然把剑尖偏开半寸。") + (s.nascentJourney.ruan?.trace ? "灯印上的旧痕已经验过。" : "此合辨势可验出旧痕。")
    );
  return [
    "阮芷提灯压低，剑影贴地而来。",
    "灯影一分为二，脚下却只有一条水纹。",
    "剑势回撤，袖边露出半寸空隙。",
  ][d.turn % 3]!;
}
export function ruanRound(s: State, move: Move) {
  const d = s.nascentJourney.ruan?.duel;
  if (!d) return null;
  const echo = inherited(s) && d.turn === 1 && move === "strike";
  const exchange = tacticalPreview(s, {
    battle: d,
    power: readiness(s, 1),
    encounter: opponent(s),
    move,
    effect: "none",
    useHerbs: false,
    adjustments: echo
      ? [
          {
            phase: "exchange",
            damage: -18,
            incoming: 16,
            note: "她反扣回灯式，借走你这一剑的余势。",
          },
        ]
      : [],
  })!;
  return resolveTurn(d, exchange, { turnLimit: 6, resolution: "journey" });
}
