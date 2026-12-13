// @vitest-environment happy-dom
import { createApp, h, nextTick, ref, shallowRef } from 'vue';
import { expect, it, vi } from 'vitest';
import { createGame, dispatch } from '../src/core';
import OpeningScene from '../src/scene2d/OpeningScene.vue';
import { breathBeat, breathDuration } from '../src/scene2d/first-breath';
import LessonCrossing from '../src/wayfaring/LessonCrossing.vue';
import { provideTravelAudio } from '../src/wayfaring/travel-audio';

const play = vi.hoisted(() => vi.fn());
const mounted = vi.hoisted(() => vi.fn());
vi.mock('../src/scene2d/renderer', () => ({
  mountStage: () => {
    mounted();
    return { playFirstBreath: play, destroy() {}, settle() {}, move() {} };
  },
}));

it('only the saved first breath plays and leaves the motive buttons usable', async () => {
  const game = shallowRef(createGame('听雨','wood',42));
  const sound = vi.fn();
  const host = document.createElement('div');
  const mount = () => {
    const app = createApp({render: () => h(OpeningScene,{game:game.value,busy:false,onSound:sound})});
    app.mount(host);
    return app;
  };
  let app = mount();
  try {
    await vi.waitFor(() => expect(mounted).toHaveBeenCalledTimes(1));
    host.querySelector<HTMLButtonElement>('[data-object="origin"]')!.click();
    for(const action of ['entry:unload','entry:force','entry:steady'] as const){
      await nextTick();
      expect(play).not.toHaveBeenCalled();
      game.value = dispatch(game.value,{id:action,type:'qiJourney',action});
    }
    await nextTick();
    expect(play).toHaveBeenCalledTimes(1);
    expect(sound).toHaveBeenCalledWith('discern');
    expect(host.querySelector('.motive-choices button:not(:disabled)')).toBeTruthy();
    app.unmount();
    app = mount();
    await nextTick();
    expect(play).toHaveBeenCalledTimes(1);
    expect(breathBeat(0).opacity).toBe(0);
    expect(breathBeat(2400).draw).toBeCloseTo(1,1);
    expect(breathBeat(breathDuration).opacity).toBe(0);
  } finally { app.unmount(); }
});

it('practice layers and effects use playback progress, including pause and early skip', async () => {
  const progress = ref(0);
  const cue = vi.fn();
  const host = document.createElement('div');
  const app = createApp({setup(){
    provideTravelAudio(cue, vi.fn(), () => ({music:'sword-road',ambient:null}), vi.fn());
    return () => progress.value<1 ? h(LessonCrossing,{progress:progress.value, mentor:'teacher.webp'}) : null;
  }});
  app.mount(host);
  try {
    expect(host.querySelector('.signal')).toBeTruthy();
    progress.value = .25;
    await nextTick();
    expect(host.querySelector('.near')).toBeTruthy();
    expect(host.querySelector('.teacher')).toBeNull();
    progress.value = .47;
    await nextTick();
    expect(host.querySelector('.gust')).toBeTruthy();
    progress.value = 1;
    await nextTick();
    expect(cue.mock.calls).toEqual([['sword-lift']]);
    expect(host.querySelector('.gust')).toBeNull();
  } finally { app.unmount(); }
});
