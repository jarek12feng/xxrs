export { secretBeat, breakWard } from "./secret-trial";
export { readSigns, visibleCast } from "./signs";
/** Public, framework-independent battle interface. No story, storage, clock or global state. */
export { enemyCounter } from "./counterplay";
export { chainLabel, chainChoices, isChainArt, type ChainWindow, type ChainArt } from "./chain";
export { ascendants, atEscapeThreshold, ascendantTrigger, ascendantReaction, type Ascendant } from "./ascendant";
export { rareRelics, resonance, type Rare } from "./rare";
export { moves } from "./types";
export { readExchange, recordRead, validReadings, type Readings, defeatNote } from "./volume-feedback";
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
export { planDuel, duelExchange, startDuelPools, validDuelPools, duelMana, duelManaError, duelArtCost,
  type DuelStyle, type DuelSkill, type DuelPlan, type DuelPools, type DuelView, type DuelImpact } from "./duel";
export { rescueMoves, thunderMoves, lizhaoMovesByFoe } from "./move-labels";
export { maxSequence, type AutoSituation, type AutoRules, type AutoStrategy, autoDecision, availableStyle, openingProblem, reservedHerbs, sequenceIndex } from "./auto-plan";
export { styleOpening } from "./style-opening";
export { applyCombatArt, combatArtHerbs, mainCombatArt, combatArts, artElements, knownCombatArts, combatArtError, combatArtHint, tideCutForm } from './arts';
export type { CombatArt, CombatTool, ArtContext, SpellElement } from './arts';

export { combatUnit, activeCombatScale, startRealmBattle, battleLimits, rawEnemy, validCombatScales, combatValidationState } from "./scale";

export { combatText } from "./format";
export { tacticalEffects, arenaSpring } from "./technique-effects";

export { freshSpirit, orderReason, spiritExchange, spiritOrders, validSpirit, type SpiritOrder, type SpiritPool } from "./spirit-order";
export { draw } from "./random";
export { activeForm, learnedForm, signNames, type Sign, type Insight } from "./field-forms";
export { rivalUnderPressure, rivalResponses } from "./rival-pressure";

export {recordRhythm} from "./turning-point";
export { coveredBeat, loopBeat } from "./cross-step";
export { accord, accordTool, accordRecipe, type AccordTool } from "./accord";
export { readBack, readWarning, anticipated } from "./read-back";
export { flank, type Field as BattleField } from "./flank";
export { schools as pursuitSchools, type Pursuit } from "./pursuit";
export {openingFlow, prediction, replyTell, mixedSequence} from "./reply";
export { rivalLoadout, validRival, openRival, rivalIntent, rivalCast, nextRival, type RivalCastData, type RivalMemory } from "./rivals";
export { ordinary, schools, schoolName, sects, tempers, temperName, roles, type Origin } from "./ordinary";
export { echoNames, echoCreature, type EchoName, type SparOpponent } from "./creatures";
export { duelCast } from "./duel";
export { chainWindow } from "./chain";
export { manualCast, type MainForm } from "./manual-arts";
export { isLineageEffect, isManualRelease, type LineageEffect, type TechniqueCast } from "./technique-move";
export { lineageArts, lineageAccess, lineageReady, isLineageArt, type LineageArt } from "./lineage-arts";

export { companions, companionTurn, companionHint, validForge, type Forge, type Companion } from "./companion-relic";
export { blindResponse, preparation, vesselEcho, vesselTurn, vesselResponse, vesselHint } from "./build-plan";
export { thunderFork, thunderForm, trialCurrent, channelExchange, type Channel, lostFooting, returningWave, settleWave, rideWave, trialBeat, trialExchange, trialSetup } from "./trial";
