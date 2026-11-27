// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from 'vue';
import { expect, it } from 'vitest';
import FoundationPanel from '../src/foundation-journey/FoundationPanel.vue';
import { dispatch, validState, type Intent } from '../src/core';
import { localStoryCheckpoint } from '../docs/narrative-implementation/foundation/local-story-checkpoint';

it.each([
  ['home','sect-handover','师门交接','婉拒固定职责','婉拒'],
  ['ferry','well-marks','沉井旧刻','核对沉井旧刻度','旧测法'],
  ['snow','foreign-ledger','修阵副簿','核对修阵副簿','照霜'],
  ['ending','home-letter','归山家书','收好家乡旧信','旧信'],
] as const)('%s opens its local story directly and records a command once', async (place,id,label,action,result) => {
  const state=shallowRef(localStoryCheckpoint(place)), commands:Intent[]=[];
  const host=document.createElement('div');
  const app=createApp({render:()=>h(FoundationPanel,{game:state.value,busy:false,onAct:(intent:Intent)=>{
    commands.push(intent);state.value=dispatch(state.value,{...intent,id:`local-ui-${commands.length}`});
    expect(validState(state.value)).toBe(true);
  }})});
  app.mount(host);
  try {
    const before=JSON.stringify(state.value);
    const hotspot=host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)!;
    expect(hotspot?.textContent).toContain(label);hotspot.click();await nextTick();
    const panel=host.querySelector(`[aria-label="${label}"]`)!;
    expect(panel).toBeTruthy();expect(host.querySelector('.secret-pact')).toBeNull();
    expect(JSON.stringify(state.value)).toBe(before);expect(commands).toHaveLength(0);
    const button=[...panel.querySelectorAll('button')].find(b=>b.textContent?.includes(action))!;
    expect(button).toBeTruthy();expect(button.disabled).toBe(false);button.click();await nextTick();
    expect(commands).toHaveLength(1);expect(panel.textContent).toContain(result);
    expect([...panel.querySelectorAll('button')].some(b=>b.textContent?.includes(action))).toBe(false);
    expect(host.querySelector(`[data-hotspot="${id}"]`)).toBeTruthy();
  } finally {app.unmount();}
});

it('keeps the gate on Tao Bo’s action and leaves the arrival account in the notes', async () => {
  const { migrateSave } = await import('../src/core');
  const { default: backup } = await import('../docs/frontier-review-20261119/normal-save-month969.json');
  const game = migrateSave(backup);
  game.foundationJourney.location = 'frontier';
  game.foundationJourney.heroine.expedition = false;
  game.secretPact.trial = 'none';
  game.foundationJourney.last = '你从听雨旅亭御剑抵达云外古道，全程 1 月。';
  const host = document.createElement('div');
  const app = createApp({ render: () => h(FoundationPanel, { game, busy: false }) });
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[data-hotspot="encounter"]')!.click();
    await nextTick();
    const panel = host.querySelector('.conversation-actions')!;
    expect(panel.querySelector('h3')?.textContent).toContain('陶泊');
    const ask = [...panel.querySelectorAll('button')].find(button => button.textContent?.includes('打听探路船的消息'));
    expect(ask?.disabled).toBe(true);
    expect(panel.textContent).toContain('须先完成「照玄逆流」历练。');
    expect(panel.textContent).not.toContain('御剑抵达');
    expect(panel.querySelector('details')).toBeNull();
    host.querySelector<HTMLButtonElement>('.narrative-heading button')!.click();
    await nextTick();
    expect(host.querySelector('.narrative-notes')?.textContent).toContain(game.foundationJourney.last);
  } finally { app.unmount(); }
});

it('keeps Tao Bo and his answer separate from Cheng Yan at the rescue landing', async () => {
  const { migrateSave } = await import('../src/core');
  const { default: backup } = await import('../docs/pact-continuation-20261113/normal-save-month978.json');
  const state = shallowRef(migrateSave(backup));
  state.value.secretPact.story.news = ['estate', 'frontier'];
  const host = document.createElement('div');
  const app = createApp({ render: () => h(FoundationPanel, {game:state.value, busy:false, onAct:(intent:Intent) => {
    state.value = dispatch(state.value, {...intent, id:'ask-on-landing'});
  }}) });
  app.mount(host);
  try {
    expect(host.querySelector('[data-hotspot="encounter"]')?.textContent).toContain('程砚');
    const boatman = host.querySelector<HTMLButtonElement>('[data-hotspot="freight-boatman"]')!;
    expect(boatman.textContent).toContain('陶泊');
    boatman.click(); await nextTick();
    const panel = host.querySelector('[aria-label="回船货损"]')!;
    panel.querySelector('button')!.click(); await nextTick();
    expect(panel.textContent).toContain('两筐海货');
    expect(host.querySelector('[aria-label="人物对白"]')?.textContent).toContain('记在我名下');
    expect(panel.querySelector('button')).toBeNull();
  } finally { app.unmount(); }
});

it.each(["medicine", "supplies"] as const)("筑基试剑榜的补给签按原报价结算 %s，领讫后收起选项", async reward => {
  const { journeyPlayer } = await import("../tools/foundation-journey-checkpoint");
  const { migrateSave } = await import("../src/core");
  const { default: backup } = await import("../docs/frontier-review-20261119/normal-save-month969.json");
  const player = journeyPlayer(migrateSave(backup));
  player.fight("rank1"); player.fight("rank2"); player.fight("rank3");
  const s = player.state;
  const state = shallowRef(s);
  const host = document.createElement("div");
  const app = createApp({render: () => h(FoundationPanel, {
    game: state.value, busy: false, mode: "board",
    onAct: (intent: Intent) => { state.value = dispatch(state.value, {...intent,id:"rank-slip"}); },
  })});
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[data-hotspot="rank-gift"]')!.click();
    await nextTick();
    const choices = host.querySelectorAll<HTMLButtonElement>(".rank-register button");
    expect([...choices].map(button => button.textContent)).toEqual(["护脉丹 2 瓶","灵石 160、灵草 4"]);
    choices[reward === "medicine" ? 0 : 1]!.click();
    await nextTick();
    expect(validState(state.value)).toBe(true);
    expect(state.value.foundationJourney.growth.rankGift).toBe(true);
    expect(state.value.month).toBe(s.month);
    expect(state.value.workshop.ward - s.workshop.ward).toBe(reward === "medicine" ? 2 : 0);
    expect(state.value.herbs - s.herbs).toBe(reward === "supplies" ? 4 : 0);
    expect(state.value.stones - s.stones).toBe(reward === "supplies" ? 160 : 0);
    expect(host.querySelector(".rank-register button")).toBeNull();
    expect(host.querySelector(".slip")?.textContent).toContain("领讫");
  } finally { app.unmount(); }
});
