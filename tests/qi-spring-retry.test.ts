// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from 'vue';
import { beforeAll, expect, it, vi } from 'vitest';
import { dispatch, migrateSave, validState, type Intent, type State } from '../src/core';
import { qiBattleNext } from '../src/qi-journey/battle-result';
import { qiReturnFeedback } from '../src/qi-journey/return-feedback';
import { qiRound } from '../src/qi-journey/rules';
import QiJourneyPanel from '../src/qi-journey/QiJourneyPanel.vue';
import { createCultivator } from '../tools/cultivator-fixture';
import { foundationStep } from '../tools/foundation-playthrough';

const fights = new Map<number, State>();
beforeAll(() => {
  let s = createCultivator('青禾', 'wood', 42);
  for (let i = 0; i < 400; i++) {
    const q = s.qiJourney;
    if (!q.trial && q.duel?.turn === 0) fights.set(q.node, s);
    if (fights.has(3)) break;
    s = dispatch(s, { ...foundationStep(s, true, 'medicine'), id: `spring-retry-${i}` });
  }
});

function leave(node: number, action: 'strike' | 'withdraw') {
  const before = structuredClone(fights.get(node)!);
  if (action === 'strike') before.qiJourney.duel!.hp = 1;
  expect(validState(before)).toBe(true);
  const after = dispatch(before, { type: 'qiJourney', action, id: 'spring-return' });
  expect(after.qiJourney.duel).toBeNull();
  expect(after.qiJourney.essence).toBe(false);
  expect(after.injury - before.injury).toBe(action === 'strike' ? 1 : 0);
  return { before, after };
}

it.each([
  [1, '赤背岩獾', '岩獾伏低身体，背甲绷紧', '守势化劲'],
  [3, '护泉青鳞蟒', '水面倒影先动，岸边草丛里却响起鳞片擦石的声音', '凝神辨影'],
] as const)('第 %i 段记明对手、已付入谷代价和对应招式，主动撤回不当作战败', (node, foe, tell, answer) => {
  for (const action of ['strike', 'withdraw'] as const) {
    const { before, after } = leave(node, action);
    const next = qiBattleNext(before, after, action === 'strike' ? 'loss' : 'withdraw')!;
    expect(next).toContain(foe);
    expect(next).toContain(tell);
    expect(next).toContain(answer);
    expect(next).toContain('灵石 6');
    expect(next).toContain('灵草 4');
    expect(next).toContain('从赤背岩獾打起');
    expect(next.includes('败于')).toBe(action === 'strike');
    expect(next.includes('静养')).toBe(action === 'strike');
    if (action === 'withdraw') expect(qiReturnFeedback(after)?.spring?.title).toContain('主动撤回');
  }
});

it('低气势下辨影仍然会败退，提示提前过水补气，识阵入谷没有药理耗草', () => {
  const before = structuredClone(fights.get(3)!);
  before.qiJourney.route = 'array';
  before.qiJourney.duel!.hp = 1;
  expect(qiRound(before, 'discern')?.outcome).toBe('loss');
  const after = dispatch(before, { type: 'qiJourney', action: 'discern', id: 'low-vigor' });
  const next = qiBattleNext(before, after, 'loss')!;
  expect(next).toContain('凝神辨影」也撑不过');
  expect(next).toContain('过回水时先补气势');
  expect(next).not.toContain('灵草 4');
});

it('读档后按需静养、劳作、采药，再看原入谷办法，不自动扣费或开战', async () => {
  const { after } = leave(3, 'strike');
  const game = shallowRef(migrateSave({ ...after, stones: 1, herbs: 2, mastery: 3, sense: 7 }));
  const busy = shallowRef(true);
  let id = 0;
  const act = vi.fn((intent: Intent) => {
    game.value = dispatch(game.value, { ...intent, id: `recovery-${++id}` });
  });
  const host = document.createElement('div');
  const app = createApp({ render: () => h(QiJourneyPanel, { game: game.value, busy: busy.value, onAct: act }) });
  app.mount(host);
  const button = (label: string) => [...host.querySelectorAll<HTMLButtonElement>('[aria-label="返山整备"] button')]
    .find(b => b.textContent?.includes(label))!;
  try {
    expect(host.querySelector('.narrative-goal')?.textContent).toContain('败于护泉青鳞蟒');
    expect(button('静养一月').disabled).toBe(true);
    busy.value = false;
    await nextTick();
    for (const [label, activity] of [['静养一月', 'rest'], ['劳作一月', 'work'], ['采药一月', 'gather']] as const) {
      button(label).click();
      await nextTick();
      expect(act).toHaveBeenLastCalledWith({ type: 'advance', activity, months: 1 });
    }
    button('查看入谷办法').click();
    await nextTick();
    expect(host.querySelector('[aria-label="淬脉泉入谷办法"]')).not.toBeNull();
    expect(act).toHaveBeenCalledTimes(3);
    expect(game.value.qiJourney.node).toBe(0);
  } finally {
    app.unmount();
  }
});

it("返山连采按实际缺口安排，保留单月，并在现场显示入袋株数", async () => {
  const {after} = leave(3, "withdraw");
  const game = shallowRef(migrateSave({...after, stones:12, herbs:0, injury:0, mastery:3, sense:7}));
  const act = vi.fn((intent:Intent) => {
    game.value = dispatch(game.value,{...intent,id:"batch-gather"});
  });
  const host = document.createElement("div");
  const app = createApp({render:()=>h(QiJourneyPanel,{game:game.value,busy:false,onAct:act})});
  app.mount(host);
  try {
    const panel = host.querySelector('[aria-label="返山整备"]')!;
    const bulk = [...panel.querySelectorAll("button")].find(b=>b.textContent?.includes("连采"))!;
    expect(panel.textContent).toContain("采药一月");
    const start = game.value.month;
    bulk.click();
    await nextTick();
    expect(act).toHaveBeenCalledTimes(1);
    const count = game.value.month-start;
    expect(count).toBeGreaterThan(1);
    expect(act).toHaveBeenCalledWith({type:"advance",activity:"gather",months:count});
    expect(game.value.herbs).toBeGreaterThanOrEqual(7);
    expect(panel.textContent).toContain("灵草 0 → "+game.value.herbs);
    expect(panel.textContent).not.toContain("连采");
    expect(game.value.qiJourney.node).toBe(0);
    expect(validState(game.value)).toBe(true);
  } finally { app.unmount(); }
});
