import type { ActionReceipt } from '../action-feedback';
import type { State } from '../core';
import { settlementReceipt } from '../scene2d/combat/battle-settlement';

export function journeyBattleReceipt(
  before: State,
  after: State,
  resumed: boolean,
  field: 'spar' | 'recovery' | 'sword',
  tone: ActionReceipt['tone'],
) {
  const old = before.nascentJourney.starRecovery;
  const stars = after.nascentJourney.starRecovery;
  const unlocks: string[] = [];
  if (field === 'recovery') {
    if (stars?.core && !old?.core) unlocks.push('带回当代观测盘');
    if (stars?.side && !old?.side) unlocks.push('记下侧盘迟潮');
  }
  const title = field === 'sword'
    ? tone === 'success' ? '木剑试成 · 灯仍稳悬' : tone === 'neutral' ? '横剑止试' : '木剑试招受挫'
    : field === 'spar'
      ? tone === 'success' ? '石卫收槊' : tone === 'neutral' ? '桥栏止试' : '石卫停槊 · 收势整备'
      : tone === 'success' ? '回星墟 · 归索收妥' : tone === 'neutral' ? '沿归索撤回' : '归索失守 · 退回北桥';
  const next = field === 'sword'
    ? tone === 'success' ? '回雪廊，和后辈说说怎样把护灯的最后一式留下教人。' : '回雪廊歇息，准备好可以再约。'
    : field === 'spar'
      ? '回炉台观测处，仍可再试攻守，或循绳下墟。'
      : stars?.core ? '回炉台整理已经带回的观测盘，再决定是否下墟。' : '回炉台整理归索，备妥再下墟。';
  return settlementReceipt('story', {
    battle: true, title, tone, ritual: null, months: 0, changes: [],
    notes: [after.nascentJourney.note], next, unlocks, cost: '本场实际得失',
  }, before, after, resumed);
}
