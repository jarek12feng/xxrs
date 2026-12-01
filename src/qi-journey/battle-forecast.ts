import { resolveTurn, tacticalEffects, type CombatArt, type Move } from '../combat';
import { attributeDamage } from '../combat/game';
import { evaluateEquipment } from '../equipment';
import { qiPreview } from './rules';
import type { State } from '../world';

export function qiBattleForecast(s: State, move: Move, art?: CombatArt) {
  const battle = s.qiJourney.duel;
  const quote = qiPreview(s, move, art);
  if (!battle || !quote) return null;
  const turn = resolveTurn(battle, quote, { resolution: 'journey', turnLimit: 16 });
  return { ...turn, potential: quote.damage };
}

export function springActionRisk(forecast: ReturnType<typeof qiBattleForecast> | undefined) {
  if (!forecast) return {};
  const herbs = forecast.herbs ? ` · 耗草 ${forecast.herbs}` : '';
  return {
    detail: `承伤 ${forecast.incoming} · 气势余 ${forecast.battle.hp}${herbs}`,
    warning: forecast.outcome === 'loss' ? '本合将败退' : undefined,
  };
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
