import { tacticalEffects } from '../combat';
import type { State } from '../world';
import { recognizesSpringArray } from './entry';
import { qiRoutes } from './content';
import { qiPower, qiQuote } from './rules';
import type { QiRoute } from './state';

export function springEntryOptions(game: State) {
  return (Object.keys(qiRoutes) as QiRoute[]).map(route => {
    const action = `enter:${route}` as const;
    const { error, settlement } = qiQuote(game, action);
    return {
      action, ...qiRoutes[route], error,
      hint: route === 'array' && recognizesSpringArray(game)
        ? '雾林的逆水纹，正合铜卫脚下的阵线。循纹入谷，正确辨影时伤害 +3、承伤 −2。'
        : qiRoutes[route].hint,
      vigor: qiPower(game, route).hp,
      herbsLeft: error ? null : game.herbs - (settlement.cost.herbs ?? 0),
    };
  });
}

export function springEntryTactic(main: State['journey']['main']) {
  switch (main) {
    case 'spring': return `长春诀 · 守势回气每次耗草 ${tacticalEffects.spring.herbs} 株，无草仍可卸力。`;
    case 'blade': return '听松剑经 · 趁岩獾露腹反击，未击倒会多承伤。';
    case 'breath': return '归元息 · 听见两处爪声，辨影能增伤护身。';
    default: return '';
  }
}
