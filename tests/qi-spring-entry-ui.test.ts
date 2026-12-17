// @vitest-environment happy-dom
import { afterEach, expect, it } from 'vitest';
import { createApp, h, type App } from 'vue';
import { createCultivator } from '../tools/cultivator-fixture';
import { dispatch } from '../src/core';
import Entry from '../src/qi-journey/QiSpringEntry.vue';
import { passageHerbs } from '../src/qi-journey/passage';
import type { SpringEntry } from '../src/qi-journey/entry';
import { nextTick } from 'vue';

let app: App;
afterEach(() => app.unmount());

function show(main: 'spring' | 'blade' | 'breath', herbs: number, busy = false, stones = 12, vigor = 0) {
  const game = createCultivator('听泉', 'wood');
  game.adventure.step = 'done';
  game.story.stage = 'resolved';
  game.qiJourney.preparations[0]!.medicine = 3;
  game.journey.main = main;
  Object.assign(game, { qi: 120, herbs, stones, mastery: 4, sense: 8, study: 2 });
  game.qiJourney.vigor = vigor;
  game.qiJourney.cultivation.middle = true;
  const before = structuredClone(game);
  const entered: string[] = [];
  let bundles = 0;
  const container = document.createElement('div');
  app = createApp({ render: () => h(Entry, {
    game, busy, onBuyHerbs: () => bundles++, onEnter: (action: SpringEntry) => entered.push(action),
  }) });
  app.mount(container);
  expect(game).toEqual(before);
  const buttons = [...container.querySelectorAll<HTMLButtonElement>('.spring-approaches button')];
  const supply = container.querySelector<HTMLButtonElement>('.entry-herbs');
  return { container, buttons, entered, game, supply, bundles: () => bundles, text: container.textContent };
}

it('compares remaining herbs before the two fights without reserving the optional crossing cost', () => {
  const { buttons, entered, game, text } = show('spring', 4);
  expect(text).toMatch(/岩獾.*逆流.*青蟒.*气势不自动回满/);
  expect(text).toContain(`草药护脉须留 ${passageHerbs} 株`);
  expect(text).toContain('长春诀');
  expect(text).toContain('无草仍可卸力');
  const actions = ['enter:medicine', 'enter:sword', 'enter:array'] as const;
  expect(buttons).toHaveLength(actions.length);
  actions.forEach((action, i) => {
    const after = dispatch(game, { type: 'qiJourney', action, id: action });
    expect(after.qiJourney.node).toBe(1);
    expect(buttons[i]!.textContent).toContain(`余草 ${after.herbs} 株`);
    buttons[i]!.click();
  });
  expect(entered).toEqual(actions);
  expect(game.herbs).toBe(4);
});

it('shows the sword risk even when the medicine route is unaffordable', () => {
  const { text, buttons } = show('blade', 1);
  expect(text).toMatch(/听松剑经.*反击.*未击倒.*承伤/);
  expect(text).not.toContain("露腹");
  expect(buttons[0]!.disabled).toBe(true);
  expect(buttons[0]!.textContent).toContain('药理护身需要灵草 4');
  expect(buttons[0]!.textContent).not.toContain('余草');
  expect(buttons[1]!.disabled).toBe(false);
});

it('explains the breath technique without revealing the incoming feint and respects the action lock', () => {
  const { text, buttons, entered } = show('breath', 0, true);
  expect(text).toMatch(/归元息.*辨影.*守后.*气刃/);
  expect(text).not.toContain("两处爪声");
  expect(text).not.toContain('长春诀');
  buttons.forEach(button => button.click());
  expect(entered).toEqual([]);
});

it('长春诀会在药理护身用尽余草前给补草入口，买草不代替选择入谷', () => {
  const { supply, bundles, entered, game } = show('spring', 4, false, 14);
  expect(supply?.textContent).toContain('灵石 −8');
  supply!.click();
  expect(bundles()).toBe(1);
  expect(entered).toEqual([]);
  expect(game.herbs).toBe(4);
});
it('有余草时不再建议补草', () => {
  expect(show('spring', 5, false, 14).supply).toBeNull();
});

it('买草将占用入谷路费时不提供就地补货', () => {
  expect(show('spring', 4, false, 13).supply).toBeNull();
});


it('旧径重算出发气势，切回正路不沿用旧径指令', async () => {
  const { container, entered } = show('breath', 5, false, 12, 19);
  const [road, brook] = container.querySelectorAll<HTMLButtonElement>('.paths button');
  brook!.click();
  await nextTick();
  const choose = () => container.querySelector<HTMLButtonElement>('.spring-approaches button')!.click();
  expect(container.textContent).toContain('抵达回水气势 19');
  choose();
  road!.click();
  await nextTick();
  choose();
  expect(entered).toEqual(['enter:brook:medicine', 'enter:medicine']);
});
