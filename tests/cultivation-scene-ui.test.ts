import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import {createApp,nextTick,type App as VueApp} from 'vue';
import {createPinia} from 'pinia';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import App from '../src/App.vue';
import {dispatch,validState} from "../src/core";
import {load,save} from '../src/save';
import {outerSeaCheckpoint} from '../tools/outer-sea-checkpoint';
vi.mock('../src/save',()=>({load:vi.fn(),save:vi.fn()}));
let app:VueApp;
async function flush(){for(let i=0;i<8;i++)await nextTick();}
function button(label:string){const b=[...document.querySelectorAll('button')].find(b=>b.textContent?.includes(label));if(!b)throw new Error(label);return b;}
async function click(label:string){button(label).click();await flush();}
beforeEach(async()=>{
 vi.useFakeTimers();vi.mocked(save).mockReset().mockResolvedValue();
 let s=createGame('山居客','wood',42);
 for(const action of ['inspect','depart','medicine','prepare','depart','trail','challenge','return'] as const) s=dispatch(s,{type:'adventure',action,id:`home-${action}-${s.seen.length}`});
 s=dispatch(s,{type:'learning',choice:'spring',equip:true,id:'home-book'});
 expect(validState(s)).toBe(true);
 vi.mocked(load).mockResolvedValue({state:s,recovered:false});app=createApp(App).use(createPinia());app.mount(document.body.appendChild(document.createElement('div')));await flush();await click('继续游戏');await click('洞府修行');
});
afterEach(()=>{app?.unmount();document.body.innerHTML='';vi.useRealTimers();});
it('keeps the outer sea location when opening practice without travelling home',async()=>{
 app.unmount();document.body.innerHTML='';
 const ready=outerSeaCheckpoint();ready.stones=1200;
 const s=dispatch(ready,{type:'outerSea',action:{kind:'sail'},id:'practice-sea'});
 expect(s.outerSea.location).toBe('ferry');
 vi.mocked(load).mockResolvedValue({state:s,recovered:false});
 app=createApp(App).use(createPinia());app.mount(document.body.appendChild(document.createElement('div')));
 await flush();await click('继续游戏');await click('洞府修行');
 const room=document.querySelector('.cultivation-room')!;
 expect(room.textContent).toContain('外海古渡');
 expect(room.textContent).not.toContain('听松山居');
 expect(room.querySelector('.practice-caption')?.textContent).toContain('外海古渡');
 expect(save).not.toHaveBeenCalled();
});
it('starts in one home scene; only selected local controls expand and Escape restores the scene',async()=>{
 expect(document.querySelector('.quick-dock > button:first-child')).toBe(button('洞府修行'));
 const entries = document.querySelector('.quick-dock .cultivation-objects')!;
 for (const label of ['蒲团 · 打坐修行','案几 · 修行与杂务','丹炉 · 突破筹备','灯下 · 修行指引','山门 · 炼气历练']) {
   expect(entries.contains(button(label))).toBe(true);
 }
 expect(button('当前冒险').closest('.quick-dock')).toBeNull();
 expect(button('洞府修行').getAttribute('aria-pressed')).toBe('true');
 expect(document.body.textContent).not.toContain('存档已读取');
 const panel=document.querySelector<HTMLElement>('.cultivation-panel')!;
 expect(panel.style.display).toBe('none');expect(document.querySelector('[aria-label="洞府当前目标"]')).not.toBeNull();
 expect(document.querySelector('.narrative-stage')).toBeNull();
 await click('蒲团 · 打坐修行');expect(panel.style.display).not.toBe('none');
 expect(document.querySelector<HTMLElement>('.activity-grid')?.style.display).toBe('none');
 expect(panel.textContent).toContain('出关年龄');expect(panel.textContent).toContain('已度过的年月不能撤回');
 const animation = { onfinish: () => {}, cancel: vi.fn() };
 vi.spyOn(panel, 'animate').mockReturnValue(animation as unknown as Animation);
 document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await flush();
 expect(panel.style.display).not.toBe('none');
 animation.onfinish();expect(panel.style.display).toBe('none');expect(document.querySelector('[role=dialog]')).toBeNull();
 await click('丹炉 · 突破筹备');expect(document.querySelector<HTMLElement>('[aria-label="突破与固本准备"]')?.style.display).not.toBe('none');expect(panel.textContent).toContain('炼筑基丹 · 六月温养');
 panel.querySelector<HTMLButtonElement>('[aria-label="收起洞府操作"]')!.click();await flush();animation.onfinish();expect(panel.style.display).toBe('none');expect(save).not.toHaveBeenCalled();
});
it('exit opens the qi journey rather than the default road chapter',async()=>{
 await click('山门 · 炼气历练');expect(document.querySelector('.story-scenes')?.getAttribute('data-chapter')).toBe('qi');expect(document.querySelector('.cultivation-room')).toBeNull();expect(save).not.toHaveBeenCalled();
});
it('进出洞府都先收景再换景，跳过或连点不重复执行，洞府选项不重播', async () => {
 const animation = vi.spyOn(Element.prototype, 'getAnimations').mockReturnValue([{} as Animation]);
 const veil = () => document.querySelector<HTMLElement>('.scene-veil')!;
 const room = () => document.querySelector('.cultivation-room');
 const finish = async () => { veil().dispatchEvent(new Event('animationend')); await flush(); };
 try {
   await click('山门 · 炼气历练');
   expect(room()).toBeTruthy();
   expect(veil().dataset.phase).toBe('closing');
   const first = veil().dataset.effect;
   await finish();
   expect(room()).toBeNull();
   expect(document.querySelector('.story-scenes')?.getAttribute('data-chapter')).toBe('qi');
   expect(veil().dataset.phase).toBe('opening');
   expect(veil().dataset.effect).toBe(first);
   await finish();
   expect(veil()).toBeNull();
   await click('洞府修行');
   expect(room()).toBeNull();
   const second = veil();
   expect(second.dataset.effect).not.toBe(first);
   await click('洞府修行');
   expect(veil()).toBe(second);
   const skip = new KeyboardEvent('keydown', { key:'Escape', bubbles:true, cancelable:true });
   document.dispatchEvent(skip);
   await flush();
   expect(skip.defaultPrevented).toBe(true);
   expect(room()).toBeTruthy();
   expect(veil()).toBeNull();
   expect(document.querySelector('[role=dialog]')).toBeNull();
   await click('洞府修行');
   await click('蒲团 · 打坐修行');
   expect(veil()).toBeNull();
   await click('当前冒险');
   expect(veil().dataset.phase).toBe('closing');
   window.dispatchEvent(new Event('pointerdown'));
   await flush();
   expect(room()).toBeNull();
   expect(veil()).toBeNull();
   expect(save).not.toHaveBeenCalled();
 } finally { animation.mockRestore(); }
});
it('洞府丹炉先给当前缺口，小周天行功说明只在蒲团出现一次', async () => {
 const { state } = await load();
 const early = structuredClone(state!);
 early.qiJourney.cultivation.middle = false;
 early.qiJourney.cultivation.relic = false;
 expect(validState(early)).toBe(true);
 app.unmount();
 document.body.innerHTML = '';
 vi.mocked(load).mockResolvedValue({ state: early, recovered: false });
 app = createApp(App).use(createPinia());
 app.mount(document.body.appendChild(document.createElement('div')));
 await flush(); await click('继续游戏'); await click('洞府修行');
 await click('丹炉 · 突破筹备');
 const panel = document.querySelector('.cultivation-panel-body')!;
 const preparation = panel.querySelector('[aria-label="突破与固本准备"]')!;
 expect(preparation.textContent).toContain('先完成淬脉与内府凝元');
 expect(panel.textContent).not.toContain('平日吐纳，先在丹田蓄气');
 const journey = preparation.querySelector('details')!;
 expect(journey.open).toBe(false);
 expect(journey.textContent).toContain('青石遗府');
 await click('蒲团 · 打坐修行');
 expect(panel.textContent?.match(/平日吐纳，先在丹田蓄气/g)).toHaveLength(1);
 expect(save).not.toHaveBeenCalled();
});
it('keeps the same desktop status and view switch when alternating qi adventure and cultivation', async () => {
 app.unmount();
 document.body.innerHTML = '';
 const matchMedia = window.matchMedia.bind(window);
 const desktop = vi.spyOn(window, 'matchMedia').mockImplementation(query => {
   const media = matchMedia(query);
   if (query === '(min-width: 1100px)') Object.defineProperty(media, 'matches', { value: true });
   return media;
 });
 try {
   app = createApp(App).use(createPinia());
   app.mount(document.body.appendChild(document.createElement('div')));
   await flush();
   await click('继续游戏');
   const hud = document.querySelector('.game-hud')!;
   const status = hud.querySelector('.avatar-entry');
   const adventure = button('当前冒险');
   const controls = hud.querySelector('.scene-navigation-dock')!;
   expect(controls.contains(adventure)).toBe(true);
   expect(controls.querySelector('.scene-chapter-dock .story-chapters')?.contains(button('当前行旅'))).toBe(true);
   const sound = button('开启声音');
   expect(adventure.compareDocumentPosition(button('当前行旅')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
   expect(button('当前行旅').compareDocumentPosition(sound) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
   const journey = controls.querySelector<HTMLButtonElement>('.scene-shortcuts > button')!;
   expect(journey.getAttribute('aria-expanded')).toBe('false');
   journey.click();
   await flush();
   expect(journey.getAttribute('aria-expanded')).toBe('true');
   const kit = button('行装与功法');
   kit.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
   kit.click();
   await flush();
   expect(journey.getAttribute('aria-expanded')).toBe('false');
   expect(kit.getAttribute('aria-expanded')).toBe('true');
   document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
   await flush();
   expect(kit.getAttribute('aria-expanded')).toBe('false');
   expect(document.activeElement).toBe(kit);
   expect(document.querySelector('[role=dialog]')).toBeNull();
   await click('洞府修行');
   expect(hud.querySelector('.avatar-entry')).toBe(status);
   expect(controls.contains(adventure)).toBe(true);
   expect(hud.querySelector('.story-chapters')).toBeNull();
   expect(button('蒲团 · 打坐修行').closest('.quick-dock')).not.toBeNull();
   await click('当前冒险');
   expect(controls.contains(adventure)).toBe(true);
   expect(controls.querySelector('.scene-chapter-dock .story-chapters')).not.toBeNull();
   expect(save).not.toHaveBeenCalled();
 } finally {
   desktop.mockRestore();
 }
});
it('chores keep the original one-month command and a permanent pause while automatic work runs',async()=>{
 await click('案几 · 修行与杂务');expect(document.querySelector<HTMLElement>('.activity-grid')?.style.display).not.toBe('none');
 const footer = document.querySelector('.cultivation-panel-footer')!;
 for (const label of ['自动行动', '行动一月', '行动三月']) {
   expect(footer.contains(button(label))).toBe(true);
 }
 expect(footer.closest('.cultivation-panel-body')).toBeNull();
 const work=[...document.querySelectorAll<HTMLButtonElement>('.activity-grid button')].find(b=>b.textContent?.includes('劳作'))!;work.click();await flush();
 await click('行动一月');expect(save).toHaveBeenCalledTimes(1);await click('自动行动');
 expect(document.querySelector('.cultivation-pause')).not.toBeNull();document.querySelector<HTMLButtonElement>('[aria-label="收起洞府操作"]')!.click();await flush();expect(document.querySelector('.cultivation-pause')).not.toBeNull();await click('暂停当前修行');expect(document.querySelector('.cultivation-pause')).toBeNull();
});

it('repeated real App and StoryScenes exits retain explicit qi entry after returning from another chapter',async()=>{
 for(let i=0;i<3;i++){
  await click('山门 · 炼气历练');
  expect(document.querySelector('.story-scenes')?.getAttribute('data-chapter')).toBe('qi');
  const route=document.querySelector<HTMLButtonElement>('[data-hotspot="prepare"]');
  expect(route?.textContent).toContain('山道与历练');
  route!.click();await flush();
  expect(document.querySelector('[aria-label="现场操作"]')).not.toBeNull();
  await click('当前行旅');
  expect(document.querySelector('.story-scenes')?.getAttribute('data-chapter')).toBe('road');
  await click('洞府修行');
 }
 expect(save).not.toHaveBeenCalled();
});
