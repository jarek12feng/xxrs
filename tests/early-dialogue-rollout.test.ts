// @vitest-environment happy-dom
import { readDialogue } from "./read-dialogue";
import { createApp, h, nextTick, shallowRef, type App } from 'vue';
import { afterEach, expect, it, vi } from 'vitest';
import OpeningScene from '../src/scene2d/OpeningScene.vue';
import AdmissionScene from '../src/initiation/AdmissionScene.vue';
import CompanionshipPanel from '../src/companionship/CompanionshipPanel.vue';

import { createCultivator } from '../tools/cultivator-fixture';

import { dispatch } from '../src/core';
vi.mock('../src/scene2d/renderer', () => ({ mountStage: () => { throw new Error('accessible fixture'); } }));
let app: App;
afterEach(() => { app?.unmount(); document.body.innerHTML = ''; });
const flush = async () => { await nextTick(); await nextTick(); };
async function click(label: string) {
  const button = [...document.querySelectorAll('button')].find(b => b.textContent?.includes(label));
  expect(button, label).toBeTruthy(); button!.click(); await flush();
}
it('apothecary speech uses the shared player without changing resources', async () => {
  let game = createCultivator('药庐', 'wood', 42);
  for (const action of ['inspect','depart'] as const) game = dispatch(game, {type:'adventure',action,id:action});
  const act = vi.fn(); const before = JSON.stringify(game);
  app = createApp({render:()=>h(OpeningScene,{game,busy:false,onAct:act})});
  app.mount(document.body.appendChild(document.createElement('div'))); await flush();
  document.querySelector<HTMLButtonElement>('[data-object="medicine"]')!.click(); await flush();
  expect(document.querySelector('.spoken-dialogue')).not.toBeNull();
  expect(await readDialogue()).toContain('药');
  document.querySelector<HTMLButtonElement>('[aria-label="收起对白"]')!.click();await flush();
  document.querySelector<HTMLButtonElement>('[data-object="medicine"]')!.click();await flush();
  expect(document.querySelector('.spoken-dialogue')).not.toBeNull();
  expect(act).not.toHaveBeenCalled(); expect(JSON.stringify(game)).toBe(before);
});
it('admission speech belongs to the teacher actually shown', async () => {
  app = createApp({render:()=>h(AdmissionScene,{game:createCultivator('求学','wood',42),busy:false})});
  app.mount(document.body.appendChild(document.createElement('div'))); await flush();
  expect(document.querySelector('.conversation-dock .conversation-name')?.textContent).toBe('温蘅');
  expect(document.querySelector('.conversation-dock')?.textContent).not.toContain('温蘅与季衡');
});
it('山祠获救药工只说眼前的话，不另挡一层空操作区',async()=>{
  const game=createCultivator('山祠','wood',42);
  game.adventure.step='home';
  app=createApp(OpeningScene,{game,busy:false});app.mount(document.body.appendChild(document.createElement('div')));await flush();
  const worker=document.querySelector<HTMLButtonElement>('[data-object="worker"]');
  expect(worker).not.toBeNull();worker!.click();await flush();
  expect(document.querySelector('.npc-speech > strong')?.textContent).toBe('药工');
  expect(document.querySelector<HTMLElement>('.stage-interaction')?.style.display).toBe('none');
});
it('companionship uses the current conflict and keeps mixed prose folded', async () => {
  const game = createCultivator('同行','wood',42); game.social.gender='male'; game.companionship.stage='dispute';
  const saved = shallowRef(game);
  app = createApp({render:()=>h(CompanionshipPanel,{game:saved.value,busy:false})});
  app.mount(document.body.appendChild(document.createElement('div'))); await flush();
  await click('苏婉宁');
  expect(document.querySelector('.conversation-dock .npc-speech')?.textContent).toContain('名字');
  const prose = document.querySelector('.companion-prose');
  expect(prose?.closest('details')?.open).toBe(false);
  expect(document.querySelector('.narrative-inspector .dialogue-portrait')).toBeNull();
});
