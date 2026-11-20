import { executeBattleAction, startRealmBattle, type CombatArt, type Move } from "../combat";
import type { State } from "../world";
import { foundationExchange, foundationPower } from "./combat";
import { challenges } from "./content";
import type { FoundationJourney } from "./state";

// Ranked bouts unlock in order. After rank1 only Zhou can leave a new loss receipt.
export function zhouLossRound(s: State): number | undefined {
  const { wins, losses, last } = s.foundationJourney.board;
  if (wins.length !== 1 || wins[0] !== "rank1" || !losses || !last.includes("本场败退")) return;
  const round = Number(/^第 (\d+) 合/.exec(last)?.[1]);
  if (round >= 1 && round <= 12) return round;
}

export function canSparWithZhou(s: State) {
  return s.realm === 1 && s.status === "alive" && !s.pending &&
    !s.foundationJourney.duel && !s.social.scene && !s.social.arena.duel &&
    !s.expedition.duel && !s.wayfaring.trip && s.outerSea.location === "home" &&
    s.secretPact.site === "away" &&
    (s.foundationJourney.board.wins.includes("rank2") || zhouLossRound(s) !== undefined);
}

/** Only these temporary values vary during sparring. Nothing enters the save pipeline. */
export interface ZhouPractice {
  duel: NonNullable<FoundationJourney["duel"]>;
  herbs: number;
}

export function startZhouPractice(s: State, round = 1): ZhouPractice {
  const rival = challenges.rank2;
  return {
    duel: {
      ...startRealmBattle(s, foundationPower(s).hp, rival.hp, rival.realm),
      turn: round - 1, id: "rank2", ruleset: 2, effect: "none", aid: s.foundationJourney.aid,
    },
    herbs: s.herbs,
  };
}

export function practiceView(s: State, practice: ZhouPractice): State {
  return { ...s, herbs: practice.herbs, foundationJourney: { ...s.foundationJourney, duel: practice.duel } };
}

export function practiceExchange(view: State, move: Move, art?: CombatArt) {
  const duel = view.foundationJourney.duel!;
  const result = executeBattleAction(duel, view.herbs, { turnLimit: 12, resolution: "journey" },
    () => foundationExchange(view, move, art));
  if (!result) return null;
  return {
    ...result,
    practice: { herbs: result.remainingHerbs, duel: { ...duel, ...result.battle, effect: move } },
  };
}
