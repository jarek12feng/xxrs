// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App as VueApp } from 'vue';
import { createPinia } from 'pinia';
import App from '../src/App.vue';
import { migrateSave } from '../src/core';
import { load, save } from '../src/save';
vi.mock('../src/save', () => ({load:vi.fn(),save:vi.fn()}));
let app: VueApp;
const flush=async()=>{for(let i=0;i<12;i++)await nextTick();
  await vi.dynamicImportSettled();};
async function click(label:string){const button=[...document.querySelectorAll('button')].find(b=>b.textContent?.includes(label));expect(button).toBeDefined();button!.click();await flush();}
afterEach(()=>{app?.unmount();document.body.innerHTML='';vi.clearAllMocks();});
it('从修行页贯通周天后回到古道现场，不打开默认目的地地图',async()=>{
 const s=migrateSave(JSON.parse(readFileSync('docs/pact-continuation-20261113/normal-save-month978.json','utf8')));
 s.foundationJourney.cultivation=500;
 vi.mocked(load).mockResolvedValue({state:s,recovered:false});vi.mocked(save).mockResolvedValue();
 app=createApp(App).use(createPinia());app.mount(document.body.appendChild(document.createElement('div')));await flush();
 await click('继续游戏');await click('洞府修行');await click('蒲团');await click('贯通周天 · 不耗');
 expect(vi.mocked(save).mock.calls.at(-1)?.[0].foundationJourney.condensation).toBe(true);
 await click('知晓结果');
 expect(document.querySelector('[aria-label="山河地图"]')).toBeNull();
 expect(document.querySelector('[aria-label="云外古道"]')).not.toBeNull();
 await click('石阶上的归流阵');
 const inspector=document.querySelector('[aria-label="现场操作"]');
 expect(inspector?.textContent).toContain('圆满试炼 · 长风归流');
 expect(inspector?.textContent).toContain('引气归流');
});


it('在蒲团开始调息考验后立即进入已保存的古道交锋', async () => {
 const s=migrateSave(JSON.parse(readFileSync('docs/p2-f85-review/normal-month994.json','utf8')));
 s.foundationJourney.rescue=0;
 s.foundationJourney.target='none';
 s.foundationJourney.growth.steady='none';
 s.foundationJourney.growth.steadyStudy='practice';
 vi.mocked(load).mockResolvedValue({state:s,recovered:false});vi.mocked(save).mockResolvedValue();
 app=createApp(App).use(createPinia());app.mount(document.body.appendChild(document.createElement('div')));await flush();
 await click('继续游戏');await click('洞府修行');await click('蒲团');await click('开始调息考验');
 const saved=vi.mocked(save).mock.calls.at(-1)?.[0];
 expect(saved?.foundationJourney.duel?.id).toBe('steady');
 expect(saved?.month).toBe(s.month+1);
 expect(document.querySelector('[aria-label="洞府场景与修行"]')).toBeNull();
 expect(document.querySelector('.combat-tell')?.textContent).toContain('逆流压向经脉');
});

it('回到行前居即可从现场收束筑基，无需另进洞府', async () => {
  const state = migrateSave(JSON.parse(readFileSync('docs/foundation-completion-20261113/normal-save-month1240.json', 'utf8')));
  state.foundationJourney.epilogue = false;
  vi.mocked(load).mockResolvedValue({ state, recovered: false });
  vi.mocked(save).mockResolvedValue();
  app = createApp(App).use(createPinia());
  app.mount(document.body.appendChild(document.createElement('div')));
  await flush();
  await click('继续游戏');
  await click('筑基行旅');
  const scene = document.querySelector('[aria-label="听松行前居"]')!;
  expect(scene?.textContent).toContain('到窗下卸下行囊');
  await click('归山 · 在窗下卸下行囊');
  const saved = vi.mocked(save).mock.calls.at(-1)![0];
  expect(saved.foundationJourney.epilogue).toBe(true);
  expect(saved.month).toBe(state.month);
  expect(document.querySelector('[aria-label="洞府场景与修行"]')).toBeNull();
  await click('知晓结果');
  expect([...document.querySelectorAll('button')].some(button => button.textContent?.includes('归山 · 在窗下卸下行囊'))).toBe(false);
});
