import { describe, expect, it } from 'vitest';
import { dispatch, type Intent } from '../src/core';
import { actionReceipt } from '../src/action-feedback';
import { taskCompletion } from '../src/presentation/task-completion';
import { estateRevisitCheckpoint } from '../tools/world-revisits-checkpoint';
import { createCultivator } from '../tools/cultivator-fixture';

it('真实护运完成才展开奖励与用途，接取、途中、取消、重复领取不庆祝', () => {
  let s = estateRevisitCheckpoint();
  let serial = 0;
  for (const action of ['escort', 'ridge', 'ridge', 'canal', 'stones', 'learn'] as const) {
    const intent: Intent = { type: 'estateLife', action };
    const after = dispatch(s, { ...intent, id: `completion-${++serial}` });
    expect(after).not.toBe(s);
    const receipt = actionReceipt(s, after, intent)!;
    if (action === 'stones' || action === 'learn') {
      expect(receipt.spotlight).toBe(true);
      expect(receipt.completion?.outcome).toBe(after.estateLife.last);
      expect(receipt.next).not.toContain('成果已稳妥');
      expect(receipt.tone).toBe('success');
    } else expect(receipt.completion).toBeUndefined();
    if (action === 'stones') {
      expect(receipt.changes).toContainEqual({ label:'灵石', before:s.stones, after:s.stones+480, good:true });
      const duplicate = dispatch(after, { ...intent, id:'duplicate-reward' });
      expect(actionReceipt(after, duplicate, intent)).toBeNull();
    }
    s = after;
  }
  const started = dispatch(s, { type:'estateLife', action:'medicine', id:'start-medicine' });
  const cancelled = dispatch(started, { type:'estateLife', action:'cancel', id:'cancel-medicine' });
  expect(taskCompletion(started, cancelled)).toBeUndefined();
});

describe('完成事实投影覆盖与边界', () => {
  it('三类交付与四类亲习/报酬均有具体结果，不修改状态', () => {
    const before = createCultivator('回响', 'wood', 41);
    for (const key of ['herbs','healing','survey'] as const) {
      const after = structuredClone(before);
      after.qiJourney.commissions.push(key);
      after.qiJourney.last = '当次交接回应';
      expect(taskCompletion(before,after)?.outcome).toBe('当次交接回应');
      expect(taskCompletion(after,structuredClone(after))).toBeUndefined();
    }
    for (const key of ['scoutReward','smithReward','beastLesson','constructLesson'] as const) {
      const after = structuredClone(before);
      if (key === 'scoutReward' || key === 'smithReward') after.qiJourney.people[key] = 'money';
      else after.qiJourney.people[key] = true;
      after.qiJourney.last = '真实所学与所获';
      const frozen = structuredClone(after);
      expect(taskCompletion(before,after)?.outcome).toBe('真实所学与所获');
      expect(after).toEqual(frozen);
      after.status='dead';
      expect(taskCompletion(before,after)).toBeUndefined();
    }
  });
  it('探索只在收尾出现完成反馈，读档相同事实不重播', () => {
    const before = createCultivator('寻访', 'wood', 41);
    const after = structuredClone(before);
    after.journey.maps.valley=2;
    expect(taskCompletion(before,after)).toBeUndefined();
    after.journey.maps.valley=3;
    const receipt=actionReceipt(before,after,{type:'explore',place:'valley'});
    expect(receipt?.spotlight).toBe(true);
    expect(receipt?.completion?.title).toContain('回春谷');
    expect(taskCompletion(after,structuredClone(after))).toBeUndefined();
  });
});

it('突破回执不能被跨阶段积累的任务事实覆盖', () => {
  const before = createCultivator('道途', 'wood', 41);
  const after = structuredClone(before);
  after.qiJourney.people.constructLesson = true;
  const receipt = actionReceipt(before, after, { type:'break', pill:false });
  expect(receipt?.completion).toBeUndefined();
  expect(receipt?.title).toContain('突破');
});
