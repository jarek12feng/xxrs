// @vitest-environment happy-dom
import { createApp, nextTick } from 'vue';
import { createPinia } from 'pinia';
import { expect, it, vi } from 'vitest';
import App from '../src/App.vue';
import { load, save } from '../src/save';
import { eventChoiceCheckpoint } from '../tools/event-choice-checkpoint';
import { createCultivator } from '../tools/cultivator-fixture';
import { validState } from '../src/core';

vi.mock('../src/save', () => ({ load: vi.fn(), save: vi.fn() }));

it('keeps a failed event choice and its notice inside the active dialog across a menu round trip', async () => {
  const state = eventChoiceCheckpoint();
  vi.mocked(load).mockResolvedValue({ state, recovered: false });
  vi.mocked(save).mockRejectedValueOnce(Error('存储未完成')).mockResolvedValue();
  const host = document.body.appendChild(document.createElement('div'));
  const app = createApp(App).use(createPinia());
  async function settle() {
    for (let i = 0; i < 12; i++) await nextTick();
  }
  try {
    app.mount(host);
    await settle();
    [...host.querySelectorAll('button')].find(b => b.textContent?.includes('继续游戏'))!.click();
    await settle();
    const choice = () => host.querySelector<HTMLButtonElement>('.event-options .choice:not(:disabled)')!;
    expect(choice()).toBeNull();
    host.querySelector<HTMLButtonElement>('.read-all')!.click();
    await settle();
    choice().click();
    await settle();
    expect(host.querySelector('[role=dialog] .notice')?.textContent).toContain('存储未完成');
    document.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', bubbles:true}));
    await settle();
    host.querySelector<HTMLButtonElement>('[aria-label="关闭面板"]')!.click();
    await settle();
    expect(host.querySelector('.event-scene h2')?.textContent).toBe('渡口相逢');
    host.querySelector<HTMLButtonElement>('[role=dialog] [aria-label="收起提示"]')!.click();
    await settle();
    expect(host.querySelector('.notice')).toBeNull();
    host.querySelector<HTMLButtonElement>('.read-all')!.click();
    await settle();
    choice().click();
    await settle();
    expect(save).toHaveBeenCalledTimes(2);
    expect(vi.mocked(save).mock.calls[1]![0].pending).toBeNull();
  } finally {
    app.unmount();
    host.remove();
  }
});

it.each([false, true])('keeps the relic exit outside the locked passages (solo: %s)', async (solo) => {
  const state = createCultivator('青石阵准备', 'sword', 42, 'sturdy');
  state.month = 36;
  state.age += 36;
  state.qi = 119;
  state.story.stage = 'crossing';
  state.story.luchi = solo ? 'distant' : 'companion';
  state.story.choice = solo ? 'missed' : 'none';
  state.pending = { kind: 'crossing', id: `${state.life}:36:crossing` };
  expect(validState(state)).toBe(true);
  vi.mocked(load).mockResolvedValue({ state, recovered: false });
  vi.mocked(save).mockReset().mockResolvedValue();
  const reducedMotion = window.matchMedia('all');
  const motion = vi.spyOn(window, 'matchMedia').mockReturnValue(reducedMotion);
  const host = document.body.appendChild(document.createElement('div'));
  const app = createApp(App).use(createPinia());
  async function settle() {
    for (let i = 0; i < 12; i++) await nextTick();
  }
  try {
    app.mount(host);
    await settle();
    [...host.querySelectorAll('button')].find(b => b.textContent?.includes('继续游戏'))!.click();
    await settle();
    expect(host.querySelector('#modal-title')?.textContent).toBe('青石阵前');
    const passages = [...host.querySelectorAll<HTMLButtonElement>('.event-options .choice')];
    expect(passages).toHaveLength(5);
    expect(passages.every(button => button.disabled)).toBe(true);
    const exit = host.querySelector<HTMLButtonElement>('.event-exit .choice');
    expect(exit).not.toBeNull();
    expect(exit!.disabled).toBe(false);
    expect(exit!.textContent).toContain('退出石阵，回去准备');
    expect(exit!.textContent).toContain(solo ? '可独自再来' : '失去护法机会');
    exit!.click();
    await settle();
    expect(save).toHaveBeenCalledTimes(1);
    expect(vi.mocked(save).mock.calls[0]![0]).toMatchObject({
      pending: null, month: state.month, qi: state.qi, pills: state.pills,
      story: { stage: 'resolved', choice: 'missed', luchi: 'distant' },
    });
  } finally {
    app.unmount();
    host.remove();
    motion.mockRestore();
  }
});
