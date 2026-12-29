import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { createApp, h, nextTick, shallowRef } from 'vue';
import { expect, it } from 'vitest';
import { dispatch, migrateSave, type Intent } from "../src/core";
import { runNascentJourney } from '../src/nascent-journey/rules';
import { useStoryTravel } from '../src/wayfaring/useStoryTravel';
it('published escort arrival hands control to combat once; unpublished changes keep the itinerary',async()=>{
  const s=createGame('抵达验证','wood');s.adventure.step='done';s.adventure.road.map=true;
  s.adventure.road.stage='camp';s.expedition.accepted=true;s.stones=10;
  const game=shallowRef(s);let sent:Intent|undefined;
  let travel!:ReturnType<typeof useStoryTravel>;
  const el=document.createElement('div');
  const app=createApp({setup(){travel=useStoryTravel(()=>game.value,()=>false,i=>{sent=i;});return()=>h('div');}});
  app.mount(el);
  try {
    travel.act({type:'expedition',action:'enter'});
    expect(sent).toBeUndefined();
    travel.depart();
    expect(sent).toEqual({type:'expedition',action:'enter'});
    expect(travel.arrived.value).toBe(false);
    game.value=structuredClone(s);await nextTick();
    expect(travel.arrived.value).toBe(false);
    game.value=dispatch(s,{...sent!,id:'depart'});await nextTick();
    expect(game.value.expedition.duel?.turn).toBe(0);
    expect(game.value.month).toBe(s.month + 1);
    expect(game.value.stones).toBe(s.stones - 2);
    expect(travel.route.value).toBeNull();
    expect(travel.arrived.value).toBe(false);
    sent=undefined;
    travel.depart();
    expect(sent).toBeUndefined();
  } finally {app.unmount();}
});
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

it('元婴途中中断返回现场，读档后续行仅结算余下月份', async () => {
  const initial = migrateSave(JSON.parse(readFileSync('docs/nascent-voyage-20261120/normal-late.json', 'utf8')));
  initial.nascentJourney.location = 'ferry';
  const game = shallowRef(initial);
  const sent: Intent[] = [];
  let travel!: ReturnType<typeof useStoryTravel>;
  const app = createApp({ setup() {
    travel = useStoryTravel(() => game.value, () => false, intent => sent.push(intent));
    return () => h('div');
  } });
  app.mount(document.createElement('div'));
  try {
    travel.act({ type: 'nascentJourney', action: { kind: 'flyFurnace' } });
    expect(sent).toHaveLength(1);
    travel.depart();
    expect(sent).toHaveLength(1);
    const interrupted = runNascentJourney(initial, { kind: 'flyFurnace' }, 'nascent-wait', before => ({
      ...before, month: before.month + 1, age: before.age + 1,
      pending: { id: 'nascent-travel-interrupt', kind: 'meeting' },
    }));
    game.value = interrupted;
    await nextTick();
    expect(travel.route.value).toBeNull();
    expect(travel.arrived.value).toBe(false);
    expect(game.value.nascentJourney.travel?.remaining).toBe(2);

    game.value = migrateSave({ ...interrupted, pending: null });
    await nextTick();
    travel.act({ type: 'nascentJourney', action: { kind: 'continueTravel' } });
    expect(travel.route.value).toMatchObject({ mode: 'flight', months: 2, path: ['ferry', 'furnace'] });
    expect(travel.route.value!.startProgress).toBeCloseTo(1 / 3);
    travel.depart();
    game.value = dispatch(game.value, { ...sent[1]!, id: 'nascent-resume' });
    await nextTick();
    expect(travel.arrived.value).toBe(true);
    expect(game.value.month - initial.month).toBe(3);
    expect(game.value.nascentJourney.travel).toBeNull();
    travel.close();
    expect(sent).toHaveLength(2);
  } finally { app.unmount(); }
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
