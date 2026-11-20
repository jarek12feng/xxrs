// @vitest-environment happy-dom
import {createApp,h,nextTick,shallowRef} from 'vue';
import {expect,it,vi} from 'vitest';
import World from '../src/golden-core/CondensationWorld.vue';
import {condensationCheckpoint} from '../tools/golden-core-checkpoint';
import {seaPlayer} from '../tools/outer-sea-checkpoint';
import type {Move} from '../src/expedition/content';
it('plays the settled final blow, then clears presentation without changing resources or time', async()=>{
 const p=seaPlayer(condensationCheckpoint());p.work(200);p.herbs(10);
 for(const action of [{kind:'prepare'},{kind:'route',route:'share'},{kind:'fight'}] as const)p.send({type:'goldenCore',action});
 const game=shallowRef(p.state),move=shallowRef<Move>('guard');
 const host=document.createElement('div');const app=createApp({render:()=>h(World,{game:game.value,lastMove:move.value})});
 vi.useFakeTimers();app.mount(host);
 try {
  for(const m of ['guard','discern','strike','guard'] as const){
   move.value=m;p.send({type:'goldenCore',action:{kind:'move',move:m}});game.value=p.state;await nextTick();
   if(p.state.goldenCore.duel){await vi.advanceTimersByTimeAsync(1000);}
  }
  expect(game.value.goldenCore.expedition).toBe('won');
  expect(host.querySelector('.combat-field')).not.toBeNull();
  const saved=JSON.stringify(game.value);
  await vi.advanceTimersByTimeAsync(450);
  expect(host.querySelector('.combat-field')?.getAttribute('data-phase')).toBe('impact');
  expect(host.querySelector('.combat-enemy .combat-loss')?.textContent).toContain('70');
  await vi.advanceTimersByTimeAsync(600);
  expect(host.querySelector('.combat-field')).toBeNull();
  expect(host.querySelector('.preparation-hero')).not.toBeNull();
  expect(JSON.stringify(game.value)).toBe(saved);
 } finally {app.unmount();vi.useRealTimers();}
});
it('shows only the remaining vigor on a losing blow and clears the garden', async () => {
  const p = seaPlayer(condensationCheckpoint());
  p.work(200); p.herbs(10);
  for (const action of [{kind:'prepare'}, {kind:'route',route:'alone'}, {kind:'fight'}] as const)
    p.send({type:'goldenCore', action});
  const start = structuredClone(p.state);
  start.goldenCore.duel!.hp = 50;
  const game = shallowRef(start), loser = seaPlayer(start);
  const host = document.createElement('div');
  const app = createApp({render:() => h(World,{game:game.value,lastMove:'strike'})});
  vi.useFakeTimers();
  app.mount(host);
  try {
    loser.send({type:'goldenCore', action:{kind:'move', move:'strike'}});
    game.value = loser.state;
    await nextTick();
    expect(game.value.goldenCore.expedition).toBe('idle');
    await vi.advanceTimersByTimeAsync(450);
    expect(host.querySelector('.combat-player .combat-loss')?.textContent).toContain('50');
    await vi.advanceTimersByTimeAsync(600);
    expect(host.querySelector('.combat-field')).toBeNull();
  } finally { app.unmount(); vi.useRealTimers(); }
});
