import { beforeAll, expect, it } from 'vitest';
import { dispatch, migrateSave, type State } from '../src/core';
import { actionReceipt } from '../src/action-feedback';
import { battleConclusion } from '../src/battle-conclusion';
import { finishGoldenCompletion, goldenLateCheckpoint } from '../tools/golden-completion-checkpoint';
import { thunderRecoveryGuidance } from '../src/nascent-soul/recovery-guidance';
import { nascentInteractions } from '../src/nascent-soul/view';
import { nascentGoal, nascentQuote } from '../src/nascent-soul/rules';
import { thunderExchange, thunderRound } from '../src/nascent-soul/thunder';
import { channelingSituation } from '../src/nascent-soul/channeling';
import { nascentSetbackFeedback } from '../src/nascent-soul/setback-feedback';
let checkpoints: ReturnType<typeof finishGoldenCompletion>['checkpoints'];
beforeAll(() => { checkpoints = finishGoldenCompletion(goldenLateCheckpoint()).checkpoints; });
it('回气提示与正式天劫的主修生效条件一致；非长春诀不耗草', () => {
  const s = structuredClone(checkpoints['thunder-start']!) as State;
  s.herbs = 20;
  s.nascentSoul.thunder.battle!.hp = 4000;
  s.journey.main = 'spring'; s.conclave.method = 'inherit'; s.outerSea.method = 'continue';
  expect(thunderRecoveryGuidance(s)).toContain('耗1株灵草，最多回气700点');
  expect(thunderRecoveryGuidance(s)).toContain('气势耗尽就来不及了');
  expect(thunderExchange(s, 'guard')!.herbs).toBe(1);
  const guard = thunderExchange(s, 'guard')!;
  expect(guard.healing).toBe(700);
  const after = dispatch(s, {type:'nascentSoul', action:{kind:'thunderMove',move:'guard'}, id:'spring-guard'});
  expect(after.herbs).toBe(s.herbs - 1);
  expect(after.nascentSoul.thunder.battle!.hp).toBe(4000 - guard.incoming + guard.healing);
  for (const replacement of ['conclave', 'outerSea', 'blade'] as const) {
    const off = structuredClone(s);
    if (replacement === 'conclave') off.conclave.method = 'still';
    else if (replacement === 'outerSea') off.outerSea.method = 'clear';
    else off.journey.main = 'blade';
    expect(thunderRecoveryGuidance(off)).toContain('护体承雷不会耗草回气');
    expect(thunderExchange(off, 'guard')!.herbs).toBe(0);
    expect(thunderExchange(off, 'guard')!.healing).toBe(0);
  }
});
it('行功征象不把未出战的定神珠写成必然生效', () => {
  const s = structuredClone(checkpoints['thunder-start']!);
  s.treasures.artifacts = [];
  for (const method of ['stillness', 'continuity'] as const) {
    s.nascentSoul.thunder.method = method;
    expect(channelingSituation(s, 1)).not.toContain('定神珠');
  }
});
it('结婴稳固半年按真实年月结算，回执不重复结果或冒称开炉', () => {
  const s = structuredClone(checkpoints.celebration!);
  s.nascentSoul.emerged = false;
  const intent = {type:'nascentSoul',action:{kind:'emerge'}} as const;
  const after = dispatch(s,{...intent,id:'emerge-receipt-regression'});
  expect(after.month - s.month).toBe(6);
  expect(after.nascentSoul.emerged).toBe(true);
  const receipt = actionReceipt(s,after,intent)!;
  expect(receipt.months).toBe(6);
  expect(receipt.notes.filter(n => n === after.nascentSoul.last)).toHaveLength(1);
  expect(receipt.notes.join()).not.toContain('开炉筹备');
  expect(after.log.slice(0,7).map(e=>e.text).join()).not.toContain('开炉筹备');
});
it('末重第十二合区分带伤退关、破雷与陨落，回静室按现有药伤指路', () => {
  const s = structuredClone(checkpoints['thunder-start']!);
  const b = s.nascentSoul.thunder.battle!;
  Object.assign(b, {wave:2, turn:11, hp:b.maxHp, enemy:24000, maxEnemy:36000});
  const guard = () => nascentInteractions(s).find(row => row.action.kind === 'thunderMove' && row.action.move === 'guard')!;
  expect(guard().warning).toContain('将带伤退关');
  const after = dispatch(s, {type:'nascentSoul',action:{kind:'thunderMove',move:'guard'},id:'last-wave-timeout'});
  expect(after.nascentSoul.last).toContain('第3重「合劫归一」十二合');
  expect(nascentGoal(after)).toContain('圆满修为与试雷所得仍在');
  const loaded = migrateSave(JSON.parse(JSON.stringify(after)));
  expect(nascentSetbackFeedback(loaded)).toMatchObject({ title: '雷势未散，伤退静室', months: 30 });
  b.seam = "split";
  b.enemy = 1;
  expect(guard().label).not.toContain('削雷');
  expect(thunderRound(s, 'guard')!.damage).toBe(1);
  expect(guard().warning).toBe('');
  s.herbs = 0; b.hp = 1;
  expect(guard().warning).toContain('致命');
  expect(guard().warning).not.toContain('退关');
});

it.each([2, 32, 33])('散功留下备用丹，退劫时余寿 %i 月按伤愈后的门槛指路', remaining => {
  const s = structuredClone(checkpoints['thunder-start']!);
  s.limit = s.age + remaining;
  s.nascentSoul.pills = 1;
  const retreat = {type:'nascentSoul', action:{kind:'withdraw'}} as const;
  const after = dispatch(s, {...retreat, id:'life-boundary-withdraw'});
  const next = battleConclusion(s, after, retreat)?.next;
  expect(after.injury).toBe(2);
  expect(next).toContain('已有化婴丹1枚');
  if (remaining > 2) {
    const rest = {type:'nascentSoul', action:{kind:'recover'}} as const;
    const healed = [0, 1].reduce((game, i) => dispatch(game, {...rest, id:`life-boundary-rest-${i}`}), after);
    expect(healed.injury).toBe(0);
    expect(healed.age).toBe(s.age + 2);
    expect(nascentQuote(healed, {kind:'begin'}).error === '').toBe(remaining === 33);
  }
  if (remaining === 33) {
    expect(next).toContain('免费静养2月');
    expect(next).toContain('可在「灵地与护持」重新叩关');
    return;
  }
  expect(next).toContain('已无法重新叩关');
  expect(next).not.toContain('先在');
  expect(nascentGoal(after)).toContain('已无法重新叩关');
  expect(nascentSetbackFeedback(after)?.recovery).toContain('已无法重新叩关');
});
