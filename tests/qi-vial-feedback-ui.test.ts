// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from 'vue';
import { expect, it, vi } from 'vitest';
import { dispatch, validState, type Intent } from '../src/core';
import QiJourneyPanel from '../src/qi-journey/QiJourneyPanel.vue';
import { qiRound } from '../src/qi-journey/rules';
import { qiBattleCheckpoint } from '../tools/early-combat-checkpoint';

it('长春守势即使带着灵瓶也只播草叶，读档不重演', async () => {
  const initial = qiBattleCheckpoint();
  if (!initial.journey.known.includes('spring')) initial.journey.known.push('spring');
  initial.journey.main = 'spring';
  initial.journey.relics.vial = 1;
  initial.journey.equipped = 'vial';
  expect(validState(initial)).toBe(true);
  const round = qiRound(initial, 'guard')!;
  expect(round.outcome).toBe('ongoing');
  expect(round.healing).toBeGreaterThan(0);
  const game = shallowRef(initial);
  const act = vi.fn<(intent: Intent) => void>();
  const host = document.body.appendChild(document.createElement('div'));
  const app = createApp({ render: () => h(QiJourneyPanel, { game: game.value, busy: false, onAct: act }) });
  vi.useFakeTimers();
  try {
    app.mount(host);
    host.querySelector<HTMLButtonElement>('[data-combat-command="guard"]')!.click();
    await nextTick();
    expect(act).toHaveBeenCalledOnce();
    expect(host.querySelector('[data-aura]')).toBeNull();
    game.value = dispatch(initial, { ...act.mock.calls[0]![0], id: 'qi-spring-recovery' });
    expect(game.value.herbs).toBe(initial.herbs - round.herbs);
    await nextTick();
    await vi.advanceTimersByTimeAsync(420);
    expect(host.querySelector('[data-aura="spring"]')).not.toBeNull();
    expect(host.querySelector('.vial-recovery')).toBeNull();
    expect(host.querySelector('.combat-healing')?.textContent).toBe('回气 +' + round.healing);
    expect(host.querySelector('.combat-player .combat-loss')?.textContent).toBe('−' + round.incoming);
    await vi.advanceTimersByTimeAsync(520);
    game.value = structuredClone(game.value);
    await nextTick();
    expect(host.querySelector('[data-aura],.combat-healing')).toBeNull();
  } finally {
    app.unmount();
    host.remove();
    vi.useRealTimers();
  }
});

it('灵瓶以已保存的实际回气显示护脉，即使本合气势没有净增', async () => {
  const initial = qiBattleCheckpoint();
  initial.journey.relics.vial = 1;
  initial.journey.equipped = 'vial';
  const duel = initial.qiJourney.duel!;
  duel.hp = duel.maxHp!;
  expect(validState(initial)).toBe(true);
  const round = qiRound(initial, 'guard', 'vialStream')!;
  expect(round.outcome).toBe('ongoing');
  expect(round.healing).toBeGreaterThan(0);
  expect(round.battle.hp).toBeLessThanOrEqual(duel.hp);

  vi.useFakeTimers();
  const game = shallowRef(initial);
  const act = vi.fn<(intent: Intent) => void>();
  const host = document.body.appendChild(document.createElement('div'));
  const app = createApp({
    render: () => h(QiJourneyPanel, { game: game.value, busy: false, onAct: act }),
  });
  async function click(label: string) {
    const button = [...host.querySelectorAll('button')].find(node => node.textContent?.trim().startsWith(label));
    expect(button?.disabled, label).toBe(false);
    button!.click();
    await nextTick();
  }
  try {
    app.mount(host);
    await click('功法与御器');
    await click('灵瓶回流');
    expect(act).toHaveBeenCalledOnce();
    expect(act).toHaveBeenCalledWith({ type: 'qiJourney', action: 'guard', art: 'vialStream' });
    expect(host.querySelector('.combat-field')?.getAttribute('data-phase')).toBe('ready');
    expect(host.querySelector('.vial-recovery')).toBeNull();
    game.value = dispatch(initial, { ...act.mock.calls[0]![0], id: 'qi-vial-recovery' });
    expect(game.value.qiJourney.duel).toMatchObject({ ...round.battle, effect: 'guard' });
    expect(game.value.herbs).toBe(initial.herbs - 1);
    await nextTick();
    await vi.advanceTimersByTimeAsync(420);
    expect(host.querySelector('.combat-field')?.getAttribute('data-phase')).toBe('impact');
    expect(host.querySelector('.vial-recovery')).not.toBeNull();
    await vi.advanceTimersByTimeAsync(520);
    expect(host.querySelector('.vial-recovery')).toBeNull();
  } finally {
    app.unmount();
    host.remove();
    vi.useRealTimers();
  }
});
