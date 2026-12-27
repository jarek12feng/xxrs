import { earnedName } from "../techniques/earned";
import type { State } from "../world";
import {
  executeBattleAction,
  startBattle,
  type BattleState,
  type CombatArt,
  type CombatAdjustment,
  type CombatEncounter,
  type Move,
} from "../combat";
import { gameArtContext, gameArtError, gameArts, readiness } from "../combat/game";
import { openRival, validRival } from "../combat/rivals";
import { rivalExchange } from "../combat/rival-exchange";

export type SwordDuel = BattleState & { previous?: Move };
type SwordOpponent = CombatEncounter & { name: string };
export function startSwordDuel(s: State, foe: SwordOpponent): SwordDuel {
  return { ...startBattle(readiness(s, 1).hp, foe.hp), ...openRival(s.version, foe.name) };
}
export function validSwordHistory(d: SwordDuel, name: string, version = Infinity) {
  return (!Object.hasOwn(d, "previous") || (d.turn > 0 && ["strike", "guard", "discern"].includes(d.previous!))) &&
    validRival(version, d, name, d.previous);
}

export function swordContext(s: State, d: SwordDuel, e: CombatEncounter, power = readiness(s, 1)) {
  return gameArtContext(s, {
    dueling: d.rival?.pools,
    previous: d.previous ?? "none",
    chain: { hp: d.hp, maxHp: power.hp, turn: d.turn },
    opponent: "human",
    tell: e.pattern[d.turn % e.pattern.length]!,
    terrain: s.nascentJourney.people?.duel ? "frost" : "wet",
  });
}

// These duels use the original unscaled sword rules. Only an explicit art may spend herbs.
export function swordExchange(
  s: State,
  d: SwordDuel,
  encounter: CombatEncounter & { name?: string },
  move: Move,
  art?: CombatArt,
  adjustments: CombatAdjustment[] = [],
) {
  const power = readiness(s, 1);
  const context = swordContext(s, d, encounter, power);
  if (gameArtError(context, move, art)) return null;
  const round = executeBattleAction(d, s.herbs, { turnLimit: 6, resolution: "journey" }, () =>
    rivalExchange(s, encounter.name ?? "", {
      counterplay: { foe: "spar", realm: s.realm, fixedUnits:true },
      battle: d,
      power,
      encounter,
      move,
      adjustments,
      effect: context.previous,
      fixedRewardPrevious: d.previous,
      useHerbs: !!art,
      art: art ? { id: art, context } : undefined,
    }),
  );
  if (!round) return null;
  const imprint = earnedName(round.exchange.note);
  const name = art && gameArts(context).find((a) => a.id === art)?.name;
  return {
    ...round,
    battle: { ...round.battle, previous: move },
    imprint,
    technique: (round.exchange.resultText ? round.exchange.resultText + "。" : "") +
      (imprint ? "「" + imprint + "」" : "") + (name
      ? name +
        (round.herbs ? "，耗草 " + round.herbs : "") +
        (round.healing ? "，回气 " + round.healing : "") +
        "。"
      : ""),
  };
}
