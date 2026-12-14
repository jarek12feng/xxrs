import type { State } from "../world";
import type { Move } from "../expedition/content";
import type { CombatAdjustment } from "../combat";

type SpringBeat = {
  tell: string;
  responses: readonly [Move, ...Move[]];
  adjustments?: Partial<Record<Move, CombatAdjustment>>;
};

const beats = {
  exposed: {
    tell: "岩獾撞上守势，翻身露腹。此刻反击可直取软腹。",
    responses: ["strike"],
    adjustments: { strike: { phase: "power", damage: 4, note: "岩獾露腹，反击直中软处，伤害 +4。" } },
  },
  turnBack: {
    tell: "岩獾贴地折返，背甲仍紧。辨影看清它从哪侧扑来。",
    responses: ["discern"],
  },
  flank: {
    tell: "你看清了青蟒的七寸。守势卸尾，或冒险反击。",
    responses: ["guard", "strike"],
    adjustments: {
      strike: { phase: "exchange", damage: 4, incoming: 7, note: "抢攻七寸，伤害 +4，未击退时多承伤 7。" },
    },
  },
  coil: {
    tell: "青蟒已缠上脚踝。用守势挣脱，强攻会被拖入水中。",
    responses: ["guard"],
    adjustments: { strike: { phase: "power", armor: -4, note: "缠足时强攻，收势不及，多承伤 4。" } },
  },
} as const satisfies Record<string, SpringBeat>;

// Only use the committed previous move. A missed opening must survive save/load.
export function springBeat(s: State, identity: string, pattern: readonly Move[]): SpringBeat | undefined {
  const q = s.qiJourney, d = q.duel;
  if (q.gates || q.trial || !d?.turn || d.effect === "none") return;
  if (q.node === 1 && identity === "redback-badger" && d.turn % pattern.length === 1)
    return d.effect === "guard" ? beats.exposed : beats.turnBack;
  // Later sweeps can follow the medicine feint instead of a reflection.
  if (q.node === 3 && identity === "spring-python" && d.turn === 1 && !medicineOpening(s, identity))
    return d.effect === "discern" ? beats.flank : beats.coil;
}

// The same visible opening drives enemy intent, preview and settlement.
export function medicineOpening(s: State, identity: string) {
  const q = s.qiJourney;
  return !q.trial && identity === "spring-python" && q.route === "medicine" && q.duel?.effect === "guard";
}
export function qiTacticalCue(s: State, identity: string) {
  if (identity !== "spring-python" || s.qiJourney.trial) return "";
  if (medicineOpening(s, identity))
    return "护身药气引得青蟒偏头，颈下鳞缝已露。这一合可抢攻，也可趁它偏头稳住气息。";
  return s.qiJourney.route === "medicine"
    ? "行前护身药仍有余气：守住一合便能诱它偏头，下合露出鳞缝；无需另耗药引。"
    : "青蟒循水游动。可以追着鳞缝抢攻，也可辨清倒影，保留气势应对下一扑。";
}
export function qiExpectedMove(s: State, identity: string, pattern: readonly Move[]) {
  return medicineOpening(s, identity) ? "strike"
    : springBeat(s, identity, pattern)?.responses[0] ?? pattern[s.qiJourney.duel!.turn % pattern.length]!;
}
