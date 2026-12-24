import { broken } from './fourth/consequence';
import type { ActionReceipt } from '../action-feedback';
import type { State } from '../core';
import { settlementReceipt } from '../scene2d/combat/battle-settlement';

export function journeyBattleReceipt(
  before: State,
  after: State,
  resumed: boolean,
  field: 'spar' | 'recovery' | 'sword' | 'ruan' | 'fourth',
  tone: ActionReceipt['tone'],
) {
  const old = before.nascentJourney.starRecovery;
  const stars = after.nascentJourney.starRecovery;
  const unlocks: string[] = [];
  if (field === 'recovery') {
    if (stars?.core && !old?.core) unlocks.push('带回当代观测盘');
    if (stars?.side && !old?.side) unlocks.push('记下侧盘迟潮');
  }
  if(field==="ruan" && after.nascentJourney.ruan?.trace==="sword" && !before.nascentJourney.ruan?.trace)unlocks.push("第二合，照见北台旧痕");
  if (field === "fourth") {
    const f = after.nascentJourney.fourth;
    unlocks.push(tone !== "success" ? "原简归贺崇，此战不再重开"
      : f && broken(f) ? "原简归你，救舟之约已破，不能同拓" : "取得原简，决定是否同拓");
  }
  const title = field === 'fourth' ? tone==="success"?"第四舟 · 胜过贺崇":tone==="neutral"?"第四舟 · 收手认让":"第四舟 · 贺崇先得简"
    : field === 'ruan' ? tone==="success"?"灯下问剑 · 胜过阮芷":tone==="neutral"?"灯下收剑":"阮芷先收了灯"
    : field === 'sword'
    ? tone === 'success' ? '木剑试成 · 灯仍稳悬' : tone === 'neutral' ? '收手止试' : '木剑试招受挫'
    : field === 'spar'
      ? tone === 'success' ? '云鹤收槊' : tone === 'neutral' ? '桥栏止试' : '云鹤停槊 · 收势整备'
      : tone === 'success' ? '回星墟 · 归索收妥' : tone === 'neutral' ? '沿归索撤回' : '归索失守 · 退回北桥';
  const next = field === 'fourth' ? "回到第四舟，处置真解和旧约。"
    : field === 'ruan' ? after.nascentJourney.ruan?.trace?"回到灯前，听她怎么说。":"还可用药泥验灯。"
    : field === 'sword'
    ? tone === 'success' ? '回雪廊，和后辈说说怎样把护灯的最后一式留下教人。' : '回雪廊歇息，准备好可以再约。'
    : field === 'spar'
      ? '回炉台观测处，仍可再试攻守，或循绳下墟。'
      : stars?.core ? '回炉台整理已经带回的观测盘，再决定是否下墟。' : '回炉台整理归索，备妥再下墟。';
  return settlementReceipt('story', {
    battle: true, title, tone, ritual: null, months: 0, changes: [],
    notes: [after.nascentJourney.note], next, unlocks, cost: '此战得失',
  }, before, after, resumed);
}
