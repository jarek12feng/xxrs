// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { createApp, nextTick } from 'vue';
import { expect, it, vi } from 'vitest';
import App from '../src/App.vue';
import { validState } from '../src/core';
import { load, save } from '../src/save';
import { rescueCheckpoint } from '../tools/early-combat-checkpoint';

vi.mock('../src/save', () => ({ load: vi.fn(), save: vi.fn() }));

it('山祠撤回后保留结算，等待玩家确认回药庐', async () => {
  vi.useFakeTimers();
  const state = rescueCheckpoint();
  expect(validState(state)).toBe(true);
  vi.mocked(load).mockResolvedValue({ state, recovered: false });
  vi.mocked(save).mockClear().mockResolvedValue();
  const host = document.body.appendChild(document.createElement('div'));
  const app = createApp(App).use(createPinia());
  const flush = async () => { for (let i = 0; i < 12; i++) await nextTick(); };
  async function click(label: string, scope: ParentNode = document) {
    const button = [...scope.querySelectorAll('button')].find(b => b.textContent?.trim().startsWith(label));
    expect(button?.disabled, label).toBe(false);
    button!.click();
    await flush();
  }
  app.mount(host);
  try {
    await flush();
    await click('继续游戏');
    await click('撤回药庐');
    expect(save).toHaveBeenCalledTimes(1);
    const result = () => document.querySelector('.rescue-combat .battle-settlement');
    await vi.advanceTimersByTimeAsync(2000);
    expect(result()).not.toBeNull();
    expect(result()?.textContent).toContain("沿绳撤回");
    expect(result()?.textContent).toContain('本场得失');
    const continueButton = result()?.querySelector('.settlement-actions button');
    expect(document.activeElement).toBe(continueButton);
    const heldEnter = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, cancelable: true });
    continueButton?.dispatchEvent(heldEnter);
    expect(heldEnter.defaultPrevented).toBe(true);
    expect(document.querySelector('.receipt-dock, .feedback-layer')).toBeNull();
    await vi.advanceTimersByTimeAsync(10000);
    expect(result()).not.toBeNull();
    await click("回到药庐", result()!);
    expect(result()).toBeNull();
    expect(save).toHaveBeenCalledTimes(1);
  } finally {
    app.unmount();
    host.remove();
    vi.useRealTimers();
  }
});
