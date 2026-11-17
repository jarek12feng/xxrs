// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from 'vue';
import { afterEach, expect, it, vi } from 'vitest';
import { dispatch, type State, type Intent } from '../src/core';
import { createCultivator } from '../tools/cultivator-fixture';
import { goldenLateCheckpoint } from '../tools/golden-completion-checkpoint';
import QiJourneyPanel from '../src/qi-journey/QiJourneyPanel.vue';
import ReunionScene from '../src/golden-reunion/ReunionScene.vue';
let dispose = () => {};
afterEach(() => { dispose(); document.body.innerHTML = ''; vi.useRealTimers(); });
async function click(text: string) {
  const button = [...document.querySelectorAll('button')].find(b => b.textContent?.includes(text));
  expect(button, text).toBeTruthy(); button!.click(); await nextTick();
}
function mount(initial: State, heroine = false, persist = true) {
  vi.useFakeTimers(); const game = shallowRef(initial); let serial = 0;
  const app = createApp({ render: () => h(heroine ? ReunionScene : QiJourneyPanel, {
    game: game.value, busy: false, onAct: (intent: Intent) => {
      const next = dispatch(game.value, { ...intent, id: `handoff-ui-${++serial}` });
      if (persist) game.value = next;
    },
  }) });
  app.mount(document.body.appendChild(document.createElement('div'))); dispose = () => app.unmount();
  return game;
}
it('market purchase keeps repeat purchase usable and turns hero left toward the merchant', async () => {
  const initial = createCultivator('交接', 'wood', 42); initial.stones = 200; initial.qi = 120; initial.social.gender = 'male';
  const game = mount(initial);
  expect(document.querySelector('.handoff-receiver')).toBeNull();
  await click('坊市摊位');
  expect(document.querySelector('.spoken-dialogue')).toBeTruthy();
  const facing = document.querySelector('.qi-field .walking-actor') as HTMLElement;
  expect(facing?.getAttribute('data-facing')).toBe('-1');
  await click('回春散 ·');
  await click('跳过渐显');
  expect(document.querySelector('.spoken-visible')?.textContent).toContain('药已包好');
  expect(document.querySelector('.handoff-actor')?.getAttribute('data-phase')).toBe('prepare');
  const before = game.value.growth.medicines.healing;
  await click('回春散 ·');
  expect(game.value.growth.medicines.healing).toBe(before + 1);
  expect(document.querySelector('.handoff-actor')?.getAttribute('data-phase')).toBe('offer');
  expect(game.value.month).toBe(initial.month);
  vi.advanceTimersByTime(600); await nextTick();
  expect(document.querySelector('.handoff-actor')?.getAttribute('data-phase')).toBe('idle');
});
it('a save that does not publish success cannot show an item handoff', async () => {
  const initial = createCultivator('交接', 'wood', 42); initial.stones = 200; initial.qi = 120; initial.social.gender = 'male';
  const game = mount(initial, false, false);
  await click('坊市摊位'); await click('回春散 ·');
  await click('跳过渐显');
  expect(document.querySelector('.spoken-visible')?.textContent).not.toContain('药已包好');
  expect(game.value).toBe(initial);
  expect(document.querySelector('.handoff-actor')?.getAttribute('data-phase')).toBe('idle');
});
it('merchant responds to equipment and herb purchases without waiting for speech', async () => {
  const initial = createCultivator('交易', 'wood', 42); initial.stones = 200; initial.qi = 120;
  const game = mount(initial);
  await click('坊市摊位'); await click('听松灵剑 ·'); await click('跳过渐显');
  expect(document.querySelector('.spoken-visible')?.textContent).toContain('灵剑');
  await click('归元灵瓶 ·'); await click('跳过渐显');
  expect(document.querySelector('.spoken-visible')?.textContent).toContain('灵瓶');
  await click('坊市购草'); await click('跳过渐显');
  expect(document.querySelector('.spoken-visible')?.textContent).toContain('灵草');
  expect(game.value.herbs).toBe(initial.herbs + 4);
  expect(game.value.month).toBe(initial.month);
});
it('Su transfers public herb reward only, faces the hero, and skipping never repeats rewards', async () => {
  let initial = goldenLateCheckpoint();
  for (const action of [{ kind: 'invite' }, { kind: 'meet' }, { kind: 'plan', approach: 'ward' }, { kind: 'anchor' }, { kind: 'cross' }] as const) {
    initial = dispatch(initial, { id: `setup-${action.kind}`, type: 'goldenStory', action: { kind: 'reunion', action } });
  }
  expect(initial.goldenStory.reunion.stage).toBe('resolved');
  const game = mount(initial, true);
  document.querySelector('.handoff-receiver image')!.dispatchEvent(new Event('load'));
  await nextTick();
  await click('苏婉宁 ·'); await click('公开安全落点');
  expect(document.querySelector('.spoken-dialogue')).toBeTruthy();
  expect(document.querySelector('.handoff-actor')?.getAttribute('data-facing')).toBe('-1');
  expect(document.querySelector('.handoff-actor')?.getAttribute('data-phase')).toBe('prepare');
  expect(game.value.herbs).toBe(initial.herbs + 4);
  expect(document.querySelector('.handoff-receiver')?.getAttribute('data-phase')).toBe('prepare');
  expect(document.querySelector('.handoff-receiver')?.getAttribute('data-facing')).toBe('1');
  vi.advanceTimersByTime(900); await nextTick();
  expect(document.querySelector('.handoff-actor')?.getAttribute('data-phase')).toBe('receive');
  expect(document.querySelector('.handoff-receiver')?.getAttribute('data-phase')).toBe('receive');
  expect((document.querySelector('.handoff-receiver .walking-actor') as HTMLElement).style.display).toBe('none');
  const saved = JSON.stringify(game.value);
  await click('跳过渐显');
  expect(document.querySelector('.spoken-visible')?.textContent).toContain('潮路会变');
  await click('略过交接'); vi.runAllTimers(); await nextTick();
  expect(JSON.stringify(game.value)).toBe(saved);
  expect(document.querySelector('.handoff-actor')?.getAttribute('data-phase')).toBe('idle');
  expect(document.querySelector('.handoff-receiver')?.getAttribute('data-phase')).toBe('idle');
  expect((document.querySelector('.handoff-receiver .walking-actor') as HTMLElement).style.display).not.toBe('none');
});
