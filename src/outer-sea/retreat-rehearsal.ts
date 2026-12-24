import type { State } from "../world";
import { mortalCombatRisk } from "../mortality";
import { innerVaultReentry } from "./reentry";
import { seaExpectedMove, seaOpeningDuel, seaQuote, seaRound } from "./rules";
import { stoneGuardResponse } from "./stone-guard";
import { seaBattleCues } from "./battle-cues";

export function seaBattleTell(duel: NonNullable<State["outerSea"]["duel"]>) {
  const expected = seaExpectedMove(duel);
  return seaBattleCues(duel.depth)[expected].tell + (stoneGuardResponse(duel, expected)?.hint ?? "");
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
