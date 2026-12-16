// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { createApp, nextTick } from 'vue';
import { expect, it, vi } from 'vitest';
import App from '../src/App.vue';
import { dispatch, validState, type State } from '../src/core';
import { load, save } from '../src/save';
import { arenaBattleCheckpoint, qiBattleCheckpoint, rescueCheckpoint } from '../tools/early-combat-checkpoint';
import { expeditionSession } from '../tools/expedition-simulation';

vi.mock('../src/save', () => ({ load: vi.fn(), save: vi.fn() }));

function guardCheckpoint() {
  const route = expeditionSession();
  route.prepare();
  route.send({ type: 'expedition', action: 'accept' });
  route.send({ type: 'expedition', action: 'enter' });
  route.fight();
  route.send({ type: 'expedition', action: 'studyArray' });
  route.send({ type: 'expedition', action: 'enter' });
  const state = structuredClone(route.state);
  state.expedition.duel!.enemy = 1;
  return state;
}

const cases: { checkpoint: () => State; field: string; command: string; title: string; continueWith: string; animated: boolean }[] = [
  { checkpoint: rescueCheckpoint, field: '.rescue-combat', command: '撤回药庐', title: '沿绳撤回', continueWith: '回到药庐', animated: false },
  { checkpoint: guardCheckpoint, field: '.escort-field', command: '破绽反击', title: '战斗胜利', continueWith: '回到行营', animated: true },
  { checkpoint: () => {
    const state = dispatch(arenaBattleCheckpoint(), { type: 'arenaTurn', stance: 'break', id: 'before-settlement' });
    state.social.arena.duel!.hp = 1;
    return state;
  }, field: '.social-content', command: '识阵', title: '战败', continueWith: '回到试剑榜', animated: true },
  { checkpoint: qiBattleCheckpoint, field: '.battle-settlement-layer', command: '撤回山下', title: '主动撤离', continueWith: '查看归途', animated: false },
];

it.each(cases)('$field 的结算保留在战场，等待玩家选择去路', async ({ checkpoint, field, command, title, continueWith, animated }) => {
  vi.useFakeTimers();
  const state = checkpoint();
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
    if (field === '.social-content') {
      document.querySelector<HTMLButtonElement>('[data-combat-command="discern"]')?.focus();
    }
    await click(command);
    expect(save).toHaveBeenCalledTimes(1);
    const result = () => document.querySelector(`${field} .battle-settlement`);
    if (animated) {
      expect(document.querySelector(`${field} .combat-field`)?.getAttribute('data-phase')).toBe('approach');
      expect(result()).toBeNull();
      if (field === '.social-content') {
        await vi.advanceTimersByTimeAsync(1);
        expect(document.activeElement?.hasAttribute('data-combat-skip')).toBe(true);
      }
    }
    await vi.advanceTimersByTimeAsync(2000);
    expect(result()).not.toBeNull();
    expect(result()?.textContent).toContain(title);
    expect(result()?.textContent).toContain('本场得失');
    const continueButton = result()?.querySelector('.settlement-actions button');
    expect(document.activeElement).toBe(continueButton);
    const heldEnter = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, cancelable: true });
    continueButton?.dispatchEvent(heldEnter);
    expect(heldEnter.defaultPrevented).toBe(true);
    expect(document.querySelector('.receipt-dock, .feedback-layer')).toBeNull();
    await vi.advanceTimersByTimeAsync(10000);
    expect(result()).not.toBeNull();
    await click(continueWith, result()!);
    expect(result()).toBeNull();
    expect(save).toHaveBeenCalledTimes(1);
  } finally {
    app.unmount();
    host.remove();
    vi.useRealTimers();
  }
});
