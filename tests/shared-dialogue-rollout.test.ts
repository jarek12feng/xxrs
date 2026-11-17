// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from 'vue';
import { afterEach, expect, it, vi } from 'vitest';
import NarrativeStage from '../src/scene2d/NarrativeStage.vue';
import SceneBackdrop from '../src/SceneBackdrop.vue';
import SpokenDialogue from '../src/presentation/dialogue/SpokenDialogue.vue';
import { setDialogueSpeed } from '../src/presentation/dialogue/preferences';
let dispose = () => {};
afterEach(() => { dispose(); document.body.innerHTML=''; vi.useRealTimers(); });
it('existing explicit speech opts into gradual playback without hiding actions', async () => {
  vi.useFakeTimers(); setDialogueSpeed('normal');
  const speaker = shallowRef('温蘅');
  const app=createApp({render:()=>h(NarrativeStage, {image:'',title:'药坪',stageKey:'test',active:'person',hotspots:[{id:'person',kind:'person',speaker:speaker.value,label:'师长',x:30,y:50,speech:'先让我看看你的药。'}]},()=>h('button',{class:'real-action'},'递上药包'))});
  app.mount(document.body.appendChild(document.createElement('div'))); dispose=()=>app.unmount();
  expect(document.querySelector('.spoken-visible')?.textContent).toBe('');
  expect(document.querySelector<HTMLButtonElement>('.real-action')?.disabled).toBe(false);
  document.querySelector<HTMLButtonElement>('.spoken-skip')!.click(); await nextTick();
  expect(document.querySelector('.spoken-visible')?.textContent).toContain('看看你的药');
  speaker.value='季衡'; await nextTick();
  expect(document.querySelector('.spoken-visible')?.textContent).toBe('');
});
it('SceneBackdrop animates only explicit live speech and keeps records instant', async () => {
  vi.useFakeTimers(); setDialogueSpeed('normal');
  const live=shallowRef(false);
  const app=createApp({render:()=>h(SceneBackdrop,{title:'师门',image:'',speaker:'温蘅',quote:'先坐下，手给我看看。',liveSpeech:live.value})});
  app.mount(document.body.appendChild(document.createElement('div'))); dispose=()=>app.unmount();
  expect(document.querySelector('.spoken-dialogue')).toBeNull();
  live.value=true; await nextTick();
  expect(document.querySelector('.spoken-visible')?.textContent).toBe('');
  expect(document.querySelector('.spoken-dark')).not.toBeNull();
});
it('dark dialogue keeps single-row controls and no embedded speed setting', () => {
  const app=createApp({render:()=>h(SpokenDialogue,{lines:['道友，请。'],tone:'dark'})});
  app.mount(document.body.appendChild(document.createElement('div'))); dispose=()=>app.unmount();
  expect(document.querySelector('.spoken-dark')).not.toBeNull();
  expect(document.querySelector('.spoken-dialogue select')).toBeNull();
});
