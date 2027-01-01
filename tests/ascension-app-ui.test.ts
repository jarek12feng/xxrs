import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createApp, nextTick, type App as VueApp } from "vue";
import { createPinia } from "pinia";
import App from "../src/App.vue";

import { load, save } from "../src/save";
const audio = vi.hoisted(() => ({
  cue: vi.fn(), stopCue: vi.fn(),
  settings: vi.fn(),
  scene: vi.fn(),
  hidden: vi.fn(),
    duck: vi.fn(),
    stopChannel: vi.fn(),
    primeCinema: vi.fn(),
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
 const s = createGame('review','wood',847293);
 s.sense = 6;
 s.ascension = { realm: 0, step: 0, strain: 0, history: [] };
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
