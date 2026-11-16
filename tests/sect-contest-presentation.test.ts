// @vitest-environment happy-dom
import {createApp,h,shallowRef,nextTick} from 'vue';
import {expect,it,vi} from 'vitest';
import {dispatch} from '../src/core';
import {contestCheckpoint} from '../tools/sect-contest-checkpoint';
import type {Move} from '../src/expedition/content';
import World from '../src/sect-contest/ContestWorld.vue';
it('keeps the defeated named opponent for the settled final strike, then shows the next challenger',async()=>{
 let s=contestCheckpoint(true),serial=0;
 s=dispatch(s,{id:`present-${++serial}`,type:'sectContest',action:{kind:'enter'}});
 s=dispatch(s,{id:`present-${++serial}`,type:'sectContest',action:{kind:'fight'}});
 for(const move of ['guard','strike','discern'] as const)s=dispatch(s,{id:`present-${++serial}`,type:'sectContest',action:{kind:'move',move}});
 const game=shallowRef(s),lastMove=shallowRef<Move>('guard'),host=document.createElement('div');
 const app=createApp({render:()=>h(World,{game:game.value,lastMove:lastMove.value})});
 vi.useFakeTimers();app.mount(host);
 try {
  game.value=dispatch(s,{id:`present-${++serial}`,type:'sectContest',action:{kind:'move',move:'guard'}});await nextTick();
  expect(game.value.sectContest.results).toEqual(['win']);
  const settled=JSON.stringify(game.value);
  expect(host.querySelector('.combat-enemy img')?.getAttribute('alt')).toBe('许砚舟');
  await vi.advanceTimersByTimeAsync(450);
  expect(host.querySelector('.combat-enemy .combat-loss')?.textContent).toContain('140');
  await vi.advanceTimersByTimeAsync(600);
  expect(host.querySelector('.combat-field')).toBeNull();
  expect(host.querySelector('.contest-opponent')?.getAttribute('alt')).toBe('温序');
  expect(JSON.stringify(game.value)).toBe(settled);
 }finally{app.unmount();vi.useRealTimers();}
});
