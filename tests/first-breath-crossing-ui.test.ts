// @vitest-environment happy-dom
import { createApp, h, nextTick, ref, shallowRef } from 'vue';
import { expect, it, vi } from 'vitest';
import { createGame, createPlayerGame, dispatch, migrateSave } from '../src/core';
import OpeningScene from '../src/scene2d/OpeningScene.vue';
import { breathBeat, breathDuration } from '../src/scene2d/first-breath';
import { approachFerry, ferryStep } from '../src/scene2d/ferry-entrance';
import { swordFlight, swordGaze } from '../src/field-signs/sword-flight';
import LessonCrossing from '../src/wayfaring/LessonCrossing.vue';
import { provideTravelAudio } from '../src/wayfaring/travel-audio';
import { provideCinema } from '../src/presentation/cinema';

const play = vi.hoisted(() => vi.fn());
const mounted = vi.hoisted(() => vi.fn());
const gaze = vi.hoisted(() => vi.fn());
const enter = vi.hoisted(() => vi.fn());
vi.mock('../src/scene2d/renderer', () => ({
  mountStage: (_host: HTMLElement, _config: unknown, ready: () => void) => {
    mounted(ready);
    return { playFirstBreath: play, lookAtSword: gaze, playFerryEntrance: enter, destroy() {}, settle() {}, move() {} };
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
    expect(host.querySelector('.motive-choices')).toBeNull();
    host.querySelector<HTMLButtonElement>('[data-object="uphill"]')!.click();
    await nextTick();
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

it.each([[1920,1080],[1280,720],[1440,900],[2560,1080]])('陆迟在 %i×%i 沿石阶中间下坡，走出护栏才往船边拐', (width,height) => {
  const guide = {
    x: width*.38, y:height*.72, height:512, displayHeight:230,
    setTexture:vi.fn().mockReturnThis(), setOrigin:vi.fn().mockReturnThis(),
    setFlipX:vi.fn().mockReturnThis(), setScale:vi.fn().mockReturnThis(),
    setPosition:vi.fn().mockReturnThis(), setDepth:vi.fn().mockReturnThis(), setAlpha:vi.fn().mockReturnThis(),
  };
  const shadow = {...guide, y:guide.y-2, setPosition:vi.fn().mockReturnThis()};
  const report = vi.fn();
  const advance = approachFerry(guide as unknown as Parameters<typeof approachFerry>[0],
    shadow as unknown as Parameters<typeof approachFerry>[1],width,height,report);
  const scale = Math.max(width/1920,height/1080);
  let previous = 0;
  // Project the rendered feet back onto herb-ferry-arrival.webp, including cover cropping.
  for (const ms of [860,1580,2300,2840,3740,5900]) {
    advance(ms-previous);
    previous = ms;
    const [left,foot] = guide.setPosition.mock.lastCall!;
    const x = (left-width/2)/scale+960, y = (foot-height/2)/scale+540;
    expect(shadow.setPosition.mock.lastCall![0]).toBe(left);
    if (ms === 5900) {
      expect(report).toHaveBeenLastCalledWith('call');
      expect(left).toBeCloseTo(width*.38);
      expect(foot).toBeCloseTo(height*.60);
      continue;
    }
    expect(guide.setFlipX).toHaveBeenLastCalledWith(ms >= 2300);
    if (ms === 860) { expect(x).toBeCloseTo(1212); expect(y).toBeCloseTo(469); }
    if (ms === 1580) { expect(x).toBeGreaterThan(1225); expect(x).toBeLessThan(1260); }
    if (ms === 2300) { expect(x).toBeCloseTo(1274); expect(y).toBeCloseTo(532); }
    if (ms === 2840) { expect(x).toBeGreaterThan(1210); expect(y).toBeGreaterThan(548); }
    if (ms === 3740) { expect(x).toBeLessThan(1190); expect(y).toBeGreaterThan(570); }
  }
  advance(2600);
  expect(report).toHaveBeenLastCalledWith('answer');
  advance(4000);
  advance(60000);
  expect(report).toHaveBeenLastCalledWith('waiting');
  expect(guide.setPosition.mock.lastCall![1]).toBeCloseTo(height*.60);
  advance(100, true);
  expect(report).toHaveBeenLastCalledWith('notice');
  // The player can start moving again while Lu Chi reacts.
  advance(1600, false);
  expect(report).toHaveBeenLastCalledWith('approach');
  expect(guide.setPosition.mock.lastCall![1]).toBeGreaterThan(height*.60);
  expect(advance(2000,false)).toBe(true);
  expect(guide.setPosition.mock.lastCall![1]).toBeCloseTo(height*.72);
});

it('提前查篓也要听完船家回答，见到布上青光后陆迟才走近药篓', () => {
  expect(ferryStep(850)).toMatchObject({phase:'bells',alpha:0,t:0});
  const halfway = ferryStep(3380);
  expect(halfway.phase).toBe('path');
  expect(halfway.t).toBeCloseTo(.5);
  expect(halfway.scale).toBeLessThan(1);
  expect(ferryStep(3600).phase).toBe('path');
  const stride = Array.from({length:8}, (_,i) => ferryStep(860+i*120).frame);
  expect(new Set(stride).size).toBe(8);
  expect(ferryStep(6000)).toMatchObject({phase:'call',flip:true,frame:null});
  expect(ferryStep(9000,true)).toMatchObject({phase:'answer',flip:true,frame:null});
  expect(ferryStep(12400,true)).toMatchObject({phase:'notice',frame:null});
  expect(ferryStep(14000,true)).toMatchObject({phase:'approach',flip:true});
  expect(ferryStep(16000,true)).toMatchObject({phase:'landed',alpha:1,t:1,scale:1,frame:null});
  expect(ferryStep(Infinity)).toMatchObject({phase:'landed',alpha:1,t:1,scale:1,frame:null});
});

it('剑从左岸掠水向山门远去，越过少年前后只转头一次', () => {
  let last = swordFlight(650);
  const directions = new Set<number>();
  for (let ms = 700; ms <= 5650; ms += 50) {
    const now = swordFlight(ms);
    expect(now.x).toBeGreaterThan(last.x);
    expect(now.y).toBeLessThan(last.y);
    expect(now.size).toBeLessThan(last.size);
    const gaze = swordGaze(now.x, now.y, 16/9);
    if (directions.has(1)) expect(gaze.direction).toBe(1);
    directions.add(gaze.direction);
    last = now;
  }
  expect([...directions]).toEqual([-1, 1]);
  expect(last.x).toBeCloseTo(.66);
  expect(last.y).toBeCloseTo(.193);
  expect(last.opacity).toBe(0);
});

it.each([["boat", "手腕"], ["basket", "掌心"]])("断缆选 %s 后上岸读档，少年记得险情，不重播御剑", async (action, trace) => {
  let s = createPlayerGame("听雨","wood",42,"insightful","male");
  for (const choice of ["look", action, "ashore"])
    s = dispatch(s, { type:"volume", action:choice, step:s.qiJourney.volume!.step, id:choice });
  const game = shallowRef(migrateSave(JSON.parse(JSON.stringify(s))));
  const host = document.createElement("div");
  const sound = vi.fn();
  const app = createApp({render: () => h(OpeningScene,{game:game.value,busy:false,onSound:sound})});
  app.mount(host);
  try {
    expect(host.querySelector(".arrival-lead")?.textContent).toContain(trace);
    game.value = dispatch(game.value,{type:"qiJourney",action:"entry:unload",id:"lift"});
    await nextTick();
    await nextTick();
    expect(host.querySelector(".sword-run")).toBeNull();
    expect(host.querySelector('.passing [role="status"]')?.textContent).toContain("那一袖");
    expect(sound).not.toHaveBeenCalledWith("sword-passing");
  } finally { app.unmount(); }
});

it('一袖平江后搬起药包，少年惦记平江的本领，不重播御剑与破空声', async () => {
  const game = shallowRef(createGame('听雨','wood',42));
  const host = document.createElement('div');
  const sound = vi.fn();
  let cinema!: ReturnType<typeof provideCinema>;
  const app = createApp({setup() {
    cinema = provideCinema(vi.fn());
    return () => h(OpeningScene,{game:game.value,busy:false,onSound:sound});
  }});
  app.mount(host);
  try {
    expect(cinema.show({kind:'stillRiver'})).toBe(true);
    await nextTick();
    cinema.finish();
    game.value = dispatch(game.value,{type:'qiJourney',action:'entry:unload',id:'unload'});
    await nextTick();
    await nextTick();
    expect(host.querySelector('.sword-run')).toBeNull();
    expect(host.querySelector('.passing [role="status"]')?.textContent).toContain('那一袖');
    expect(sound).not.toHaveBeenCalledWith('sword-passing');
  } finally { app.unmount(); }
});

it('少年循剑光惊叹，选定志向才响铃，陆迟走到岸边再开口，读档不重演', async () => {
  const game = shallowRef(createGame('听雨','wood',42));
  const host = document.createElement('div');
  const sound = vi.fn();
  const mount = () => {
    const app = createApp({render: () => h(OpeningScene,{game:game.value,busy:false,onSound:sound})});
    app.mount(host);
    return app;
  };
  const before = mounted.mock.calls.length;
  let app = mount();
  try {
    await vi.waitFor(() => expect(mounted).toHaveBeenCalledTimes(before+1));
    host.querySelector<HTMLButtonElement>('[data-object="origin"]')!.click();
    vi.useFakeTimers();
    try {
      game.value = dispatch(game.value,{type:'qiJourney',action:'entry:unload',id:'unload'});
      await nextTick();
      host.querySelector('.sword-run img')!.dispatchEvent(new Event('load'));
      await vi.advanceTimersByTimeAsync(1200);
      expect(gaze).toHaveBeenLastCalledWith(expect.objectContaining({direction:-1}));
      await vi.advanceTimersByTimeAsync(2200);
      expect(gaze).toHaveBeenLastCalledWith(expect.objectContaining({direction:1}));
      expect(sound.mock.calls.filter(([cue]) => cue === 'sword-passing')).toHaveLength(1);
      await vi.advanceTimersByTimeAsync(2500);
      expect(host.querySelector('.passing [role="status"]')?.textContent).toContain('山门');
      expect(gaze).toHaveBeenLastCalledWith(expect.objectContaining({direction:1}));
      await vi.advanceTimersByTimeAsync(1700);
      expect(gaze).toHaveBeenLastCalledWith();
    } finally { vi.useRealTimers(); }
    expect(host.querySelector('.passing')).toBeNull();
    game.value = dispatch(game.value,{type:'qiJourney',action:'entry:steady',id:'breath'});
    await nextTick();
    expect(enter).not.toHaveBeenCalled();
    host.querySelector<HTMLButtonElement>('[data-object="uphill"]')!.click();
    await nextTick();
    enter.mockImplementationOnce(report => { report('bells'); return true; });
    game.value = dispatch(game.value,{type:'qiJourney',action:'origin:world',id:'vow'});
    await nextTick();
    // The player can finish the choices before the renderer has loaded.
    expect(enter).not.toHaveBeenCalled();
    expect(host.querySelector('[data-object="basket"]')).toBeNull();
    mounted.mock.lastCall![0]({});
    await nextTick();
    expect(sound).toHaveBeenCalledWith('apothecary-bell');
    expect(host.querySelector('[data-object="basket"]')).toBeNull();
    expect(host.querySelector('[data-object="luchi"]')).toBeNull();
    const report = enter.mock.calls[0][0];
    report('path');
    await nextTick();
    expect(sound).not.toHaveBeenCalledWith('quay-steps');
    expect(host.querySelector('[data-object="basket"]')).toBeNull();
    report('call');
    await nextTick();
    expect(host.querySelector('[data-object="basket"]')).toBeNull();
    expect(host.querySelector('.ferry-call')?.textContent).toContain('船家');
    expect(host.querySelector('.ferry-call')?.textContent).toContain('我爹');
    expect(host.querySelector('.conversation-dock')).toBeNull();
    expect(host.querySelector('img[alt="船头执篙的船家"]')).toBeTruthy();
    report('answer');
    await nextTick();
    expect(host.querySelector('.ferry-answer')?.textContent).toContain('没见着');
    expect(host.querySelector('.ferry-answer')?.textContent).toContain('药篓');
    expect(host.querySelector('[data-object="basket"]')).toBeNull();
    expect(host.querySelector('.ferry-call')).toBeNull();
    report('waiting');
    await nextTick();
    expect(host.querySelector('[data-object="basket"]')).toBeTruthy();
    expect(host.querySelector('[data-object="luchi"]')?.textContent).toBe('背剑青年');
    expect(game.value.adventure.clue).toBe(false);
    game.value = dispatch(game.value,{type:'adventure',action:'inspect',id:'basket'});
    await nextTick();
    expect(host.textContent).not.toContain('正等你回话');
    expect(host.querySelector('[data-object="exit"]')).toBeNull();
    report('notice');
    await nextTick();
    expect(host.querySelector('.ferry-notice')?.textContent).toContain('布');
    expect(host.querySelector('.basket-glint')).toBeTruthy();
    expect(sound).toHaveBeenCalledWith('water-drop');
    expect(host.querySelector('[data-object="luchi"]')).toBeNull();
    expect(host.querySelector('[data-object="exit"]')).toBeNull();
    expect(host.textContent).not.toContain('我叫陆迟');
    report('landed');
    await nextTick();
    expect(host.querySelector('.basket-glint')).toBeNull();
    expect(host.querySelector('[data-object="luchi"]')).toBeTruthy();
    const answer = async (part: string) => {
      const button = [...host.querySelectorAll('button')].find(b => b.textContent?.includes(part));
      expect(button, part).toBeTruthy();
      button!.click();
      await nextTick();
    };
    const saved = JSON.stringify(game.value);
    const dock = host.querySelector<HTMLElement>('.conversation-dock')!;
    // 陆迟已从船边走到药篓旁，对话跟随落脚点。
    expect(dock.style.getPropertyValue('--speaker-x')).toBe('46%');
    expect(dock.querySelector('.conversation-bubble .spoken-dark')?.textContent).toContain('我叫陆迟');
    expect(dock.querySelector('.conversation-bubble .conversation-actions')).toBeNull();
    expect(host.querySelector('.conversation-dock .conversation-actions')?.textContent).toContain('你认得这药篓');
    expect(host.querySelector('.speech-bubble')).toBeNull();
    await answer('我叫听雨');
    expect(host.textContent).toContain('我爹进山采药');
    host.querySelector<HTMLButtonElement>('[aria-label="收起对白"]')!.click();
    await nextTick();
    expect(host.querySelector('.conversation-dock .spoken-dark')).toBeNull();
    expect(host.querySelector('.conversation-actions')?.textContent).toContain('上山找温蘅');
    await answer('重听');
    expect(host.querySelector('.conversation-dock .spoken-dark')?.textContent).toContain('我爹进山采药');
    await answer('上山找温蘅');
    expect(host.textContent).toContain('一道走');
    await answer('再看看药篓');
    expect(host.querySelector('.stage-interaction')?.textContent).toContain('红绳');
    await answer('陆迟');
    expect(host.textContent).toContain('一道走');
    expect(JSON.stringify(game.value)).toBe(saved);
    app.unmount();
    app = mount();
    await vi.waitFor(() => expect(mounted).toHaveBeenCalledTimes(before+2));
    expect(enter).toHaveBeenCalledTimes(1);
    expect(host.querySelector('.passing')).toBeNull();
    expect(host.querySelector('[data-object="luchi"]')).toBeTruthy();
    await answer('上山石阶');
    expect(host.textContent).toContain('我叫陆迟');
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
