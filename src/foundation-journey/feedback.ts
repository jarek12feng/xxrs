import { pursuitReading, swordPursuit } from "./sword-pursuit";
import { combatArts, type CombatArt, type Move } from "../combat";
import type { Intent, State } from "../world";
import { foundationExchange, foundationPower } from "./combat";
import { challenges } from "./content";
import { wellOpening, wellOpeningWindow } from "./well-entry";

export interface CombatFeedback {
  art?: CombatArt;
  move?: Move;
  turn: number;
  foe: string;
  enemy: { before: number; after: number; max: number };
  player: { before: number; after: number; max: number };
  damage: number;
  incoming: number;
  healing: number;
  herbs: number;
  technique?: string;
  effects: string[];
  pursuit?: string;
  swordContact?: ReturnType<typeof swordPursuit>;
  outcome: "win" | "loss" | "ongoing";
}
// Transient presentation only. The caller publishes this after persistence succeeds.
export function combatFeedback(
  before: State,
  after: State,
  intent: Intent,
): CombatFeedback | null {
  const d = before.foundationJourney.duel;
  if (
    before === after ||
    !d ||
    intent.type !== "foundationJourney" ||
    intent.action.kind !== "move"
  )
    return null;
  const next = after.foundationJourney.duel;
  const won =
    !before.foundationJourney.won.includes(d.id) &&
    after.foundationJourney.won.includes(d.id);
  if (next && (next.id !== d.id || next.turn !== d.turn + 1)) return null;
  if (
    !next &&
    !won &&
    after.foundationJourney.last === before.foundationJourney.last
  )
    return null;
  const p = foundationExchange(before, intent.action.move, intent.action.art,intent.action.order)!;
  const enemy = next?.enemy ?? Math.max(0, d.enemy - p.damage);
  const lethal = won && !enemy;
  const incoming = lethal ? 0 : Math.min(d.hp, p.incoming);
  const healing = lethal ? 0 : p.healing;
  const player =
    next?.hp ?? (lethal ? d.hp : Math.max(0, d.hp - incoming) + healing);
  const effects: string[] = [];
  if (intent.action.art) effects.push(combatArts[intent.action.art].name);
  if (p.imprintName) effects.push(p.imprintName);
  if (p.effects.includes("blade-counter")) effects.push("循隙反击");
  if (p.effects.includes("spring-guard") && !won) effects.push("固护减伤");
  if (p.effects.includes("array-discern")) effects.push("辨影破核");
  if (p.effects.includes("circulation")) effects.push("周天贯流");
  if (p.effects.includes("inheritance")) effects.push("沉井传承");
  if (p.effects.includes("pact-manual")) effects.push("照玄护脉法");
  if (wellOpeningWindow(before) && intent.action.move === "strike") effects.push(wellOpening.result);
  if (healing) effects.push(`回春 +${healing}`);
  return {
    technique:p.imprintName,
    swordContact: intent.action.art === "swordRush" ? swordPursuit(before) : undefined,
    pursuit: pursuitReading(before, intent.action.move, intent.action.art, won),
    art: intent.action.art,
    move: intent.action.move,
    turn: d.turn + 1,
    foe: challenges[d.id].foe,
    enemy: { before: d.enemy, after: enemy, max: d.maxEnemy ?? challenges[d.id].hp },
    player: { before: d.hp, after: player, max: d.maxHp ?? foundationPower(before).hp },
    damage: d.enemy - enemy,
    incoming,
    healing,
    herbs: before.herbs - after.herbs,
    effects,
    outcome: won ? "win" : next ? "ongoing" : "loss",
  };
}
