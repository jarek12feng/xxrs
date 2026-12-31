import {nascentStage} from "../nascent-journey/growth";
import type { SparOpponent } from "./creatures";
import { duelExchange } from "./duel";
import { nextRival, rivalIntent } from "./rivals";
import {fieldRead} from "../field-signs/battle-read";
import {flank} from "./flank";
import {practicedTools} from "../equipment/victory-arts";
import {accord,followThrough,practicedOpening} from "./accord";
import {discoveryTurn} from "../progression/hidden-site-content";
import {turningPoint} from "./turning-point";
import { sealTurn } from "../retreat-rift/tempering";
import {vaultTurn} from "../sect-return/reward";
import { inheritedTurn } from "../techniques/continuity";
import { earnedTurn } from "../techniques/earned";
import { sealExchange } from "../secret-pact/inner-seal";
import { lineageTurn } from "./lineage-turn";
import { lineageAccess } from "./lineage-arts";
export { chainWindow } from "./chain";
import { chainChoices, chainHint, isChainArt } from "./chain";
import { ascendants } from "./ascendant";
import { rareRelics, resonance } from "./rare";
import { activeForm } from "./field-forms";
import { insightOf } from "../field-signs/signs";
import { activeCombatScale } from "./scale";
import { combatArts, combatArtHint, combatArtError, knownCombatArts, type ArtContext, type CombatArt, type Move } from "./index";
import { correctResponse } from "./types";
import { combatSense, spiritReadiness } from "../spirit";
import { artResponse, artTraining } from "./attributes";
import { techniqueCombatProfile, techniquePower } from "../techniques";
/** Game-state adapter. The combat engine itself never imports world or story modules. */
import {
  combatTools,
  equipmentPower,
  evaluateEquipment,
  equipmentTurnEffect,
} from "../equipment";
import { realmPressure } from "../realm-pressure";
import { mainTraining, supportTraining } from "../growth";
import type { State } from "../world";
import { previewAction, type ActionContext, type CombatPower } from "./index";

export function attributeDamage(s: State, mastery = s.mastery) {
  return Math.floor((combatSense(s.sense) + s.study * 2 + mastery + s.foundation) / 4);
}

export function combatTraining(s: State) {
  const { root, wisdom, study, mastery } = s;
  return artTraining({ root, wisdom, study, mastery, effectiveSense: spiritReadiness(s).effectiveSense });
}

function ascendantPower(s: State) {
  const id = s.treasures.ascendant?.active;
  return id ? ascendants[id] : { damage: 0, armor: 0 };
}

function unscaledReadiness(s: State) {
  const soul = s.realm===3 && s.high ? nascentStage(s.high.power) : 0;
  const layers = s.realm === 0 && s.qiJourney?.volume ? Math.min(3, Math.floor(s.qi / 120)) : 0;
  const technique = techniquePower(s);
  const relic = ascendantPower(s);
  const equipment = evaluateEquipment(s, {
    kind: "base",
    includeAttuned: true,
  });
  const base = {
    hp: Math.max(
      16,
      36 + s.foundation + (s.conclave?.stage ?? 0) * 12 - s.injury * 5,
    ),
    damage:
      5 + layers * 2 +
      (s.realm >= 2 ? 12 : s.realm === 1 ? 2 : 0) +
      technique.damage +
      attributeDamage(s) +
      equipment.damage + relic.damage +
      (s.conclave?.stage ?? 0) * 5,
    armor:
      (s.realm >= 2 ? 12 : s.realm === 1 ? 2 : 0) +
      Math.floor(layers / 2) + technique.armor +
      equipment.armor + relic.armor +
      (s.conclave?.stage ?? 0) * 3,
  };
  return s.realm >= 3
    ? {
        hp: Math.floor(base.hp * 1.25)+soul*4,
        damage: Math.floor(base.damage * 1.2)+soul*5,
        armor: Math.floor(base.armor * 1.25)+soul*2,
      }
    : base;
}

export function readiness(s: State, unit = activeCombatScale(s)) {
 const p = unscaledReadiness(s);
 return {hp:p.hp*unit, damage:p.damage*unit, armor:p.armor*unit};
}

export type TacticalContext = Omit<ActionContext, "profile"> & {
  // Fixed-unit sparring uses its own preceding move, independent of art chains.
  fixedRewardPrevious?: Move;
  power?: CombatPower;
  useHerbs?: boolean;
  pressure?: ActionContext["profile"]["pressure"];
};
export function canCrossStep(s:State) {
 if(s.version<145||s.rift?.phase==="active")return false;
 if(s.realm===0)return s.qi>=120&&!!(s.qiJourney?.duel||s.qiJourney?.narrative?.duel);
 if(s.realm===1)return !!s.foundationJourney?.duel;
 const q=s.discoveries;
 return s.realm===2 && !!(q?.tide||q?.eye||q?.shadow||q?.husk);
}
// Preview the setup, never reveal whether the current enemy tell is answered.
export function pendingImprint(s: State, d: { turn: number; effect: string; combatScale?: number } | null, move: Move, art: CombatArt) {
  if (d?.combatScale && d.turn) return artImprint(s,d.turn,d.effect,move,art)?.name;
}

function artImprint(s: State, turn: number, previous: string, move: Move, art?: CombatArt) {
  return vaultTurn(s,turn,previous,move) ?? earnedTurn(s,turn,previous,move,true)
    ?? (turn && art ? inheritedTurn(s,previous,move,art) : undefined);
}

export function tacticalPreview(s: State, context: TacticalContext) {
  const { encounter, battle: d, move, responseField } = context;
  const side = !context.art && responseField && flank(d,responseField)?.gap===move;
  const e = side ? {...encounter,responses:[move],coreOpen:true}:encounter;
  const correct = correctResponse(e, d.turn, move);
  // A weaker beast cannot force a minimum counter through an intact guard.
  // Duels, formations, protected targets and delayed hazards retain their rules.
  const deflected = correct && context.counterplay?.foe === "beast" &&
    !context.arrayCore && !context.retaliateOnDefeat && !context.protectedTarget &&
    !context.interrupted && e.realm !== undefined && s.realm > e.realm &&
    d.combatScale !== undefined && d.enemyScale !== undefined && d.combatScale > d.enemyScale &&
    e.attack * d.enemyScale <= (context.power ?? readiness(s, d.combatScale)).armor;
  const previous = d.combatScale ? context.effect : context.fixedRewardPrevious;
  const mark = correct && d.combatScale && (e.realm === undefined || e.realm === s.realm) &&
    (!d.enemyScale || d.enemyScale === d.combatScale) && sealTurn(s,move,d.turn,previous);
  const gift = correct && usesTurningPoints(s) && d.combatScale && (e.realm===undefined||e.realm===s.realm) && discoveryTurn(s,d.turn,previous,move);
  const seal = d.combatScale && sealExchange(s, d.turn, correct);
  const quote = previewAction({
    ...context, encounter:e,
    interrupted: deflected ? "护体灵光一震，来势尽消。" : context.interrupted,
    pursuit: responseField && fieldRead(s,d,responseField),
    imprint: correct && previous
      ? artImprint(s, d.turn, previous, move, context.art?.id)
      : context.imprint,
    adjustments: gift || mark || seal ? [...(context.adjustments ?? []), ...(gift?[gift]:[]), ...(seal ? [seal] : []), ...(mark ? [mark] : [])] : context.adjustments,
    counterplay: (!d.combatScale && !context.counterplay?.fixedUnits) || (e.realm !== undefined && e.realm < s.realm) ||
      (d.enemyScale !== undefined && d.combatScale !== undefined && d.enemyScale < d.combatScale)
      ? undefined : context.counterplay && usesTurningPoints(s) && (s.realm>0 || s.qi>=120) ? {...context.counterplay,readIntent:true,canIntercept:canCrossStep(s)} : context.counterplay,
    units: { player: context.battle.combatScale ?? 1, enemy: context.battle.enemyScale ?? 1 },
    profile: {
      // Realm battles use explicit units. Fixed-unit replays (including the gate)
      // and unscaled legacy battles must keep their original exchanges.
      artBonus: context.art && correct && d.combatScale !== undefined
        ? artResponse(combatTraining(s), move)
        : undefined,
      ascendant: s.treasures.ascendant?.active ?? undefined,
      power: context.power ?? readiness(s, d.combatScale ?? 1),
      ...techniqueCombatProfile(s),
      herbs: context.useHerbs === false ? 0 : s.herbs,
      equipment: equipmentTurnEffect(
        s,
        move,
        correct,
        context.effect === "guard" ||
          context.effect === "strike" ||
          context.effect === "discern"
          ? context.effect
          : "none",
      ),
      pressure:
        context.pressure ??
        (e.realm !== undefined && e.stage !== undefined
          ? realmPressure(s, { realm: e.realm, stage: e.stage })
          : undefined),
    },
  });
  if (deflected) quote?.effects.push("realm-guard");
  return quote;
}

export function arenaContext(
  s: State,
  stance: import("./arena").ArenaStance,
  opponent: import("./arena").ArenaContext["opponent"] & {
    realm: 0 | 1 | 2 | 3;
    stage: number;
  },
): import("./arena").ArenaContext | null {
  const d = s.social.arena.duel;
  if (!d) return null;
  const correct = opponent.pattern[d.turn % opponent.pattern.length] === stance;
  const equipment = equipmentPower(s);
  const relic = ascendantPower(s);
  return {
    battle: { hp: d.hp, enemy: d.enemyHp, turn: d.turn, maxHp: d.maxHp },
    stance,
    opponent,
    profile: {
      qiRank: s.realm === 0 && d.rival ? d.opponent : undefined,
      main: s.journey.main,
      support: s.journey.support,
      herbs: s.herbs,
      ascendant: s.treasures.ascendant?.active ?? undefined,
      previous: d.previous,
      attackBase:
        mainTraining(s) * 2 +
        Math.floor((s.root + combatSense(s.sense) + s.study + s.mastery) / 8) +
        equipment.damage + relic.damage,
      armorBase: supportTraining(s) + equipment.armor + relic.armor,
      equipment: equipmentTurnEffect(
        s,
        stance === "break"
          ? "strike"
          : stance === "endure"
            ? "guard"
            : "discern",
        correct,
      ),
      pressure: realmPressure(s, opponent),
    },
  };
}

export { combatStyle } from "./style";

/** Shared state adapter; each chapter supplies its own current telegraph and target. */
export function gameArtContext(s: State, scene: Pick<ArtContext,'dueling'|'flow'|'cadence'|'previous'|'opponent'|'tell'|'terrain'|'chain'>, useHerbs = true): ArtContext {
  const rank = s.growth ? mainTraining(s) : 0;
  const discipline = rank > 0 ? { realm:s.realm, rank } : undefined;
  const battle=s.outerSea?.duel ?? s.conclave?.duel ?? s.lizhao?.duel ?? s.nascentSoul?.thunder?.battle;
  return {lineage:lineageAccess(s),practiced:practicedTools(s),cadence:battle?.cadence,flow:battle?.flow,readIntent:usesTurningPoints(s),discipline, ...techniqueCombatProfile(s), support:s.journey.support, insight:insightOf(s), rare:s.treasures?.rare?.bonded ?? undefined, tools:combatTools(s), herbs:useHerbs ? s.herbs : 0, ...scene};
}
export function gameArtError(context: ArtContext | null, move: Move, art?: CombatArt) {
  if (!art) return '';
  if (!context) return '当前不在交锋中';
  return combatArtError(context, art) || (combatArts[art].move !== move ? '招式与运功方式不符' : '');
}
export function gameArts(context: ArtContext | null) {
  if (!context) return [];
  return [...knownCombatArts(context), ...chainChoices(context)].map(id => {
    const art = combatArts[id];
    const form = activeForm(context, id);
    const rare = resonance(context, art.move);
    const turn = turningPoint(context,id) ?? lineageTurn(context,id);
    const follow = followThrough(context,id);
    const link = follow ?? accord(context,id);
    const lead=practicedOpening(context,id)?"首合御器，本门招可紧接或隔一式基础招。":"";
    return { id, ...art, accordHint:link ? lead+link.hint:undefined, opportunity:link?.name ?? turn?.name, name: [link ? art.name+"·"+link.name : art.name, turn?.name, form?.name, rare && rareRelics[rare].name].filter(Boolean).join(" · "),
      hint: lead+(link ? link.hint+"。" : "") + (turn?.hint ?? (follow || lead ? "" : isChainArt(id) ? chainHint(context, id) : form?.hint ?? combatArtHint(id,context.previous))) + (rare ? " " + rareRelics[rare].hint : ""),
      error:combatArtError(context,id) };
  });
}

// Active rifts reconstruct every exchange from the path. Never switch formula
// halfway through a saved run, including when the player has since upgraded.
export function usesTurningPoints(s: State) {
  return s.version >= 145 && (s.rift?.phase !== "active" || (s.rift.rules ?? 0) >= 8);
}

export function validRhythms(s:State,version:number){
 const pool = s.lizhao?.duel;
 const trial=s.nascentSoul?.trial;
 if(trial && Object.hasOwn(trial,"anchors") && (version<152 || !Number.isInteger(trial.anchors) ||
   ![0,1,2,3].includes(trial.anchors!) || (!trial.turn && trial.anchors!==0) || (trial.turn===1 && trial.anchors===3)))return false;
 for(const b of [s.high?.duel,s.outerSea?.duel,s.conclave?.duel,pool,s.nascentSoul?.thunder?.battle]){
   if(!b)continue;
   if(b===s.high?.duel && (Object.hasOwn(b,"flow") || Object.hasOwn(b,"cadence")) &&
     (version<182 || !b.flow || typeof b.cadence!=="string" || (b.flow==="primed" && b.turn!==1)))return false;
   if (Object.hasOwn(b,"flanks") && (version < 155 || (b.flanks !== true && (version < 156 || b.flanks !== "watch")) || !b.flow)) return false;
   if(Object.hasOwn(b,"flow") && (version<153 || !Object.hasOwn(b,"cadence") ||
     (b.flow!=="open" && !(b.flow==="primed" && ["guard","strike","discern"].includes(b.cadence!)))))return false;
   if(!Object.hasOwn(b,"cadence"))continue;
   const c=b.cadence;
   if(version<152 || (b!==s.high?.duel && b.combatScale!==100) || typeof c!=="string" || c.length>90 || (b===pool && pool.kind==="han"))return false;
   const actions=c ? c.split(".") : [];
   const laterWave=b===s.nascentSoul?.thunder?.battle && b.wave>0;
   if (actions.length>5 || (laterWave ? actions.length<Math.min(b.turn,5) : actions.length!==Math.min(b.turn,5))) return false;
   const moves=actions.map(id=>Object.hasOwn(combatArts,id)?combatArts[id as CombatArt].move:id);
   if (moves.some(move=>!["strike","guard","discern"].includes(move)) || (c && moves.at(-1)!==b.effect))return false;
 }
 if (pool && Object.hasOwn(pool,"sluice")) {
   if (version < 151 || pool.sluice !== true || pool.kind !== "outer" || pool.combatScale !== 100) return false;
   if (pool.rhythm && (typeof pool.rhythm !== "string" || pool.rhythm.at(-1) !== pool.effect?.[0])) return false;
 } else if (pool && Object.hasOwn(pool,"rhythm")) return false;
 return [pool,s.expedition?.duel,s.qiJourney?.duel,s.qiJourney?.narrative?.duel,s.foundationJourney?.duel,s.outerSea?.duel,s.conclave?.duel].every(b=>{
   if(!b || !Object.hasOwn(b,"rhythm"))return true;
   const v=b.rhythm;
   return version>=145 && typeof v==="string" && /^[sgd]{1,5}$/.test(v) && v.length<=b.turn;
 })
}
export function rivalExchange(s: State, name: string, context: TacticalContext, opponent?: SparOpponent) {
  const { battle, move, art, encounter, responseField } = context;
  const memory = battle.rival;
  const plan = rivalIntent(battle, name, battle.maxEnemy ?? encounter.hp, opponent);
  if (!memory || !plan) {
    const old = tacticalPreview(s, context);
    return old && { ...old, intent: undefined, resultText: undefined, rival: undefined };
  }
  const answered =
    correctResponse(encounter, battle.turn, move) ||
    (!art && !!responseField && flank(battle, responseField)?.gap === move);
  // Pay before the player's hit so the lethal check also suppresses retaliation and herb use.
  const cost = Math.min(battle.enemy - 1, (plan.skill.bloodCost ?? 0) * (battle.enemyScale ?? 1));
  const contact = cost ? { ...battle, enemy: battle.enemy - cost } : battle;
  const result = duelExchange(
    plan,
    contact,
    { move, art: art?.id, answered, intercept: !!context.interrupted },
    ({ power, armor, interrupted }) => {
      // Correctly handling the scene's tell also deflects the extra force of a committed attack.
      const force = answered ? Math.min(power, 0) : power;
      return tacticalPreview(s, {
        ...context,
        battle: contact,
        interrupted: context.interrupted ?? interrupted,
        encounter: { ...encounter, attack: encounter.attack + force },
        adjustments: armor
          ? [
              ...(context.adjustments ?? []),
              { phase: "exchange", damage: -armor, incoming: 0, note: armor > 0 ? "对手卸去了部分劲力。" : "对手收招露隙。" },
            ]
          : context.adjustments,
      });
    },
  );
  if (!result) return null;
  return {
    ...result,
    ...(cost
      ? {
          damage: result.damage + cost,
          note: `对方燃血 ${cost}。` + result.note,
          resultText: `燃血 ${cost} · ` + result.resultText,
        }
      : {}),
    rival: nextRival(memory, result.dueling, move, art?.id),
  };
}
