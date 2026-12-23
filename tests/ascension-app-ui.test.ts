import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { foundationStep } from '../tools/foundation-playthrough';
import { growthPower } from '../src/growth-feedback';
// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createApp, nextTick, type App as VueApp } from "vue";
import { createPinia } from "pinia";
import App from "../src/App.vue";
import {
  dispatch,
} from "../src/core";
import { load, save } from "../src/save";
const audio = vi.hoisted(() => ({
  cue: vi.fn(), stopCue: vi.fn(),
  settings: vi.fn(),
  scene: vi.fn(),
  hidden: vi.fn(),
    duck: vi.fn(),
    stopChannel: vi.fn(),
  dispose: vi.fn(),
  unlock: vi.fn(async () => true),
}));
vi.mock("../src/audio", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/audio")>()),
  createSoundscape: () => audio,
}));
vi.mock("../src/save", () => ({ load: vi.fn(), save: vi.fn() }));
let app: VueApp;
const flush = async () => {
  for (let i = 0; i < 8; i++) await nextTick();
};
function button(label: string) {
  const b = [...document.querySelectorAll("button")].find((b) =>
    b.textContent?.includes(label),
  );
  if (!b) throw new Error(`Missing ${label}`);
  return b;
}
beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  localStorage.clear();
  vi.mocked(save).mockResolvedValue();
});

it('筑基确认不承诺零紊乱必定成功，显示实际准备决定的把握',async()=>{
 let s=createGame('筑基提示','wood',847293);
 for(let i=0;i<600;i++){const n=foundationStep(s,true,'medicine');if(n.type==='break')break;s=dispatch(s,{...n,id:'odds'+i});}
 vi.mocked(load).mockResolvedValue({state:s,recovered:false});
 app=createApp(App).use(createPinia());app.mount(document.body.appendChild(document.createElement('div')));await flush();
 button('继续游戏').click();await flush();
 button('洞府修行').click();await flush();
 button('丹炉').click();await flush();
 button('叩问天关').click();await flush();
 expect(document.body.textContent).not.toContain('稳住三段可达 100%');
 expect(document.body.textContent).toContain('零紊乱保留当前把握');
});

it('封丹石台入场不展示其他行功留下的旧回执',async()=>{
 const s=createGame('封丹现场','wood',42);
 s.pending={kind:'relic',id:'seal-entry'};
 s.qiJourney.cultivation.relic=false;
 s.qiJourney.cultivation.last='小周天贯通，炼气中期已成！';
 vi.mocked(load).mockResolvedValue({state:s,recovered:false});
 app=createApp(App).use(createPinia());app.mount(document.body.appendChild(document.createElement('div')));await flush();
 button('继续游戏').click();await flush();
 const stage = document.querySelector('[data-stage="practice-relic"]')!;
 expect(stage.querySelector('.narrative-goal')?.textContent).toContain('六重封纹');
 expect(stage.querySelector('.narrative-inspector, .hotspot-mark')).toBeNull();
 expect(stage.querySelector('[data-hotspot="work"] .pill-case')).not.toBeNull();
 button('查看丹匣封纹').click();await flush();
 expect(stage.textContent).not.toContain('小周天贯通');
 expect(save).not.toHaveBeenCalled();
 button('屏息入阵').click();await flush();
 expect(vi.mocked(save).mock.lastCall![0].qiJourney.cultivation.work).toMatchObject({kind:'relic',progress:0,turn:0});
 expect(button('收手退回').textContent).toContain('失去护法机会');
 expect(stage.textContent).not.toContain('毁去孤丹');
 button('整股破禁').click();await flush();
 expect(stage.textContent).toContain('两道光在匣角迎头相撞');
 const writes = vi.mocked(save).mock.calls.length;
 stage.querySelector<HTMLButtonElement>('[aria-label="收起现场操作"]')!.click();await flush();
 expect(stage.querySelectorAll('.narrative-goal p')).toHaveLength(1);
 button('查看丹匣封纹').click();await flush();
 expect(save).toHaveBeenCalledTimes(writes);
 expect(vi.mocked(save).mock.lastCall![0].pills).toBe(s.pills);
});

it('重伤时仍可查看丹匣，再自行退出遗府', async () => {
 const s = createGame('石台伤退', 'wood', 42);
 s.pending = {kind:'relic', id:'seal-injured'};
 s.qiJourney.cultivation.relic = false;
 s.injury = 3;
 vi.mocked(load).mockResolvedValue({state:s, recovered:false});
 app = createApp(App).use(createPinia());
 app.mount(document.body.appendChild(document.createElement('div'))); await flush();
 button('继续游戏').click(); await flush();
 button('查看丹匣封纹').click(); await flush();
 expect(button('屏息入阵').disabled).toBe(true);
 expect(button('屏息入阵').textContent).toContain('伤势已重');
 expect(save).not.toHaveBeenCalled();
 button('退出遗府 · 丹药未取').click(); await flush();
 const end = vi.mocked(save).mock.lastCall![0];
 expect(end.pending).toBeNull();
 expect(end.qiJourney.cultivation.relic).toBe(false);
 expect(end.pills).toBe(s.pills);
});
afterEach(() => {
  app?.unmount();
  document.body.innerHTML = "";
  vi.useRealTimers();
});

it('行功读档尊重标题页、拦截后台快捷键，保存失败可见并可重试',async()=>{
 let s=createGame('review','wood',847293);
 for(let i=0;i<600;i++){const n=foundationStep(s,true,'medicine');if(n.type==='break')break;s=dispatch(s,{...n,id:'p'+i});}
 s=dispatch(s,{type:'ascension',action:'start',id:'start'});
 vi.mocked(load).mockResolvedValue({state:s,recovered:false});
 app=createApp(App).use(createPinia());app.mount(document.body.appendChild(document.createElement('div')));await flush();
 expect(document.querySelector('.title-screen')).not.toBeNull();
 expect(document.querySelector('.ascension-overlay')).toBeNull();
 button('继续游戏').click();await flush();
 const heading=document.querySelector('.ascension-overlay h2') as HTMLElement;heading.focus();
 heading.dispatchEvent(new KeyboardEvent('keydown',{key:'c',bubbles:true}));await flush();
 expect(document.querySelector('[data-panel="character"]')).toBeNull();
 expect(document.querySelector('.shell')?.hasAttribute('inert')).toBe(true);
 vi.mocked(save).mockRejectedValue(new Error('review disk failure'));
 const method=[...document.querySelectorAll<HTMLButtonElement>('.ascension-overlay button')].find(b=>b.textContent?.includes('以神识'))!;
 method.click();await flush();
 expect(document.querySelector('.ascension-overlay [role=alert]')?.textContent).toContain('review disk failure');
 expect(document.querySelectorAll('[role=alert]')).toHaveLength(1);
 expect(document.querySelector('.ascension-overlay')).not.toBeNull();
 expect(document.querySelector('.ascension-overlay h2')?.textContent).toContain('引气归流');
 vi.mocked(save).mockResolvedValue();
 method.click();await flush();
 expect(document.querySelector('.ascension-overlay h2')?.textContent).toContain('稳住经脉');
});

import thunderLast from '../docs/promotion-save-play-20261116/thunder-last.json';
import {migrateSave} from '../src/core';
it('圆满先保存再重见天门，跳过只显示实际婴元所得',async()=>{
 const { default: checkpoint } = await import('../docs/nascent-completion-20261120/normal-lamp-before-unity.json');
 const state = migrateSave(checkpoint);
 vi.mocked(load).mockResolvedValue({state,recovered:false});
 app=createApp(App).use(createPinia());app.mount(document.body.appendChild(document.createElement('div')));await flush();
 button('继续游戏').click();await flush();
 await vi.dynamicImportSettled();
 const click = async (selector:string) => {
   const el = document.querySelector<HTMLButtonElement>(selector);
   expect(el, selector).toBeTruthy();
   el!.click();await flush();
 };
 expect(document.querySelector('[data-cinema]')).toBeNull();
 await click('[data-hotspot="estate-monument"]');
 vi.mocked(save).mockRejectedValueOnce(new Error("无法写入"));
 await click('[data-journey-action="gatherUnity"]');
 expect(document.querySelector('[data-cinema]')).toBeNull();
 if (!document.querySelector('[data-journey-action="gatherUnity"]')) await click('[data-hotspot="estate-monument"]');
 await click('[data-journey-action="gatherUnity"]');
 expect(vi.mocked(save).mock.lastCall![0].nascentJourney.growth.cultivation).toBe(2400);
 await click('[data-cinema="gate"] button');
 expect(document.querySelector('.action-feedback.expanded:not(.playing)')?.textContent).toContain('元婴圆满');
 expect(save).toHaveBeenCalledTimes(2);
});

it('正式末雷胜利交由凝婴演出，不叠加提前报喜的通用回执',async()=>{
 vi.mocked(load).mockResolvedValue({state:migrateSave(thunderLast)!,recovered:false});
 app=createApp(App).use(createPinia());app.mount(document.body.appendChild(document.createElement('div')));await flush();
 button('继续游戏').click();await flush();
 await vi.dynamicImportSettled();
 button('破开雷脉').click();await flush();
 expect(vi.mocked(save).mock.calls.at(-1)?.[0].realm).toBe(3);
 expect(document.querySelector('.receipt-dock')).toBeNull();
 expect(document.querySelector('.feedback-layer')).toBeNull();
 await vi.advanceTimersByTimeAsync(1299);
 expect(document.querySelector('[data-cinema]')).toBeNull();
 await vi.advanceTimersByTimeAsync(1);
 expect(document.querySelector('[data-cinema="nascent"]')).toBeTruthy();
 const calls = vi.mocked(save).mock.calls.length;
 document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
 await flush();
 expect(document.querySelector('[data-cinema]')).toBeNull();
 expect(document.querySelector('[aria-label="元婴突破所得"]')?.textContent).toContain('寿元上限');
 expect(save).toHaveBeenCalledTimes(calls);
});


it('金丹结算直接显示判定和丹药收支，练功经过可折叠重看', async () => {
 const { default: ready } = await import('../docs/promotion-save-play-20261116/golden-commit.json');
 const state = migrateSave(ready)!;
 vi.mocked(load).mockResolvedValue({state,recovered:false});
 app=createApp(App).use(createPinia());app.mount(document.body.appendChild(document.createElement('div')));await flush();
 for (const label of ['继续游戏','服丹叩关']) {button(label).click();await flush();}
 expect(document.querySelector('[data-cinema="golden"]')).toBeTruthy();
 button('跳过演出').click();await flush();
 expect(document.querySelector('[data-cinema]')).toBeNull();
 const receipt = document.querySelector('.action-feedback.expanded')!;
 const after = vi.mocked(save).mock.lastCall![0];
 expect(receipt.querySelector('[aria-label="破境前后战力"]')?.textContent)
   .toContain(`${growthPower(state).damage} → ${growthPower(after).damage}`);
 expect(receipt.querySelector('.receipt-note')?.textContent).toContain('判定 98/100');
 expect(receipt.querySelector('.receipt-changes')?.textContent).toContain('凝丹丹药');
 expect(receipt.querySelector('.receipt-next')?.textContent).toContain('先在行前居问明外海去向');
 const details = [...receipt.querySelectorAll('details')].find(item => item.textContent?.includes('稳住经脉'));
 expect(details?.open).toBe(false);
 expect(details?.querySelector('summary')?.textContent).toContain('行功经过');
 expect(button('知晓结果').closest('details')).toBeNull();
});
