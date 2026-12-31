
// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from 'vue';
import { expect, it } from 'vitest';
import { dispatch, type Intent } from "../src/core";
import { useStoryTravel } from '../src/wayfaring/useStoryTravel';
it('the arena is already on site and bypasses both travel overlays',async()=>{
  const {journeyCheckpoint}=await import('../tools/foundation-journey-checkpoint');
  const initial=journeyCheckpoint();initial.injury=0;initial.social.arena.scouted=[0];initial.stones=30;
  const game=shallowRef(initial);const sent:Intent[]=[];
  let travel!:ReturnType<typeof useStoryTravel>;
  const app=createApp({setup(){travel=useStoryTravel(()=>game.value,()=>false,i=>{sent.push(i);},true);return()=>h('div');}});
  app.mount(document.createElement('div'));
  try {
    travel.act({type:'arenaStart'});
    expect(sent).toEqual([{type:'arenaStart'}]);
    game.value=dispatch(game.value,{type:'arenaStart',id:'start'});await nextTick();
    expect(travel.route.value).toBeNull();
    expect(game.value.social.arena.duel).not.toBeNull();
    travel.act({type:'arenaWithdraw'});
    game.value=dispatch(game.value,{type:'arenaWithdraw',id:'end'});await nextTick();
    expect(travel.route.value).toBeNull();
    expect(travel.arrived.value).toBe(false);
    expect(sent).toEqual([{type:'arenaStart'}, {type:'arenaWithdraw'}]);
  } finally {app.unmount();}
});
it('a saved sea retreat is owned once by the global map and cannot dispatch a second departure',async()=>{
  const {outerSeaCheckpoint}=await import('../tools/outer-sea-checkpoint');
  const initial=outerSeaCheckpoint();initial.outerSea.location='ruins';
  initial.outerSea.duel={depth:1,hp:90,enemy:90,turn:0,effect:'none'};
  const game=shallowRef(initial), sent:Intent[]=[];
  let global!:ReturnType<typeof useStoryTravel>,chapter!:ReturnType<typeof useStoryTravel>;
  const app=createApp({setup(){
    global=useStoryTravel(()=>game.value,()=>false,i=>{sent.push(i);},true);
    chapter=useStoryTravel(()=>game.value,()=>false,i=>{sent.push(i);});
    return()=>h('div');
  }});
  app.mount(document.createElement('div'));
  try {
    const settled=dispatch(initial,{type:'outerSea',action:{kind:'withdraw'},id:'sea-return'});
    expect(global.route.value).toBeNull();
    game.value=settled;await nextTick();
    expect(global.route.value?.path).toEqual(['ruins','ferry']);expect(global.arrived.value).toBe(true);
    expect(chapter.route.value).toBeNull();
    global.depart();expect(sent).toHaveLength(0);
    global.close();await nextTick();expect(game.value).toBe(settled);
    expect(global.route.value).toBeNull();expect(sent).toHaveLength(0);
  }finally{app.unmount();}
});

it('atlas explicitly opens ordinary inland quotes and never settles or presents arrival before publication',async()=>{
  const {journeyCheckpoint}=await import('../tools/foundation-journey-checkpoint');
  const game=shallowRef(journeyCheckpoint()),sent:Intent[]=[];
  let travel!:ReturnType<typeof useStoryTravel>;
  const app=createApp({setup(){travel=useStoryTravel(()=>game.value,()=>false,i=>sent.push(i),true);return()=>h('div');}});
  app.mount(document.createElement('div'));
  try {
    const intent:Intent={type:'foundationJourney',action:{kind:'travel',destination:'ferry',mode:'land'}};
    expect(travel.open(intent)).toBe(true);
    expect(travel.route.value?.domain).toBe('inland');expect(sent).toHaveLength(0);
    travel.depart();expect(sent).toHaveLength(1);expect(travel.arrived.value).toBe(false);
    game.value=structuredClone(game.value);await nextTick();expect(travel.arrived.value).toBe(false);
    game.value=dispatch(game.value,{...sent[0]!,id:'atlas-published'});await nextTick();
    expect(travel.arrived.value).toBe(true);
    const saved=game.value;travel.close();expect(game.value).toBe(saved);expect(sent).toHaveLength(1);
  }finally{app.unmount();}
});

it('同一条海路从地图仅预览，从码头直发，存储失败可重试且不重复扣款', async () => {
  const {outerSeaCheckpoint} = await import('../tools/outer-sea-checkpoint');
  const game = shallowRef(outerSeaCheckpoint());
  game.value.stones = 1200;
  const busy = shallowRef(false), sent: Intent[] = [];
  const travel = useStoryTravel(() => game.value, () => busy.value, i => sent.push(i));
  const intent: Intent = {type:'outerSea', action:{kind:'sail'}};
  expect(travel.open(intent)).toBe(true);
  expect(sent).toEqual([]);
  travel.close();
  travel.act(intent);
  travel.act(intent);
  travel.depart();
  expect(sent).toEqual([intent]);
  busy.value = true;
  await nextTick();
  busy.value = false;
  await nextTick();
  expect(travel.arrived.value).toBe(false);
  travel.depart();
  expect(sent).toEqual([intent, intent]);
  game.value = dispatch(game.value, {...intent, id:'sea-retry'});
  await nextTick();
  expect(travel.arrived.value).toBe(true);
  expect(game.value.stones).toBe(0);
  travel.depart();
  expect(sent).toHaveLength(2);
});
