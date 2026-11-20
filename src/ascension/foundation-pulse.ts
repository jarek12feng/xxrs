import type { State } from '../world';
import { techniques } from '../techniques';

export function foundationPulse(s:State) {
  if (s.realm !== 0 || s.ascension?.step !== 1) return null;
  const held = s.ward && s.ascension.strain === 0;
  const main = s.journey.main;
  const training = main ? s.growth.training[main] : 0;
  const technique = main ? techniques[main].name : '主修功法';
  return {
    held,
    sign: held
      ? '丹纹收紧。两道光都停在腕内，一明一暗，始终没能接上。'
      : '第一股灵息还没走出腕口，第二股已经撞了上来。指尖连跳两下。',
    options: [
      {id:'method' as const,label:'托住脉口，合流归元',detail:'用根基或护脉丹纹托住两股灵息，一并送过腕口。',
        error:s.ward || s.foundation >= 18 ? '' : '需根基 18 或护脉丹纹',herbs:0,strain:held ? 0 : 1,
        outcome:held ? '你托住腕口，两道停滞的脉光接成一线。' : '前一股尚未走尽，后一股又被你送了进去。腕口一涩。'},
      {id:'split' as const,label:'循诀分股，错开一息',detail:`循${technique}的呼吸放慢后一股，让前一股先行。`,
        error:training >= 1 ? '' : '需将当前主修研修至一层',herbs:0,strain:held ? 1 : 0,
        outcome:held ? '脉口原已收紧，两股一分，腕间的灵息断了一拍。' : `你循${technique}放慢后一息，两股灵流先后越过腕口，指尖安定下来。`},
    ],
  };
}
