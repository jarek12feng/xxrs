import type { State } from "../world";
import { mortalCombatRisk } from "../mortality";
import { innerVaultReentry } from "./reentry";
import { seaFoe, seaOpeningDuel, seaQuote, seaRound } from "./rules";

export function seaBattleTell(duel: NonNullable<State["outerSea"]["duel"]>) {
  const move = seaFoe(duel.depth).pattern[duel.turn % 3];
  return move === "guard"
    ? "石臂挟潮横扫，浪墙迎面压来。"
    : move === "discern"
      ? "阵眼轮流明灭，真正的灵流藏在暗处。"
      : "石卫回身归位，胸前石缝短暂露出。";
}

/** The rehearsal uses this character's real opening and a hypothetical low-vigor turn. */
export function innerVaultRehearsal(s: State) {
  const duel = seaOpeningDuel(s, 2);
  const opening = { ...s, outerSea: { ...s.outerSea, duel } };
  const strike = seaRound(opening, "strike")!;
  const vigor = Math.max(1, Math.min(duel.hp, strike.exchange.incoming));
  const example = { ...opening, outerSea: { ...opening.outerSea, duel: { ...duel, hp: vigor } } };
  const choices = ([
    { move: "guard", label: "守势" },
    { move: "strike", label: "反击" },
  ] as const).map(({ move, label }) => {
    const round = seaRound(example, move)!;
    return {
      move,
      label,
      incoming: round.exchange.incoming,
      remaining: round.battle.hp,
      risk: mortalCombatRisk(round),
    };
  });
  const back = { ...s, outerSea: { ...s.outerSea, location: "ferry" as const } };
  return {
    tell: seaBattleTell(duel),
    vigor,
    choices,
    retreatMonths: seaQuote(example, { kind: "withdraw" }).months,
    reentry: innerVaultReentry(back),
  };
}
