// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from 'vue';
import { expect, it } from 'vitest';
import FoundationPanel from '../src/foundation-journey/FoundationPanel.vue';
import { dispatch, migrateSave, validState, type Intent } from '../src/core';
import { actionReceipt } from '../src/action-feedback';
import { formationPreparation } from '../src/golden-core/preparation';
import beforeExit from '../docs/agency-review-20261118/application-start.json';
import { localStoryCheckpoint } from '../docs/narrative-implementation/foundation/local-story-checkpoint';

it.each([
  ['home','sect-handover','青岳宗邀约','婉拒固定职责','婉拒'],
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
    const panel=host.querySelector(`.narrative-inspector [aria-label="${label}"]`)!;
    expect(panel).toBeTruthy();expect(host.querySelector('.secret-pact')).toBeNull();
    expect(JSON.stringify(state.value)).toBe(before);expect(commands).toHaveLength(0);
    const button=[...panel.querySelectorAll('button')].find(b=>b.textContent?.includes(action))!;
    expect(button).toBeTruthy();expect(button.disabled).toBe(false);button.click();await nextTick();
    expect(commands).toHaveLength(1);expect(panel.textContent).toContain(result);
    expect([...panel.querySelectorAll('button')].some(b=>b.textContent?.includes(action))).toBe(false);
    expect(host.querySelector(`[data-hotspot="${id}"]`)).toBeTruthy();
  } finally {app.unmount();}
});

it('凝丹提示跟随内比资格、主药和实际伤势，领过的一次性奖药不能再取', () => {
  const s = localStoryCheckpoint('ending');
  expect(formationPreparation(s)).toContain('凝露药圃');
  expect(formationPreparation(s)).not.toContain('内比');
  s.journey.branch = 'jian';
  s.sectContest.stage = 'invited';
  expect(formationPreparation(s)).toContain('内比两胜');
  s.sectContest.stage = 'finished';
  s.sectContest.best = 2;
  expect(formationPreparation(s)).toContain('领取凝露芝心');
  s.sectContest.claimed = 2;
  expect(formationPreparation(s)).not.toContain('内比');
  s.goldenCore.medicine = 1;
  expect(formationPreparation(s)).toContain('委托丹师');
  s.goldenCore.medicine = 0;
  s.goldenCore.pills = 1;
  s.goldenCore.site = 'rented';
  s.injury = 1;
  expect(formationPreparation(s)).toContain('静养');
  expect(formationPreparation(s)).not.toContain('可叩关');
});

it('交接只回应该次邀约，照玄旧事不会盖过已圆满的现况', async () => {
  const s = localStoryCheckpoint('ending');
  const intent = {type:'secretPact', action:'identityAccept'} as const;
  const next = dispatch(s, {...intent, id:'handover-after-return'});
  expect(next.secretPact.last).toContain('散修');
  expect(next.secretPact.last).not.toContain('迈向后期');
  const receipt = actionReceipt(s, next, intent)!;
  expect(receipt.title).toContain('护药');
  expect(receipt.next).not.toContain('照玄');
  expect(next.month).toBe(s.month);
  expect(validState(next)).toBe(true);

  s.journey.branch = 'jian';
  s.goldenCore.pills = 1;
  s.goldenCore.site = 'rented';
  s.goldenCore.guard = true;
  s.injury = 0;
  const host = document.createElement('div');
  const app = createApp({render:()=>h(FoundationPanel,{game:s,busy:false})});
  app.mount(host);
  async function open(id:string) {
    host.querySelector<HTMLButtonElement>(`[data-hotspot="${id}"]`)!.click();
    await nextTick();
  }
  try {
    await open('sect-handover');
    const options = host.querySelector('.narrative-inspector [aria-label="师门交接"]')!;
    expect(options.textContent).toContain('带队护药');
    expect(options.textContent).not.toContain('散修');
    await open('prepare');
    const plan = host.querySelector('[aria-label="凝丹筹备"]')!;
    expect(plan.textContent).toContain('可叩关');
    expect(plan.textContent).not.toMatch(/争取主药|静养|内比/);
    await open('encounter');
    expect(host.querySelector('details[aria-label="筑基篇尾声"]')?.hasAttribute('open')).toBe(false);
    expect(host.textContent).toContain('到窗边歇脚');
    expect(host.textContent).not.toContain('今夜不赶路');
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
    expect(panel.closest('.conversation-dock')?.querySelector('.conversation-name')?.textContent).toContain('陶泊');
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
    expect(boatman.querySelector('.hotspot-mark')).toBeNull();
    expect(host.querySelectorAll('[data-hotspot="freight-boatman"]')).toHaveLength(1);
    boatman.click(); await nextTick();
    expect(host.querySelector('[aria-label="人物对白"]')?.textContent).toContain('且等我系好船');
    const panel = host.querySelector('[aria-label="回船货损"]')!;
    panel.querySelector('button')!.click(); await nextTick();
    expect(panel.textContent).toContain('两筐海货');
    expect(host.querySelector('[aria-label="人物对白"]')?.textContent).toContain('记在我名下');
    expect(panel.querySelector('button')).toBeNull();
    host.querySelector<HTMLButtonElement>('[aria-label="收起现场操作"]')!.click();
    await nextTick();
    boatman.click();
    await nextTick();
    expect(host.querySelector('[aria-label="人物对白"]')?.textContent).toContain('单子上有我的押');
    expect(host.querySelector('[aria-label="回船货损"] button')).toBeNull();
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
    expect([...choices].map(button => button.textContent)).toEqual(["护脉丹 2 瓶、灵蕴草 8","灵石 160、灵草 4"]);
    choices[reward === "medicine" ? 0 : 1]!.click();
    await nextTick();
    expect(validState(state.value)).toBe(true);
    expect(state.value.foundationJourney.growth.rankGift).toBe(true);
    expect(state.value.month).toBe(s.month);
    expect((state.value.materials?.foundation ?? 0) - (s.materials?.foundation ?? 0)).toBe(reward==="medicine" ? 8 : 0);
    expect(state.value.workshop.ward - s.workshop.ward).toBe(reward === "medicine" ? 2 : 0);
    expect(state.value.herbs - s.herbs).toBe(reward === "supplies" ? 4 : 0);
    expect(state.value.stones - s.stones).toBe(reward === "supplies" ? 160 : 0);
    expect(host.querySelector(".rank-register button")).toBeNull();
    expect(host.querySelector(".slip")?.textContent).toContain("领讫");
  } finally { app.unmount(); }
});


it('在侧院和凭据桌就地显示取证回执，保持下一步可操作', async () => {
  const initial = migrateSave(beforeExit);
  const state = shallowRef(initial);
  const host = document.createElement('div');
  const receipts: Array<ReturnType<typeof actionReceipt>> = [];
  const app = createApp({render: () => h(FoundationPanel, {
    game: state.value,
    busy: false,
    onAct(intent: Intent) {
      const before = state.value;
      const after = dispatch(before, {...intent, id: `ferry-inquiry-${receipts.length}`});
      receipts.push(actionReceipt(before, after, intent));
      state.value = after;
    },
  })});
  app.mount(host);
  async function click(label: string) {
    const button = [...host.querySelectorAll('button')]
      .find(element => (element.getAttribute('aria-label') ?? element.textContent)?.trim().startsWith(label));
    expect(button?.disabled, label).toBe(false);
    button!.click();
    await nextTick();
  }
  try {
    await click('回无名渡码头');
    await click('渡边 · 郁青');
    await click('接过讣帖');
    expect(host.querySelector('.conversation-actions')?.textContent).toContain('新药的气味');
    await click('陪郁青到侧院');
    expect(host.querySelector('.conversation-actions')?.textContent).toContain('查看完整经过');
    await click('问郁晚舟愿意让谁看证言');
    expect(host.querySelector('.conversation-actions')?.textContent).toContain('他们住哪里，先别传出去');
    await click('收起现场操作');
    await click('渡口凭据桌');
    await click('核对讣帖与邮递存根');
    await click('核对离渡申请与药债');
    await click('保全阵法副簿与救济凭证');
    const records = host.querySelector('[aria-label="已核实的凭据"]');
    expect(records?.textContent).toContain('维护副簿');
    expect(state.value.month).toBe(initial.month);
    expect(state.value.foundationJourney.sister).toBe('reunited');
    expect(state.value.foundationJourney.consent).toBe(true);
    expect(state.value.foundationJourney.evidence).toEqual(['paper', 'registry', 'control']);
    expect(validState(state.value)).toBe(true);
    expect(receipts.map(receipt => receipt?.sceneLocal)).toEqual(Array(6).fill(true));
  } finally {
    app.unmount();
  }
});
