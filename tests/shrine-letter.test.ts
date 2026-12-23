// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef, type App } from 'vue';
import { afterEach, expect, it, vi } from 'vitest';
import { dispatch, migrateSave, type State } from '../src/core';
import ActionFeedback from '../src/ActionFeedback.vue';
import { gameAudioScene } from "../src/audio-scene";
import { actionReceipt } from '../src/action-feedback';
import MistPanel from '../src/MistPanel.vue';
import { shrineOath } from '../src/mist-return';
import { eventSpeech } from '../src/presentation/dialogue/event-speech';
import OpeningScene from '../src/scene2d/OpeningScene.vue';
import { openingRun } from '../tools/opening-pace';
import { mistCheckpoint } from '../tools/mist-checkpoint';

vi.mock('../src/scene2d/renderer', () => ({ mountStage: () => { throw new Error('accessible fixture'); } }));
let app: App;
afterEach(() => { app?.unmount(); });

const { steps, practice } = openingRun('blade', false);
const start = steps.findIndex(step => step.game.adventure.step === 'shrine');
const shrine = steps[start]!.game;
const lit = dispatch(shrine, { type:'qiJourney', action:'entry:mortar', id:'read-wall' });

it('山祠可从灯灰直接转看药圃和阵门，查看物件时把操作区移到侧边', async () => {
  const host = document.createElement('div');
  const act = vi.fn();
  app = createApp({render: () => h(OpeningScene, {game:shrine, busy:false, onAct:act})});
  app.mount(host);
  for (const id of ['mortar', 'herbs', 'gate', 'exit']) {
    const item = host.querySelector<HTMLButtonElement>(`[data-object="${id}"]`)!;
    item.click();
    await nextTick();
    expect(item.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('.stage-interaction')?.classList.contains('shrine-object')).toBe(id !== 'exit');
  }
  expect(act).not.toHaveBeenCalled();
});

it('举灯落灰后可移灯辨字，不再发命令，不预先揭开墙上的誓言', async () => {
  const state = shallowRef(shrine);
  const host = document.createElement('div');
  const act = vi.fn();
  app = createApp({render: () => h(OpeningScene, {game:state.value, busy:false, onAct:act})});
  app.mount(host);
  host.querySelector<HTMLButtonElement>('[data-object="mortar"]')!.click();
  await nextTick();
  expect(host.querySelector('.wall-letter')).toBeNull();
  host.querySelector<HTMLButtonElement>('.object-actions button')!.click();
  expect(act).toHaveBeenCalledWith({ type:'qiJourney', action:'entry:mortar' });
  expect(host.querySelector('.wall-letter')).toBeNull();
  state.value = migrateSave(structuredClone(lit));
  await nextTick();
  const wall = host.querySelector<HTMLButtonElement>('button.wall-letter')!;
  wall.click();
  await nextTick();
  expect(wall.textContent).toContain('末笔往右');
  expect(host.textContent).not.toContain('若我未归');
  wall.click();
  await nextTick();
  expect(wall.getAttribute('aria-pressed')).toBe('false');
  expect(state.value).toEqual(lit);
  expect(act).toHaveBeenCalledTimes(1);
});

function settle(s: State, month: number) {
  return dispatch(s, { type:'advance', activity:'cultivate', months:month - s.month, id:'sit-' + month });
}
function choose(s: State, option: string) {
  return dispatch(s,{type:'choose',instanceId:s.pending!.id,option,id:'chose-' + option});
}
it('只按实际石刻与谈心经历回应，未看石缝照常赴约', () => {
  let found = lit;
  for (const step of steps.slice(start + 1)) {
    found = dispatch(found, { ...step.input, id:'after-lamp-' + found.seen.length });
    if (found.journey.learning.book) break;
  }
  const met = settle(found, 3);
  const sound = (s:State) => gameAudioScene(s, "", "青嶂关", "road");
  expect(sound(met)).toEqual({ music:"ferry-letter", ambient:"waterside" });
  expect(eventSpeech(met)?.lines.join("")).toContain("药布");
  expect(met.pending?.kind).toBe('meeting');
  expect(eventSpeech(met)?.lines.join('')).toContain('拓下个「山」');
  expect(eventSpeech(met)?.lines.join('')).not.toContain('你举灯');
  expect(eventSpeech(settle(practice,3))?.lines.join('')).not.toContain('拓下');
  const tea = settle(choose(met,'promise'),12);
  expect(sound(tea)).toEqual({ music:"crooked-stroke", ambient:"rain-shelter" });
  expect(eventSpeech(tea)?.lines.join('')).toContain('旧信');
  const snow = settle(choose(tea,'listen'),24);
  expect(sound(snow)).toEqual({ music:"winter-tea", ambient:"snow-wind" });
  expect(sound(choose(snow,"herbs")).music).not.toBe("winter-tea");
  expect(eventSpeech(migrateSave(structuredClone(snow)))?.lines.join('')).toContain('炉炭');
  expect(eventSpeech(settle(choose(tea,'leave'),24))?.lines.join('')).not.toContain('炉炭');
});

it('雾海旧墙只在举探灵灯后才拼回末笔，错过灯灰仍可看全誓言', async () => {
  const mist = lit.adventure.mist;
  expect(shrineOath(mist, '陆迟', true)).toContain('陆迟展开旧拓');
  expect(shrineOath(mist, '陆迟', false)).not.toContain('旧拓');
  expect(shrineOath(mist, '行路手记', true)).not.toContain('陆迟展开旧拓');
  const wall = (s:State, revisited:boolean) => {
    const copy = structuredClone(s);
    Object.assign(copy.adventure.mist, { stage:'shrine', lamp:true, revisited });
    return copy;
  };
  const game = shallowRef(wall(lit, false));
  const host = document.createElement('div');
  const act = vi.fn();
  app = createApp({render: () => h(MistPanel,{game:game.value,busy:false,onAct:act})});
  app.mount(host);
  async function read() {
    await nextTick();
    host.querySelector<HTMLButtonElement>('[data-hotspot="object"]')!.click();
    await nextTick();
    return host.querySelector('.mist-reading')!.textContent;
  }
  expect(await read()).not.toContain('若我未归');
  game.value = wall(lit, true);
  expect(await read()).toContain('当年伏肩劲');
  expect(host.querySelector('.wall-letter.rubbing')).not.toBeNull();
  game.value = wall(shrine, true);
  await nextTick();
  expect(host.querySelector('.mist-reading')?.textContent).toContain('若我未归');
  expect(host.querySelector('.wall-letter')).toBeNull();
  expect(act).not.toHaveBeenCalled();
});

it('归灯结算保留见闻原文，只讲一遍经过，确认按钮单独留在正文外', () => {
  let game = structuredClone(mistCheckpoint());
  game.qiJourney.traces = lit.qiJourney.traces;
  for (const action of ['receive','accept','luchi','garden','attune','gate','steady','challenge','read','share','shrine'] as const) {
    game = dispatch(game, {id:'return-' + action, type:'mist', action});
  }
  const intent = {type:'mist', action:'illuminate'} as const;
  const after = dispatch(game, {...intent, id:'return-light'});
  const receipt = actionReceipt(game, after, intent)!;
  const {outcome, title} = receipt.completion!;
  expect(outcome).toContain('陆迟展开旧拓');
  expect(after.log[0]?.text).toContain('：' + outcome);
  const host = document.createElement('div');
  app = createApp(ActionFeedback,{receipt:{...receipt,process:undefined,ritual:null},expanded:true});
  app.mount(host);
  expect(host.textContent?.split(title)).toHaveLength(2);
  expect(host.textContent?.split(outcome)).toHaveLength(2);
  expect(host.querySelector('.receipt-body + .receipt-confirmation button')).not.toBeNull();
});

it("渡口赴约、阵前、分丹听见旧日乐句，独自取丹不借陆迟的家书", () => {
  const s = structuredClone(practice);
  const room = () => gameAudioScene(s, "", "听松山居", "qi");
  s.pending = { id: "1:120:departure", kind: "departure" };
  expect(room()).toEqual({ music: "green-stone", ambient: "waterside" });
  s.pending.kind = "crossing";
  expect(room().music).toBe("hollow-stone");
  s.pending.kind = "relic";
  expect(room().music).toBe("hollow-stone");
  s.qiJourney.cultivation.relic = true;
  expect(room().music).toBe("crooked-stroke");
  s.story.choice = "missed";
  expect(room().music).toBe("hollow-stone");
});
