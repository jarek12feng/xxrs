// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from 'vue';
import { expect, it } from 'vitest';
import EventChoices from '../src/scene2d/EventChoices.vue';
import { eventChoiceCheckpoint } from '../tools/event-choice-checkpoint';
import { eventView, migrateSave } from '../src/core';
it('disabled choices keep costs and consequences, and cannot emit a choice; busy also blocks commands', async () => {
  const state = eventChoiceCheckpoint();
  expect(migrateSave(state)).toEqual(state);
  const options = eventView(state)!.options;
  const busy = shallowRef(false), chosen: string[] = [];
  const host = document.createElement('div');
  const app = createApp({ render: () => h(EventChoices, { options, busy: busy.value, onChoose: id => chosen.push(id) }) });
  app.mount(host);
  try {
    const [aid, promise] = [...host.querySelectorAll('button')];
    expect(aid!.textContent).toContain('灵石 −8');
    expect(aid!.textContent).toContain('信任 2');
    expect(aid!.textContent).toContain('暂不能选：灵石不足');
    aid!.click(); expect(chosen).toEqual([]);
    promise!.click(); expect(chosen).toEqual(['promise']);
    busy.value = true; await nextTick();
    promise!.click(); expect(chosen).toEqual(['promise']);
  } finally { app.unmount(); }
});
