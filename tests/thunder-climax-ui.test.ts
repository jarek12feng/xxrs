// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import { createApp, h, nextTick, shallowRef, type App } from 'vue';
import ThunderClimax from '../src/nascent-soul/ThunderClimax.vue';
import { provideRevealMusic } from '../src/presentation/reveal-music';
import NascentPanel from '../src/nascent-soul/NascentPanel.vue';
import { battleSettlementKey, type SettlementField } from '../src/scene2d/combat/battle-settlement';
import type { State } from '../src/core';
import { goldenLateCheckpoint } from '../tools/golden-completion-checkpoint';
let app: App;
afterEach(()=>{app?.unmount();vi.useRealTimers();vi.restoreAllMocks();document.body.innerHTML='';});
it('保存状态触发开劫；跳过不修改状态，成功演出等待最后一击，卸载释放计时器',async()=>{
  vi.useFakeTimers();
  const state=shallowRef(goldenLateCheckpoint() as State);
  state.value.nascentSoul.attempt={phase:2,flow:5,spirit:4,stability:7};
  const performing=vi.fn(),sound=vi.fn();
  let music!: ReturnType<typeof provideRevealMusic>;
  app=createApp({setup(){ music=provideRevealMusic(vi.fn()); return ()=>h(ThunderClimax,{game:state.value,onPerforming:performing,onSound:sound}); }});
  app.mount(document.body.appendChild(document.createElement('div')));
  const started=structuredClone(state.value);
  started.month+=6;started.nascentSoul.attempt=null;
  started.nascentSoul.thunder.battle={kind:'tribulation',wave:0,turn:0,hp:100,maxHp:100,enemy:280,effect:''};
  state.value=started;await nextTick();
  expect(document.querySelector('[data-stage="gather"]')).toBeTruthy();
  expect(sound).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1600);
  expect(sound.mock.calls.flat()).toEqual(['strike']);
  const saved=JSON.stringify(state.value);
  document.querySelector<HTMLButtonElement>('button')!.click();await nextTick();
  expect(document.querySelector('.thunder-climax')).toBeNull();
  expect(JSON.stringify(state.value)).toBe(saved);
  expect(performing).toHaveBeenLastCalledWith(false);
  const won=structuredClone(started);won.nascentSoul.thunder.battle=null;won.nascentSoul.thunder.cleared=true;won.realm=3;
  won.nascentSoul.thunder.last={serial:1,move:'strike',damage:1,incoming:1,wave:2,outcome:'win'};
  state.value=won;await nextTick();
  expect(document.querySelector('.thunder-climax')).toBeNull();
  await vi.advanceTimersByTimeAsync(1300);await nextTick();
  expect(document.querySelector('[data-stage="silence"]')).toBeTruthy();
  expect(document.querySelector<HTMLImageElement>('.climax-hero')!.src).toContain('golden-guard');
  await vi.advanceTimersByTimeAsync(3800);await nextTick();
  expect(document.querySelector('[data-stage="rise"]')).toBeTruthy();
  expect(document.querySelector<HTMLImageElement>('.climax-hero')!.src).toContain('nascent-idle');
  expect(music.value).toBeUndefined();
  await vi.advanceTimersByTimeAsync(6000);
  expect(music.value).toBe('grand-realm');
  document.querySelector<HTMLButtonElement>('.growth-summary button')!.click();
  await nextTick();
  expect(music.value).toBeUndefined();
  app.unmount();expect(performing).toHaveBeenLastCalledWith(false);
  performing.mockClear();await vi.advanceTimersByTimeAsync(10000);
  expect(performing).not.toHaveBeenCalled();
});

it('减少动态效果直接保留已结算场景，不锁住操作也不重放旧成果',async()=>{
  vi.spyOn(window,'matchMedia').mockReturnValue({matches:true,addEventListener(){},removeEventListener(){}} as unknown as MediaQueryList);
  const state=shallowRef(goldenLateCheckpoint() as State);
  state.value.nascentSoul.attempt={phase:2,flow:5,spirit:4,stability:7};
  const performing=vi.fn();
  app=createApp({render:()=>h(ThunderClimax,{game:state.value,onPerforming:performing})});
  app.mount(document.body.appendChild(document.createElement('div')));
  const started=structuredClone(state.value);
  started.month+=6;started.nascentSoul.attempt=null;
  started.nascentSoul.thunder.battle={kind:'tribulation',wave:0,turn:0,hp:100,maxHp:100,enemy:280,effect:''};
  state.value=started;await nextTick();
  expect(document.querySelector('.thunder-climax')).toBeNull();
  expect(performing).not.toHaveBeenCalledWith(true);
});
it('视频小样仅在显式开启时出现，失败回退原演出且保留旧境衣装',async()=>{
 vi.useFakeTimers();vi.spyOn(HTMLMediaElement.prototype,'play').mockResolvedValue();vi.spyOn(HTMLMediaElement.prototype,'pause').mockImplementation(()=>{});vi.spyOn(HTMLMediaElement.prototype,'load').mockImplementation(()=>{});
 const state=shallowRef(goldenLateCheckpoint() as State);
 state.value.nascentSoul.thunder.battle={kind:'tribulation',wave:2,turn:0,hp:100,maxHp:100,enemy:1,effect:''};
 app=createApp({render:()=>h(ThunderClimax,{game:state.value,experimentalFilm:true})});app.mount(document.body.appendChild(document.createElement('div')));
 const won=structuredClone(state.value);won.realm=3;won.nascentSoul.thunder.battle=null;won.nascentSoul.thunder.cleared=true;
 won.nascentSoul.thunder.last={serial:(state.value.nascentSoul.thunder.last?.serial ?? 0)+1,move:'strike',damage:1,incoming:1,wave:2,outcome:'win'};
 const saved=JSON.stringify(won);state.value=won;await nextTick();
 await vi.advanceTimersByTimeAsync(1300);await nextTick();
 const video=document.querySelector('video')!;expect(video).toBeTruthy();video.dispatchEvent(new Event('error'));await nextTick();
 expect(document.querySelector('video')).toBeNull();expect(document.querySelector('[data-stage="silence"]')).toBeTruthy();expect(document.querySelector<HTMLImageElement>('.climax-hero')!.src).toContain('golden-guard');expect(JSON.stringify(state.value)).toBe(saved);
});

it('后台中断末击等待后解除操作锁，回前台与重新挂载均不重播已结算成功',async()=>{
 vi.useFakeTimers();
 const hidden=vi.spyOn(document,'hidden','get').mockReturnValue(false);
 const initial=goldenLateCheckpoint() as State;
 initial.nascentSoul.thunder.battle={kind:'tribulation',wave:2,turn:3,hp:6900,maxHp:14600,enemy:8100,effect:''};
 const state=shallowRef(initial),performing=vi.fn();
 const mount=()=>{app=createApp({render:()=>h(ThunderClimax,{game:state.value,onPerforming:performing})});app.mount(document.body.appendChild(document.createElement('div')));};
 mount();
 const won=structuredClone(initial);won.realm=3;won.nascentSoul.thunder.battle=null;won.nascentSoul.thunder.cleared=true;
 won.nascentSoul.thunder.last={serial:1,move:'strike',damage:8100,incoming:3200,wave:2,outcome:'win'};
 state.value=won;await nextTick();expect(performing).toHaveBeenLastCalledWith(true);
 const saved=JSON.stringify(won);
 hidden.mockReturnValue(true);document.dispatchEvent(new Event('visibilitychange'));await nextTick();
 expect(performing).toHaveBeenLastCalledWith(false);
 hidden.mockReturnValue(false);document.dispatchEvent(new Event('visibilitychange'));
 await vi.advanceTimersByTimeAsync(20000);await nextTick();
 expect(document.querySelector('.thunder-climax')).toBeNull();expect(JSON.stringify(state.value)).toBe(saved);
 app.unmount();performing.mockClear();mount();await nextTick();
 expect(document.querySelector('.thunder-climax')).toBeNull();expect(performing).not.toHaveBeenCalledWith(true);
});

it('云开才播破境重音，起身滚动真实收益，跳过立即停止声音且读档不重播',async()=>{
 vi.useFakeTimers();
 const initial=goldenLateCheckpoint() as State;
 initial.nascentSoul.thunder.battle={kind:'tribulation',wave:2,turn:3,hp:6900,maxHp:14600,enemy:1,effect:''};
 const state=shallowRef(initial),sound=vi.fn(),stopSound=vi.fn();
 const mount=()=>{app=createApp({render:()=>h(ThunderClimax,{game:state.value,onSound:sound,onStopSound:stopSound})});app.mount(document.body.appendChild(document.createElement('div')));};
 mount();const won=structuredClone(initial);won.realm=3;won.limit+=6000;won.nascentSoul.thunder.battle=null;won.nascentSoul.thunder.cleared=true;
 won.nascentSoul.thunder.last={serial:1,move:'discern',damage:1,incoming:3200,wave:2,outcome:'win'};
 const saved=JSON.stringify(won);state.value=won;await nextTick();
 expect(sound.mock.calls.flat()).toEqual(['discern']);
 expect(document.querySelector('.growth-summary')).toBeNull();
 await vi.advanceTimersByTimeAsync(2799);expect(sound).toHaveBeenCalledTimes(1);
 await vi.advanceTimersByTimeAsync(1);expect(sound.mock.calls.flat()).toEqual(['discern','nascent-breakthrough']);
 await vi.advanceTimersByTimeAsync(2300);await nextTick();
 expect(document.querySelector('.growth-reward')).toBeTruthy();
 expect(document.querySelector('.growth-reward')?.textContent).toContain('寿元上限');
 await vi.advanceTimersByTimeAsync(1100);await nextTick();
 expect(sound.mock.calls.flat()).toEqual(['discern','nascent-breakthrough','minor-settle']);
 document.querySelector<HTMLButtonElement>('.climax-skip')!.click();await nextTick();
 expect(stopSound).toHaveBeenCalledWith('nascent-breakthrough');
 expect(document.querySelector('.growth-summary')?.textContent).toContain('500 → 1000');
 expect(JSON.stringify(state.value)).toBe(saved);
 app.unmount();sound.mockClear();mount();await nextTick();
 expect(document.querySelector('.growth-summary')).toBeNull();expect(sound).not.toHaveBeenCalled();
 await vi.advanceTimersByTimeAsync(10000);expect(sound).not.toHaveBeenCalled();
});

it('紫电首合依据出手前的虚雷，只显识海回声；下一合真雷才触及海面', async () => {
  const { default: ThunderWorld } = await import('../src/nascent-soul/ThunderWorld.vue');
  const { balanceFixture } = await import('../tools/thunder-balance-audit');
  const { dispatch } = await import('../src/core');
  const initial = balanceFixture('blade','sword','continuity');
  initial.nascentSoul.thunder.battle!.wave = 1;
  const state = shallowRef(initial);
  app = createApp({render:() => h(ThunderWorld,{game:state.value})});
  app.mount(document.body.appendChild(document.createElement('div')));
  for (const [id, move] of ['discern','strike'].entries()) {
    state.value = dispatch(state.value, {type:'nascentSoul',id:'horizon-'+id,action:{kind:'thunderMove',move:move as 'discern' | 'strike'}});
    await nextTick();
    expect(!!document.querySelector('.sky-echo')).toBe(id === 0);
    expect(!!document.querySelector('.sea-swell')).toBe(id === 1);
    expect(!!document.querySelector('.impact')).toBe(id === 1);
  }
});

it('切换到已结束的试雷存档不会重播旧末招', async () => {
  const { default: ThunderWorld } = await import('../src/nascent-soul/ThunderWorld.vue');
  const { balanceFixture } = await import('../tools/thunder-balance-audit');
  const { startThunder } = await import('../src/nascent-soul/thunder');
  const { dispatch } = await import('../src/core');
  const active = balanceFixture('blade', 'sword', 'continuity');
  startThunder(active, 'practice');
  active.nascentSoul.thunder.battle!.enemy = 1;
  const finished = dispatch(active, { type: 'nascentSoul', id: 'saved-practice-win', action: { kind: 'thunderMove', move: 'strike' } });
  expect(finished.nascentSoul.thunder.last?.outcome).toBe('win');
  const idle = structuredClone(active);
  idle.nascentSoul.thunder.battle = null;
  const state = shallowRef(idle);
  app = createApp({ render: () => h(ThunderWorld, { game: state.value }) });
  app.mount(document.body.appendChild(document.createElement('div')));
  state.value = finished;
  await nextTick();
  expect(document.querySelector('.thunder-world.playing')).toBeNull();
});

it.each(['withdraw', 'win', 'loss'] as const)('试雷 %s 保留试雷台直到确认战果', async (outcome) => {
  vi.useFakeTimers();
  const { balanceFixture } = await import('../tools/thunder-balance-audit');
  const { startThunder } = await import('../src/nascent-soul/thunder');
  const { dispatch } = await import('../src/core');
  const initial = balanceFixture('blade', 'sword', 'continuity');
  startThunder(initial, 'practice');
  if (outcome === 'win') initial.nascentSoul.thunder.battle!.enemy = 1;
  if (outcome === 'loss') initial.nascentSoul.thunder.battle!.hp = 1;
  const state = shallowRef(initial);
  const activeField = shallowRef<SettlementField | null>(null);
  app = createApp({ render: () => h(NascentPanel, { game: state.value, busy: false }) });
  app.provide(battleSettlementKey, { current: shallowRef(null), activeField, continueBattle: () => {} });
  app.mount(document.body.appendChild(document.createElement('div')));
  expect(document.querySelector('.thunder-stage')).not.toBeNull();

  activeField.value = 'story';
  state.value = dispatch(initial, {
    type: 'nascentSoul',
    id: 'practice-settlement',
    action: outcome === 'withdraw' ? { kind: 'withdraw' } : { kind: 'thunderMove', move: 'strike' },
  });
  expect(state.value.nascentSoul.thunder.battle).toBeNull();
  if (outcome !== 'withdraw') expect(state.value.nascentSoul.thunder.last?.outcome).toBe(outcome);
  await nextTick();
  await vi.advanceTimersByTimeAsync(1400);
  expect(document.querySelector('.thunder-world.playing')).toBeNull();
  expect(document.querySelector('.thunder-stage .scene-landscape[style*="tribulation-platform"]')).not.toBeNull();
  expect(document.querySelector('.narrative-hotspot')).toBeNull();

  activeField.value = null;
  await nextTick();
  expect(document.querySelector('.nascent-stage .narrative-heading h2')?.textContent).toContain('古渡静室');
});
