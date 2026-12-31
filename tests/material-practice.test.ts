import { withoutChronicle } from './legacy-world';
import { expect, it } from 'vitest';
import { dispatch, migrateSave, validState, type State } from '../src/core';
import { conclaveCheckpoint } from '../tools/conclave-checkpoint';
import { freshMaterialPractice, materialPracticeQuote, materialSolution, type MaterialTopic } from '../src/golden-story/material-practice';
import { freshLegacyMaterialPractice } from '../src/golden-story/legacy-material-practice';
import { teachingSolution, type TeachingMove } from '../src/golden-story/teaching';
const checkpoint = conclaveCheckpoint();
let id = 0;
const start = (topic: MaterialTopic) => dispatch(checkpoint, { id: `scene-start-${++id}`, type: 'goldenStory', action: { kind: 'ask', topic, source: 'public' } });
const move = (s: State, m: TeachingMove) => {
  const command = { id: `scene-move-${++id}`, type: 'goldenStory', action: { kind: 'practice', move: m } } as const;
  const before = structuredClone(s), next = dispatch(s, command);
  expect(s).toEqual(before);
  expect(dispatch(s, command)).toEqual(next);
  expect(dispatch(next, command)).toBe(next);
  expect(validState(next)).toBe(true);
  expect(migrateSave(JSON.parse(JSON.stringify(next)))).toEqual(next);
  return next;
};
for (const topic of ['method', 'pill', 'ground'] as const) {
  it(`${topic}从真实问法入口通过普通现场操作完成，阶段不提前授奖`, () => {
    let s = start(topic); s.herbs = 0;
    const before = structuredClone(s);
    for (const step of [0, 1] as const) {
      for (const action of materialSolution(topic, step)) {
        const quoteBefore = structuredClone(s), quote = materialPracticeQuote(s, action);
        expect(s).toEqual(quoteBefore); expect(quote.error).toBe('');
        s = move(s, action);
      }
      if (step === 0) { expect(s.goldenStory.teachings).not.toContain(topic); expect(s.goldenStory.practice?.step).toBe(1); }
    }
    expect(s.goldenStory.teachings).toContain(topic);
    expect(s.goldenStory.practice).toBeNull();
    expect([s.month, s.herbs, s.stones, s.seed]).toEqual([before.month, before.herbs, before.stones, before.seed]);
    expect(move(s, materialSolution(topic, 1).at(-1)!)).toBe(s);
  });
  it(`${topic}拒绝 v55 至 v57，原有试具与进度不变`, () => {
    for (const version of [55, 56, 57]) for (const step of [0, 1] as const) {
      const old: any = withoutChronicle(start(topic)); old.version = version;
      old.goldenStory.practice.step = step; old.goldenStory.practice.errors = 3;
      const legacy = freshLegacyMaterialPractice(topic, step);
      if (version === 55) delete old.goldenStory.practice.material;
      else old.goldenStory.practice.material = legacy;
      const before = structuredClone(old);
      expect(() => migrateSave(old)).toThrow("原档未修改");
      expect(old).toEqual(before);
    }
  });
  it(`${topic}当前档拒绝旧形状、缺失、串题与未知版本，已完成不重发`, () => {
    const bad: any = start(topic);
    bad.goldenStory.practice.material = freshLegacyMaterialPractice(topic, 0);
    expect(validState(bad)).toBe(false); expect(() => migrateSave(bad)).toThrow();
    const terminal = freshMaterialPractice(topic, 0);
    if (terminal.topic === 'method') { terminal.right = true; terminal.released = true; }
    else if (terminal.topic === 'pill') { terminal.haze = 'clear'; terminal.collected = true; }
    else { terminal.guard = 'inner'; terminal.outcome = 'sheltered'; }
    bad.goldenStory.practice.material = terminal;
    expect(validState(bad)).toBe(false); expect(() => migrateSave(bad)).toThrow();
    delete bad.goldenStory.practice.material;
    expect(validState(bad)).toBe(false); expect(() => migrateSave(bad)).toThrow();
    bad.goldenStory.practice.material = freshMaterialPractice(topic === 'method' ? 'pill' : 'method', 0);
    expect(validState(bad)).toBe(false);
    let done = start(topic); for (const action of teachingSolution(topic)) done = move(done, action);
    expect(() => migrateSave({ ...withoutChronicle(done), version: 57 })).toThrow("原档未修改");
    const up = migrateSave(done);
    expect(up.goldenStory.teachings).toEqual(done.goldenStory.teachings);
    expect(up.goldenStory.teachingPracticeResults).toEqual(done.goldenStory.teachingPracticeResults);
    expect(up.goldenStory.practice).toBeNull();
    expect(() => migrateSave({ ...done, version: done.version + 1 })).toThrow();
  });
}
it('拒绝 v55，当前档可恢复进行中的神识状态', () => {
  let s = dispatch(checkpoint, {id:'agency-spirit',type:'goldenStory',action:{kind:'ask',topic:'spirit',source:'public'}});
  s = move(s, 'anchor'); s = move(s, 'listen');
  expect(() => migrateSave({ ...withoutChronicle(s), version: 55 })).toThrow("原档未修改");
  const up = migrateSave(s);
  expect(up.goldenStory.practice).toEqual(s.goldenStory.practice);
});
