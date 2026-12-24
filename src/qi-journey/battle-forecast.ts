import { recordRhythm, resolveTurn, tacticalEffects, type CombatArt, type Move } from '../combat';
import { attributeDamage } from '../combat/game';
import { evaluateEquipment } from '../equipment';
import { passageDuel, qiPreview } from './rules';
import { springOpening } from './tactics';
import type { passagePlan } from './passage';
import type { State } from '../world';

export function qiBattleForecast(s: State, move: Move, art?: CombatArt) {
  const battle = s.qiJourney.duel;
  const quote = qiPreview(s, move, art);
  if (!battle || !quote) return null;
  const turn = resolveTurn(battle, quote, { resolution: 'journey', turnLimit: 16 });
  if(s.version>=145 && (s.realm>0 || s.qi>=120))recordRhythm(turn.battle,move,art);
  return { ...turn, counter:quote.counter, opportunity:quote.opportunity, battle: { ...turn.battle, effect: move }, potential: quote.damage, counterRisk: quote.counterRisk };
}

// Only project the visible first response. No search, encounter commands or time advancement.
export function springCrossingForecast(s: State, plan: ReturnType<typeof passagePlan>) {
  const q = s.qiJourney;
  if (plan.error || q.gates || q.trial || q.node !== 2) return null;
  const next: State = {
    ...s, herbs: s.herbs - plan.herbs, injury: plan.injuryAfter,
    workshop: { ...s.workshop, ward: s.workshop.ward - plan.ward },
    qiJourney: { ...q, node: 3 },
  };
  next.qiJourney.duel = passageDuel(next, plan);
  const opening = springOpening(next);
  if (opening === 'cutWater') return qiBattleForecast(next, 'strike');
  if (opening === 'drawRoots') return qiBattleForecast(next, 'guard');
  return qiBattleForecast(next, plan.discerned ? 'strike' : 'discern', plan.braced ? 'qiWave' : undefined);
}

export function springActionRisk(forecast: ReturnType<typeof qiBattleForecast> | undefined) {
  if (!forecast) return {};
  return {
    warning: forecast.outcome === 'loss' ? '本合将败退 · 伤势 +1' : undefined,
    result: `${forecast.outcome === 'win' ? '收尾 · ' : ''}气势余 ${forecast.battle.hp}`,
  };
}

export function springReserve(hp: number, max: number) {
  return hp * 10 < max * 3 ? '余势不及三成' : hp * 2 <= max ? '余势至多一半' : '余势过半';
}

export function swordLoadoutHint(s: State) {
  const sword = evaluateEquipment(s, {kind:'base'}).sources.find(item => item.source === 'sword');
  const blade = s.journey.main === 'blade';
  if (!blade && !sword) return '';
  const masteryDamage = attributeDamage(s) - attributeDamage(s, 0);
  const lines = [`剑意 ${s.mastery} 与神识、心得、根基合算，此刻为基础伤害多添 ${masteryDamage} 点。`];
  if (blade) lines.push(`听松剑经反击伤害 +${tacticalEffects.blade.damage}，对手仍站稳时承伤 +${tacticalEffects.blade.incoming}。`);
  if (sword) lines.push(`听松灵剑基础伤害 +${sword.damage}，守势、反击和辨影均可受益。`);
  return lines.join('');
}
