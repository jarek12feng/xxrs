import { gearImpact, type GearImpact } from "../../feedback/gear-impact";
import type { Intent, State } from "../../core";
import { combatArts, moves, type CombatArt, type Move, type TurnExchange, lizhaoMovesByFoe, rescueMoves, thunderMoves } from "../../combat";
import { getEquipment } from "../../equipment/catalog";
import { techniqueCombatProfile } from "../../techniques";
import { swordOverArray } from "../../expedition/array-current";
import { expeditionRound } from "../../expedition/combat";
import { foundationTurn } from "../../foundation-journey/combat";
import { qiRound } from "../../qi-journey/rules";
import { qiNarrativeRound } from "../../qi-journey/narrative";
import { isValleyAction } from "../../qi-journey/valley-trial";
import { seaRound } from "../../outer-sea/rules";
import { conclaveRound } from "../../conclave/rules";
import { arenaMove, arenaRound, stances } from "../../social";
import { artImplement } from "./artifact-effects";
import { rescueExchange } from "../../opening-combat/rules";
import { contestRound } from "../../sect-contest/rules";
import { gardenRound } from "../../golden-core/rules";
import { artifactRound } from "../../artifact-growth/rules";
import { lizhaoRound } from "../../lizhao/combat";
import { thunderRound } from "../../nascent-soul/thunder";
import { reviewTurn, type ReviewedTurn, type ResolvedExchange } from "./turn-review";

interface Entry extends TurnExchange {
  name: string;
  turns: number;
  saved: number;
}
interface Highlight extends TurnExchange {
  reversal?: boolean;
  remaining: number;
  turn: number;
  name: string;
  move: string;
}
export interface BattleContribution {
  gear?: GearImpact;
  highlight?: Highlight;
  main?: string | null;
  sequence?: ReviewedTurn[];
  turns: number;
  damage: number;
  entries: Entry[];
  resumed: boolean;
}

/** One fact about the recorded turns. A weapon can also grant a sword art,
 * and healing includes items, so these are totals, never a passive bonus. */
export function styleResult(report?: BattleContribution) {
  if (!report?.sequence) return "";
  if (report.main === "blade") {
    const peak = report.sequence.reduce((n, step) => step.art === "swordRush" ? Math.max(n, step.damage) : n, 0);
    return peak ? `连剑最高削势 ${peak}` : "";
  }
  if (report.main === "breath") {
    const count = report.sequence.filter(step => step.art === "qiWave").length;
    return count ? `气刃 ${count} 次` : "";
  }
  if (report.main === "spring") {
    const healing = report.entries.reduce((n, entry) => n + entry.healing, 0);
    const herbs = report.entries.reduce((n, entry) => n + entry.herbs, 0);
    return healing || herbs ? `回气 ${healing} · 耗草 ${herbs}` : "";
  }
  return "";
}

function turnResult(s: State, intent: Intent, comparison?: "basic" | "same") {
  function describe(move: Move, chosen: CombatArt | undefined, resolve: (art?: CombatArt) => ResolvedExchange | null,
    label: string = moves[move], basic?: (move: Move) => ResolvedExchange | null) {
    const art = comparison === "basic" ? undefined : chosen;
    const round = resolve(art);
    if (!round) return;
    const item = art && artImplement(art);
    const name = art ? combatArts[art].name + (item ? ' · ' + getEquipment(item).name : '') : label;
    // Compare retaliation to the same basic move at this turn, not a second source of damage.
    const base = art && !comparison ? resolve() : null;
    return { name, art, round, saved: base ? Math.max(0, base.incoming - round.incoming) : 0, base, label, basic };
  }
  switch (intent.type) {
    case 'adventure': {
      const move = intent.action as Move;
      if (s.adventure.rescue && Object.hasOwn(moves, move))
        return describe(move, intent.art, art => rescueExchange(s, move, art), rescueMoves[move]);
      return;
    }
    case 'nascentSoul': {
      const action = intent.action;
      if (action.kind === 'thunderMove')
        return describe(action.move, action.art, art => thunderRound(s, action.move, action.useHerbs, art), thunderMoves[action.move]);
      return;
    }
    case 'lizhao': {
      const action = intent.action;
      const names = lizhaoMovesByFoe[s.lizhao.duel?.kind === 'han' ? 'han' : 'pool'];
      if (action.kind === 'move') return describe(action.move, action.art, art => lizhaoRound(s, action.move, art), names[action.move]);
      return;
    }
    case 'goldenCore':
    case 'artifactGrowth':
    case 'sectContest': {
      const action = intent.action;
      const resolve = intent.type === 'goldenCore' ? gardenRound : intent.type === 'artifactGrowth' ? artifactRound : contestRound;
      if (action.kind === 'move') return describe(action.move, action.art, art => resolve(s, action.move, art),
        moves[action.move], move => resolve(s, move));
      return;
    }
    case 'arenaTurn':
      // Resolve only after saving, against the original seed. The arena clips both losses.
      return describe(arenaMove(intent.stance), intent.art, art => {
        const round = arenaRound(s, intent.stance, art, intent.order);
        return round && { battle: round.battle, damage: round.enemyLoss, incoming: round.playerLoss, herbs: round.herbs, healing: round.healing };
      }, stances[intent.stance]);
    case 'qiJourney': {
      const action = intent.action;
      if (isValleyAction(action)) {
        const round = qiRound(s, action);
        const name = { 'valley:observe': '察看水脉', 'valley:lure': '投药引蟒', 'valley:harvest': '沿缝取草' }[action];
        return round ? { name, round, saved: 0 } : undefined;
      }
      const move = action.replace(/^narrative:/, '') as Move;
      if (!Object.hasOwn(moves, move)) return;
      const resolve = action === move ? qiRound : qiNarrativeRound;
      return describe(move, intent.art, art => resolve(s, move, art), moves[move], next => resolve(s, next));
    }
    case 'expedition': {
      const move = intent.action as Move;
      if (Object.hasOwn(moves, move)) return describe(move, intent.art, art => expeditionRound(s, move, art),
        move === "strike" && s.expedition.duel?.turn === 0 && swordOverArray(s) ? "御剑俯冲" : moves[move],
        next => expeditionRound(s, next));
      return;
    }
    case 'foundationJourney': {
      const action = intent.action;
      if (action.kind === 'move') return describe(action.move, action.art, art => foundationTurn(s, action.move, art, action.order),
        moves[action.move], move => foundationTurn(s, move, undefined, action.order));
      return;
    }
    case 'outerSea': {
      const action = intent.action;
      if (action.kind === 'move') return describe(action.move, action.art, art => seaRound(s, action.move, art),
        moves[action.move], move => seaRound(s, move));
      return;
    }
    case 'conclave': {
      const action = intent.action;
      if (action.kind === 'move') return describe(action.move, action.art, art => conclaveRound(s, action.move, action.useHerbs, art));
    }
  }
}

// Called only after a successful save. Keep totals local to this continuous encounter.
export function recordBattleTurn(previous: BattleContribution | undefined, before: State, intent: Intent, resumed: boolean) {
  const turn = turnResult(before, intent);
  if (!turn) return previous;
  const { name, round, saved } = turn;
  const entries = previous?.entries.slice() ?? [];
  const index = entries.findIndex(e => e.name === name);
  const old = entries[index];
  entries[old ? index : entries.length] = {
    name, turns: (old?.turns ?? 0) + 1, damage: (old?.damage ?? 0) + round.damage,
    incoming: (old?.incoming ?? 0) + round.incoming, healing: (old?.healing ?? 0) + round.healing,
    herbs: (old?.herbs ?? 0) + round.herbs, saved: (old?.saved ?? 0) + saved,
  };
  let highlight = previous?.highlight;
  if ("base" in turn && turn.base?.battle && turn.round.battle) {
    const base = turn.base;
    const delta = {
      remaining: turn.round.battle.hp - turn.base.battle.hp,
      damage: round.damage - base.damage, incoming: round.incoming - base.incoming,
      healing: round.healing - base.healing, herbs: round.herbs - base.herbs,
    };
    // Prefer an actual gain in final HP or damage. If neither improved,
    // a reduction offset by lost healing can still be reviewed as a tradeoff.
    const benefit = (d: typeof delta) => Math.max(d.damage, d.remaining, 0);
    const reversal = round.outcome === "win" && base.outcome === "loss";
    if (reversal || benefit(delta) > (highlight ? benefit(highlight) : 0) ||
        (!highlight && (delta.healing > 0 || delta.incoming < 0)))
      highlight = { ...delta, ...(reversal && { reversal }), turn: (previous?.turns ?? 0) + 1, name, move: turn.label };
  }
  const art = "art" in turn ? turn.art : undefined;
  const gear = "label" in turn ? gearImpact(before, round, art,
    (state, basic) => turnResult(state, intent, basic ? "basic" : "same")?.round, previous?.gear) : previous?.gear;
  const step = "label" in turn ? reviewTurn(name, art, round, turn.base, turn.label, turn.basic)
    : reviewTurn(name, art, round);
  const sequence = [...(previous?.sequence ?? []), step];
  const main = previous ? previous.main : techniqueCombatProfile(before).mainActive ? before.journey.main : null;
  return { turns: (previous?.turns ?? 0) + 1, damage: (previous?.damage ?? 0) + round.damage,
    entries, resumed, highlight, main, sequence, gear };
}
