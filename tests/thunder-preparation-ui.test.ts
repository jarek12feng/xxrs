// @vitest-environment happy-dom
import { createApp, h, nextTick } from 'vue';
import { expect, it } from 'vitest';
import NascentPanel from '../src/nascent-soul/NascentPanel.vue';
import { lizhaoFixture } from '../tools/lizhao-fixture';
import { migrateSave, type Intent } from '../src/core';
import { freshThunderPath } from '../src/nascent-soul/thunder-state';
import roundCore from '../docs/lizhao-continuation-20261113/normal-save-month2921.json';

it('丹元未满时备劫入口能导航到续篇，闭关另外确认且不会服丹', async () => {
  const game = migrateSave(roundCore);
  game.nascentSoul.thunder = freshThunderPath();
  const before = structuredClone(game), intents: Intent[] = [];
  const host = document.body.appendChild(document.createElement('div'));
  const app = createApp(NascentPanel, { game, busy: false, onAct: (intent: Intent) => intents.push(intent) });
  app.mount(host);
  const click = async (label: string) => {
    const button = [...host.querySelectorAll('button')].find(b => b.textContent?.trim() === label)!;
    expect(button).toBeTruthy();
    button.click();
    await nextTick();
  };
  try {
    await click('查看备劫安排');
    expect(host.textContent).toContain('到元婴玉简核对续篇');
    await click('查看元婴玉简与试雷台');
    expect(host.textContent).toContain('携归潮与离照所得，核对元婴续篇');
    expect(intents).toEqual([]);
    await click('查看备劫安排');
    await click('闭关至 1200 丹元');
    expect(intents).toEqual([{ type: 'advance', activity: 'cultivate', until: 'nascentPreparation', months: expect.any(Number) }]);
    expect(game).toEqual(before);
  } finally {
    app.unmount();
    host.remove();
  }
});
it('雷前问法能进入既有器谱，查看不自动发宝或改变存档，器室主角使用实际图像', async () => {
  const s = lizhaoFixture();
  s.nascentSoul.thunder.discovered = true;
  const before = JSON.stringify(s);
  const host = document.createElement('div');
  document.body.append(host);
  const app = createApp({render:()=>h(NascentPanel,{game:s,busy:false})});
  app.mount(host);
  const click = async (label:string) => {
    const b = [...host.querySelectorAll('button')].find(b=>b.textContent?.includes(label));
    expect(b,label).toBeTruthy(); b!.click(); await nextTick();
  };
  try {
    await click('元婴玉简与试雷台');
    expect(host.textContent).toContain('雷前问法');
    expect(host.textContent).toContain('离照器室');
    await click('请看旧器谱与温养台');
    expect(host.textContent).toContain('翻阅旧器谱');
    const hero = host.querySelector<HTMLImageElement>('.artifact-hero')!;
    expect(hero.getAttribute('src')).toBe('/art/hero-life/golden-idle.webp');
    expect(hero.classList.contains('at-bench')).toBe(true);
    expect(hero.style.transform).toBe('scaleX(-1)');
    expect(JSON.stringify(s)).toBe(before);
  } finally {app.unmount();host.remove();}
});

it('叩关面板在结婴后不再显示行功准备与三段征象', async () => {
  const { shallowRef } = await import('vue');
  const state = shallowRef(lizhaoFixture());
  const host = document.createElement('div'); document.body.append(host);
  const app = createApp({render:()=>h(NascentPanel,{game:state.value,busy:false})});
  app.mount(host);
  try {
    const chamber = [...host.querySelectorAll('button')].find(b=>b.textContent?.includes('灵地与护持'))!;
    expect(chamber).toBeTruthy(); chamber.click(); await nextTick();
    expect(host.textContent).toContain('三段行功每段半年');
    expect(host.querySelector<HTMLDetailsElement>('.optional-guidance')?.open).toBe(false);
    expect(host.querySelector('.action-error')?.closest('details')).toBeNull();
    state.value = {...state.value, realm:3}; await nextTick();
    expect(host.textContent).not.toContain('三段行功每段半年');
    expect(host.querySelector('.channeling-forecast')).toBeNull();
    expect(host.querySelector('.narrative-inspector')).toBeNull();
    expect(host.querySelector('[data-hotspot="gate"]')?.textContent).toContain('收功出关');
  } finally {app.unmount();host.remove();}
});

it('礼仪先选职责，切换不结算，确认才发出组合命令', async () => {
  const s=lizhaoFixture(); s.realm=3; s.nascentSoul.emerged=true;
  const intents: unknown[]=[];
  const host=document.createElement('div'); document.body.append(host);
  const app=createApp({render:()=>h(NascentPanel,{game:s,busy:false,onAct:(i:unknown)=>intents.push(i)})});
  app.mount(host);
  try {
    expect(host.querySelector('.narrative-world [data-hotspot="gate"],.hotspot-mark')).toBeNull();
    host.querySelector<HTMLButtonElement>('.narrative-overview [data-hotspot="gate"]')!.click(); await nextTick();
    expect(host.querySelectorAll('.choices article')).toHaveLength(3);
    const radio=host.querySelector<HTMLInputElement>('input[value="accepted"]')!;
    radio.click(); await nextTick(); expect(intents).toEqual([]);
    const button=host.querySelector<HTMLButtonElement>('button[aria-label^="暂缓大典，应邀镇界"]')!;
    expect(button.textContent).toContain('不耗年月');
    expect(button.textContent).not.toContain('应邀镇界');
    button.click(); await nextTick();
    expect(intents).toEqual([{type:'nascentSoul',action:{kind:'celebrate',choice:'deferred',office:'accepted'}}]);
  } finally {app.unmount();host.remove();}
});

it('雷前回气提示使用金丹战斗量级', async () => {
  const { thunderRecoveryGuidance }=await import('../src/nascent-soul/recovery-guidance');
  expect(thunderRecoveryGuidance(lizhaoFixture())).toContain('最多回气700点');
});

it('行前约书打开叩关前的托付，故人来信另有入口', async () => {
  const game = lizhaoFixture();
  game.conclave.stage = 3;
  game.foundationJourney.epilogue = true;
  const host = document.body.appendChild(document.createElement('div'));
  const app = createApp({ render: () => h(NascentPanel, { game, busy: false }) });
  app.mount(host);
  try {
    const agreements = [...host.querySelectorAll('button')].find(button => button.textContent?.trim() === '行前约书');
    expect(agreements).toBeTruthy();
    expect(host.querySelector('[data-hotspot="companion"]')?.textContent).toContain('故人来信与约见');
    agreements!.click();
    await nextTick();
    expect(host.textContent).toContain('循药路寄出家书');
    expect(host.textContent).not.toContain('沿信路约见，等候回音');
  } finally {
    app.unmount();
    host.remove();
  }
});

it('化婴丹已备时先展示正式叩关与费用风险，换法整备仍可展开；入关清除旧操作区滚动', async () => {
  const { dispatch } = await import('../src/core');
  const { shallowRef } = await import('vue');
  const { default: ready } = await import('../docs/promotion-save-play-20261116/nascent-ready.json');
  const state = shallowRef(migrateSave(ready));
  const host = document.createElement('div'); document.body.append(host);
  const app = createApp({ render: () => h(NascentPanel, {
    game: state.value,
    busy: false,
    onAct: (intent: Intent) => { state.value = dispatch(state.value, { ...intent, id: 'ui-nascent-order' }); },
  }) });
  app.mount(host);
  const button = (label: string) => [...host.querySelectorAll('button')].find(node => node.textContent?.trim() === label)!;
  try {
    button('查看备劫安排').click(); await nextTick();
    const inspector = host.querySelector<HTMLElement>('.narrative-inspector')!;
    const commit = button('服一枚化婴丹');
    const optional = [...inspector.querySelectorAll('details')].find(details => details.textContent?.includes('侧重丹元'))!;
    expect(commit.disabled).toBe(false);
    expect(commit.compareDocumentPosition(optional) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(optional.open).toBe(false);
    expect(commit.parentElement?.textContent).toContain('正式天劫气势耗尽会陨落');
    inspector.scrollTop = 200;

    commit.click(); await nextTick();
    expect(state.value.nascentSoul.pills).toBe(0);
    expect(state.value.nascentSoul.attempt?.phase).toBe(0);
    expect(host.querySelector('.narrative-inspector')).not.toBe(inspector);
    expect(button('直释丹元')).toBeTruthy();
    const panel = host.querySelector('.narrative-inspector')!;
    expect(panel.textContent?.match(/每次行功需 6 个月/g)).toHaveLength(1);
    expect(panel.textContent).toContain('丹元 −4 · 心神 +1 · 稳定不变');
    expect(panel.textContent).not.toContain('稳定损0');
    expect(button('中止叩关').closest('article')?.textContent).toContain('不耗年月');
  } finally { app.unmount(); host.remove(); }
});

it('避雷蜕的丹纹效果在招前可见，若招招致命则自动斗法只等手动选择', async () => {
  const { default: start } = await import('../docs/promotion-save-play-20261116/thunder-start.json');
  const game = migrateSave(start);
  const formedAt = game.goldenCore.formedAt!;
  game.daoLineage = { form: 'spring', formedAt, temperedAt: formedAt - 6 };
  game.fieldPractice = { golden: { form: 'spring', opened: 2000, progress: 3, prepared: 2003, started: 2051, choice: 'seek' } };
  game.nascentSoul.thunder.battle!.hp = 1;
  const intents: Intent[] = [];
  const host = document.body.appendChild(document.createElement('div'));
  const app = createApp(NascentPanel, { game, busy: false, onAct: (intent: Intent) => intents.push(intent) });
  app.mount(host);
  const button = (label: string) => [...host.querySelectorAll('button')].find(b => b.textContent?.includes(label))!;
  try {
    const move = button('碎蜕');
    expect(move.title).toContain('重塑道体');
    expect(move.closest('article')?.textContent).toContain('重塑道体');
    button('自动斗法').click();
    await nextTick();
    expect(host.querySelector('.duel-plan')?.textContent).toContain('本场气势上限增五成并回满');
    expect(host.querySelector('.duel-plan .warning')?.textContent).toContain('唯一一枚避雷蜕');
    host.querySelector<HTMLInputElement>('[aria-label="知晓身陨风险"]')!.click();
    await nextTick();
    expect(button('开始斗法').disabled).toBe(true);
    expect(intents).toHaveLength(0);
    button('手动斗法').click();
    await nextTick();
    button('碎蜕').click();
    expect(intents).toHaveLength(1);
    expect(game.fieldPractice.golden?.spent).toBeUndefined();
  } finally {
    app.unmount();
    host.remove();
  }
});

it('立契前可查看余寿并取消，单独确认才扣寿，不连带服丹', async () => {
  const { dispatch } = await import('../src/core');
  const { shallowRef } = await import('vue');
  const { default: ready } = await import('../docs/promotion-save-play-20261116/nascent-ready.json');
  const state = shallowRef(migrateSave(ready));
  const before = state.value;
  const host = document.body.appendChild(document.createElement('div'));
  const app = createApp({ render: () => h(NascentPanel, {
    game: state.value, busy: false,
    onAct: (intent: Intent) => { state.value = dispatch(state.value, { ...intent, id: 'ui-life-ward' }); },
  }) });
  app.mount(host);
  const button = (label: string) => [...host.querySelectorAll('button')].find(b => b.textContent?.trim() === label)!;
  try {
    button('查看备劫安排').click(); await nextTick();
    button('以寿元立保命契').click(); await nextTick();
    expect(host.textContent).toContain('未触发也不返还');
    expect(host.textContent).toContain('169 年 → 109 年');
    button('暂不立契').click(); await nextTick();
    expect(state.value).toBe(before);
    button('以寿元立保命契').click(); await nextTick();
    button('确认舍去六十年寿元').click(); await nextTick();
    expect(button('以寿元立保命契')).toBeUndefined();
    expect(button('服一枚化婴丹').parentElement?.textContent).toContain('寿契保命伤退一次');
    expect(state.value.limit).toBe(before.limit - 720);
    expect(state.value.nascentSoul.pills).toBe(before.nascentSoul.pills);
  } finally { app.unmount(); host.remove(); }
});

it('自动接雷不会擅自耗契，手动能看见保命或退劫的后果', async () => {
  const { default: start } = await import('../docs/promotion-save-play-20261116/thunder-start.json');
  const game = migrateSave(start);
  game.nascentSoul.thunder.lifeWard = { at:game.month-30,limitBefore:game.limit };
  game.limit -= 720;
  game.nascentSoul.thunder.battle!.hp = 1;
  const intents: Intent[] = [];
  const host = document.body.appendChild(document.createElement('div'));
  const app = createApp(NascentPanel, { game, busy: false, onAct: (intent: Intent) => intents.push(intent) });
  app.mount(host);
  const button = (label: string) => [...host.querySelectorAll('button')].find(b => b.textContent?.includes(label))!;
  try {
    expect(button('燃契').closest('article')?.textContent).toContain('保命退关');
    button('自动斗法').click();
    await nextTick();
    expect(host.querySelector('.duel-plan .warning')?.textContent).toContain('散功退劫保留寿契');
    host.querySelector<HTMLInputElement>('[aria-label="知晓身陨风险"]')!.click();
    await nextTick();
    expect(button('开始斗法').disabled).toBe(true);
    expect(intents).toHaveLength(0);
  } finally { app.unmount(); host.remove(); }
});
