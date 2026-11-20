/** Public, framework-independent battle interface. No story, storage, clock or global state. */
export { moves } from "./types";
export type {
  Move,
  BattleState,
  CombatPower,
  CombatEncounter,
  CombatProfile,
  TurnExchange,
  BattleOutcome,
  CombatEffect,
  CombatAdjustment,
} from "./types";
export { previewAction, type ActionContext } from "./engine";
export { startBattle, resolveTurn, type TurnPolicy } from "./turn";

export {
  arenaBonuses,
  previewArenaAction,
  resolveArenaAction,
  type ArenaContext,
  type ArenaBattle,
  type ArenaProfile,
  type ArenaStance,
} from "./arena";

export {
  previewEncounter,
  resolveEncounter,
  type EncounterProfile,
  type EncounterPreview,
} from "./encounter";

export { executeBattleAction } from "./action";
export { combatArts, artElements, knownCombatArts, combatArtError, combatArtHint, tideCutForm } from './arts';
export type { CombatArt, CombatTool, ArtContext, SpellElement } from './arts';

export { combatUnit, activeCombatScale, startRealmBattle, battleLimits, rawEnemy, validCombatScales, combatValidationState } from "./scale";

export { combatText } from "./format";
export { tacticalEffects, arenaSpring } from "./technique-effects";

export { freshSpirit, orderReason, spiritExchange, spiritOrders, validSpirit, type SpiritOrder, type SpiritPool } from "./spirit-order";
