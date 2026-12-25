import type { State } from "../world";
import { mortalCombatRisk } from "../mortality";
import { innerVaultReentry } from "./reentry";
import { seaExpectedMove, seaOpeningDuel, seaQuote, seaRound } from "./rules";
import {flank, replyTell} from "../combat";
import { pinnedScale, seaCanRead, stoneGuardResponse } from "./stone-guard";
import { seaBattleCues } from "./battle-cues";

export function seaBattleTell(duel: NonNullable<State["outerSea"]["duel"]>) {
  const expected = seaExpectedMove(duel);
  const read=seaCanRead(duel,expected)?replyTell(duel,"sea"):"";
  const pin=pinnedScale(duel,expected)?"印下的逆鳞还未合拢。可照常辨影，也可用基础反击迎浪抢攻，未能斩杀会多受反震。":"";
  // The exposed side bypasses the usual tide and its repeat penalty.
  const side = flank(duel, "sea");
  if (side) return read + (side.waiting === "strike" ? "" : pin);
  return read + seaBattleCues(duel.depth)[expected].tell + (stoneGuardResponse(duel, expected)?.hint ?? "") + pin;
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
