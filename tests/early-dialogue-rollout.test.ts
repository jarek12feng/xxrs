// @vitest-environment happy-dom
import { readDialogue } from "./read-dialogue";
import { createApp, h, nextTick, shallowRef, type App } from 'vue';
import { afterEach, expect, it, vi } from 'vitest';
import OpeningScene from '../src/scene2d/OpeningScene.vue';
import AdmissionScene from '../src/initiation/AdmissionScene.vue';
import QuietVisit from '../src/foundation-journey/QuietVisit.vue';
import CompanionshipPanel from '../src/companionship/CompanionshipPanel.vue';
import WorldPanel from '../src/WorldPanel.vue';
import { recognitionView } from '../src/recognition/view';
import { createCultivator } from '../tools/cultivator-fixture';
import { foundationMapCheckpoint } from '../tools/foundation-sites-checkpoint';
import { journeyPlayer } from '../tools/foundation-journey-checkpoint';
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
  expect(act).not.toHaveBeenCalled(); expect(JSON.stringify(game)).toBe(before);
});
it('admission speech belongs to the teacher actually shown', async () => {
  app = createApp({render:()=>h(AdmissionScene,{game:createCultivator('求学','wood',42),busy:false})});
  app.mount(document.body.appendChild(document.createElement('div'))); await flush();
  expect(document.querySelector('.speech-bubble > strong')?.textContent).toBe('温蘅');
  expect(document.querySelector('.speech-bubble')?.textContent).not.toContain('温蘅与季衡');
});
it('quiet visit reveals replies without blocking the next topic or changing the journey', async () => {
  const p = journeyPlayer(foundationMapCheckpoint()); p.act({kind:'mapPlan',plan:'public'});
  const game = p.state; const before = JSON.stringify(game);
  app = createApp({render:()=>h(QuietVisit,{game,busy:false})});
  app.mount(document.body.appendChild(document.createElement('div'))); await flush();
  expect(document.querySelector('.quiet-speech .spoken-dialogue')).not.toBeNull();
  expect(document.querySelector('.quiet-speech')?.textContent).not.toContain('显示全文');
  const reducedMotion = vi.spyOn(window, 'matchMedia').mockReturnValueOnce({ matches: true } as MediaQueryList);
  document.querySelector<HTMLButtonElement>('.quiet-speech [aria-label="收起对白"]')!.click();
  await flush();
  reducedMotion.mockRestore();
  expect(document.querySelector('.quiet-speech')).toBeNull();
  await click('看看她手边的图'); await click('坐一会儿，不谈行程');
  expect(await readDialogue()).toContain('缓坡');
  expect(document.querySelector('.quiet-observation')?.textContent).not.toContain('缓坡');
  expect(JSON.stringify(game)).toBe(before);
});
it('companionship uses the current conflict and keeps mixed prose folded', async () => {
  const game = createCultivator('同行','wood',42); game.social.gender='male'; game.companionship.stage='dispute';
  const saved = shallowRef(game);
  app = createApp({render:()=>h(CompanionshipPanel,{game:saved.value,busy:false})});
  app.mount(document.body.appendChild(document.createElement('div'))); await flush();
  await click('苏婉宁');
  expect(document.querySelector('.speech-bubble')?.textContent).toContain('名字');
  const prose = document.querySelector('.companion-prose');
  expect(prose?.closest('details')?.open).toBe(false);
});
it('sect mentor speaks once with a separate name while appointment requirements remain visible', async () => {
  const game = createCultivator('求教', 'wood', 42); game.journey.branch = 'jian';
  const view = recognitionView(game); const before = JSON.stringify(game); const act = vi.fn();
  expect(view.speaker).toBe('季衡');
  expect(view.speech).not.toContain('季衡：');
  expect(view.quote).toBe(`季衡：“${view.speech}”`);
  app = createApp({render:()=>h(WorldPanel,{game,busy:false,running:false,initialTab:'sect',onAct:act})});
  app.mount(document.body.appendChild(document.createElement('div'))); await flush();
  expect(document.querySelectorAll('.spoken-dialogue')).toHaveLength(1);
  expect(document.querySelector('.recognition')?.textContent).toContain(view.next);
  expect(document.querySelector('.recognition')?.textContent).not.toContain(view.speech);
  expect(await readDialogue()).toBe(view.speech);
  expect(act).not.toHaveBeenCalled(); expect(JSON.stringify(game)).toBe(before);
});
