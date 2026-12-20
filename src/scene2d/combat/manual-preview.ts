import type { CombatOption } from "./CombatBar.vue";
import { chainChoices, combatArts, moves, type CombatArt } from "../../combat";

// Use the chapter's resolved turn. Do not replay damage, healing, rounding,
// or special defeat rules in the view. Some early encounters hide numbers.
export function visibleTurn(option?: CombatOption) {
  if (!option?.preview || option.disabled || option.concealed) return;
  const f = option.forecast;
  if (!f?.battle) return;
  return { hp: f.battle.hp, enemy: f.battle.enemy, herbs: f.herbs, outcome: f.outcome };
}

function difference(label: string, value: number) {
  return value === 0 ? "" : label + (value > 0 ? " +" : " −") + Math.abs(value);
}

export function turnResult(outcome?: string) {
  return outcome === "loss" ? "本合落败" : outcome === "win" ? "本合取胜" : "";
}

// Only project the player's stance. The next enemy tell is still unknown.
export function nextChain(option: CombatOption, maxHp: number, turn: number) {
  const end = visibleTurn(option);
  if (end?.outcome !== "ongoing") return "";
  const previous = Object.hasOwn(combatArts, option.id) ? combatArts[option.id as CombatArt].move
    : Object.hasOwn(moves, option.id) ? option.id : undefined;
  if (!previous) return "";
  const names = chainChoices({ previous, chain: { hp: end.hp, maxHp, turn: turn + 1 } })
    .map(id => combatArts[id].name);
  return names.length ? "下合可接" + names.join("或") : "";
}

export function compareMoves(current: CombatOption, held: CombatOption) {
  const a = visibleTurn(current), b = visibleTurn(held);
  if (!a || !b) return "";
  const changes = [
    difference("伤敌", b.enemy - a.enemy),
    difference("自身余势", a.hp - b.hp),
    difference("耗草", a.herbs - b.herbs),
  ].filter(Boolean);
  const result = turnResult(a.outcome);
  return (result ? result + " · " : "") + `相比「${held.label}」${changes.join(" · ") || "双方余势与耗草相同"}`;
}
