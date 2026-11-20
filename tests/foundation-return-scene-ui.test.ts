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
const flush=async()=>{for(let i=0;i<12;i++)await nextTick();};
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
});
