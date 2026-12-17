import { tacticalEffects } from '../combat';
import type { State } from '../world';
import { recognizesSpringArray, knowsSpringBank } from './entry';
import { qiRoutes } from './content';
import { qiPower, qiQuote } from './rules';
import type { QiRoute } from './state';

export function springEntryOptions(game: State, bank = false) {
  return (Object.keys(qiRoutes) as QiRoute[]).map(route => entryOption(game, route, bank));
}

function entryOption(game: State, route: QiRoute, bank: boolean) {
  const action = bank ? `enter:brook:${route}` as const : `enter:${route}` as const;
  const { error, settlement } = qiQuote(game, action);
  const hp = qiPower(game, route).hp;
  const cost = settlement.cost;
  return {
    action, ...qiRoutes[route], error,
    hint: route === 'array' && recognizesSpringArray(game)
      ? '雾林的逆水纹，正合铜卫脚下的阵线。循纹入谷，正确辨影时伤害 +3、承伤 −2。'
      : qiRoutes[route].hint,
    vigor: bank ? Math.min(game.qiJourney.vigor, hp) : hp,
    herbsLeft: error ? null : game.herbs - (cost.herbs ?? 0),
    fare: `一月 · 灵石 −${cost.stones}` + (cost.herbs ? ` · 灵草 −${cost.herbs}` : ''),
  };
}

export function repeatSpringEntry(game: State) {
  const route = game.qiJourney.route;
  if (!route || game.injury || !knowsSpringBank(game)) return;
  const option = entryOption(game, route, true);
  if (!option.error) return option;
}

export function springEntryTactic(main: State['journey']['main']) {
  switch (main) {
    case 'spring': return `长春诀 · 守势回气每次耗草 ${tacticalEffects.spring.herbs} 株，无草仍可卸力。`;
    case 'blade': return '听松剑经 · 反击剑势重，未击倒对手会多承伤。';
    case 'breath': return '归元息 · 辨影能增伤护身，守后可接气刃。';
    default: return '';
  }
}
