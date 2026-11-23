// @vitest-environment happy-dom
import { createApp, nextTick } from 'vue';
import { createPinia } from 'pinia';
import { expect, it, vi } from 'vitest';
import App from '../src/App.vue';
import { load, save } from '../src/save';
import { eventChoiceCheckpoint } from '../tools/event-choice-checkpoint';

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
    choice().click();
    await settle();
    expect(save).toHaveBeenCalledTimes(2);
    expect(vi.mocked(save).mock.calls[1]![0].pending).toBeNull();
  } finally {
    app.unmount();
    host.remove();
  }
});
