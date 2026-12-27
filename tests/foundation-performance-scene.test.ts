import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from 'vue';
import { afterEach, expect, it, vi } from 'vitest';
import { dispatch, type Intent } from "../src/core";
import { actionReceipt } from '../src/action-feedback';
import { journeyCheckpoint } from '../tools/foundation-journey-checkpoint';
import FoundationPanel from '../src/foundation-journey/FoundationPanel.vue';
import { foundationSiteCheckpoint } from '../tools/foundation-sites-checkpoint';
import { rescueCampWitness } from '../src/foundation-journey/rescue-camp';
import FoundationWorld from '../src/foundation-journey/FoundationWorld.vue';
import { foundationCompanionPresent, foundationSceneSnapshot, foundationSceneTransition } from '../src/foundation-journey/scene-performance';
afterEach(()=>vi.useRealTimers());
it.each([
 ['longevity', '我想多活些年', '百年之后'],
 ['strength', '上回一道旧阵', '各凭本事'],
 ['private', '我的事往后再说', '咱们井底见'],
] as const)('Su answers %s on the shore and stays outside the well',async(purpose, choice, reply)=>{
 const s=journeyCheckpoint('male',false);s.foundationJourney.heroine.purpose='none';
 const arrived=dispatch(s,{id:'arrive',type:'foundationJourney',action:{kind:'travel',destination:'ferry'}});
 expect(arrived).not.toBe(s);expect(arrived.foundationJourney.ferry).toBe(1);
 expect(foundationCompanionPresent(arrived,'journey')).toBe(true);
 const state=shallowRef(arrived);
 const host=document.body.appendChild(document.createElement('div'));
 const app=createApp({render:()=>h(FoundationPanel,{game:state.value,busy:false,onAct:(intent:Intent)=>{
  state.value=dispatch(state.value,{...intent,id:'speak'});
 }})});
 app.mount(host);
 try {
  host.querySelector<HTMLButtonElement>('[data-hotspot="encounter"]')!.click();
  await nextTick();
  expect(host.querySelector('.speech-content')?.textContent).toContain('我想结丹。你呢');
  [...host.querySelectorAll('button')].find(button=>button.textContent?.includes(choice))!.click();
  await nextTick();
  const spoken=state.value;
  expect(spoken.foundationJourney.heroine.purpose).toBe(purpose);
  expect(spoken.month).toBe(arrived.month);
  expect(foundationCompanionPresent(spoken,'journey')).toBe(true);
  expect(actionReceipt(arrived,spoken,{type:'foundationJourney',action:{kind:'journeyPurpose',purpose}})?.sceneLocal).toBe(true);
  expect(host.querySelector('.speech-content')?.textContent).toContain(reply);
  const inside=dispatch(spoken,{id:'descend',type:'foundationJourney',action:{kind:'battle',battle:'well'}});
  expect(inside.foundationJourney.duel?.id).toBe('well');
  expect(foundationCompanionPresent(inside,'journey')).toBe(false);
 } finally { app.unmount();host.remove(); }
});
it('the well steps offer actions before any conversation and measured water changes the live opening',async()=>{
 const arrived=dispatch(journeyCheckpoint('male',false),{id:'well-shore',type:'foundationJourney',action:{kind:'travel',destination:'ferry'}});
 const state=shallowRef(arrived);
 const host=document.body.appendChild(document.createElement('div'));
 const app=createApp({render:()=>h(FoundationPanel,{game:state.value,busy:false,onAct:(intent:Intent)=>{
  state.value=dispatch(state.value,{...intent,id:'well-measure'});
 }})});
 app.mount(host);
 try {
  host.querySelector<HTMLButtonElement>('[data-hotspot="well-entry"]')!.click();
  await nextTick();
  expect(host.querySelector('.well-entry-choices')?.textContent).toContain('旧绳槽磨得发白');
  expect(host.querySelectorAll('[data-well-approach]')).toHaveLength(3);
  expect(host.querySelector('.painting [data-hotspot="well-entry"]')).toBeTruthy();
  const choices = host.querySelectorAll('[data-well-approach]');
  for (const choice of choices) {
    expect(choice.querySelector('span')?.textContent).toBeTruthy();
    expect(choice.querySelector('small')?.textContent).toBeTruthy();
  }
  expect(state.value).toBe(arrived);
  const measure=host.querySelector<HTMLButtonElement>('[data-well-approach="measure"]')!;
  expect(measure.disabled).toBe(false);
  measure.click();
  await nextTick();
  expect(state.value.foundationJourney.heroine.purpose).toBe('none');
  expect(state.value.foundationJourney.duel?.wellApproach).toBe('measure');
  expect(host.querySelector('.combat-bar')?.textContent).toContain('第三道刻缝');
 } finally { app.unmount();host.remove(); }
});
function initial(){const s=createGame('行者','wood',42);s.realm=1;s.social.gender='male';return s;}
it('presence follows location and whereabouts, never a missing or inside-well companion',()=>{
 const s=initial();expect(foundationCompanionPresent(s,'journey')).toBe(true);
 s.foundationJourney.whereabouts='missing';expect(foundationCompanionPresent(s,'journey')).toBe(false);
 s.foundationJourney.whereabouts='home';s.foundationJourney.location='ferry';s.foundationJourney.heroine.meeting='strength';
 expect(foundationCompanionPresent(s,'journey')).toBe(true);s.foundationJourney.ferry=2;expect(foundationCompanionPresent(s,'journey')).toBe(false);
 s.foundationJourney.location='frontier';s.foundationJourney.target='companion';s.foundationJourney.rescue=4;s.foundationJourney.whereabouts='rescued';expect(foundationCompanionPresent(s,'journey')).toBe(true);
 expect(foundationCompanionPresent(s,'board')).toBe(false);
});
it('only persisted milestone edges in the same location produce performance',()=>{
 const s=initial(),a=foundationSceneSnapshot(s);s.foundationJourney.heroine.meeting='strength';const b=foundationSceneSnapshot(s);
 expect(foundationSceneTransition(a,b)).toBe('meeting');expect(foundationSceneTransition(b,b)).toBeUndefined();
 expect(foundationSceneTransition(a,{...b,location:'ferry'})).toBeUndefined();
 expect(foundationSceneTransition(a,{...b,duel:true})).toBeUndefined();
 expect(foundationSceneTransition({...a,rescued:false},{...b,rescued:true})).toBe('rescue');
});
function mount(s=initial()){
 const state=shallowRef(s),host=document.createElement('div');document.body.append(host);
 const app=createApp({render:()=>h(FoundationWorld,{game:state.value,mode:'journey'})});app.mount(host);
 return {state,host,close(){app.unmount();host.remove();}};
}
it('saved changes animate once and leave state intact when the caption clears',async()=>{
 vi.useFakeTimers();const s=initial();s.foundationJourney.heroine.meeting='strength';const view=mount(s);
 try {expect(view.host.querySelector('[role=status]')).toBeNull();
 const next=structuredClone(s);next.foundationJourney.heroine.map='public';const before=structuredClone(next);view.state.value=next;await nextTick();
 expect(view.host.textContent).toContain('撤下旧刻样');expect(view.host.querySelector('.performance-prop img')).not.toBeNull();
 vi.advanceTimersByTime(850);await nextTick();expect(view.host.textContent).toContain('重订路图');
 vi.advanceTimersByTime(850);await nextTick();expect(view.host.textContent).toContain('收好副图');
 expect(view.host.querySelector('.performance-caption button')).toBeNull();vi.advanceTimersByTime(2550);await nextTick();expect(view.host.querySelector('[role=status]')).toBeNull();
 vi.runAllTimers();await nextTick();expect(view.state.value).toEqual(before);expect(vi.getTimerCount()).toBe(0);
 }finally{view.close();}
});
it('unmount and location change cancel playback timers',async()=>{
 vi.useFakeTimers();const view=mount();const next=structuredClone(view.state.value);next.foundationJourney.heroine.meeting='strength';view.state.value=next;await nextTick();expect(vi.getTimerCount()).toBe(1);
 const moved=structuredClone(next);moved.foundationJourney.location='ferry';view.state.value=moved;await nextTick();expect(vi.getTimerCount()).toBe(0);
 moved.foundationJourney.inheritance='blade';view.state.value=structuredClone(moved);await nextTick();expect(vi.getTimerCount()).toBe(1);view.close();expect(vi.getTimerCount()).toBe(0);
});
it('reduced motion displays saved final scene without a timer',async()=>{
 vi.useFakeTimers();const previous=window.matchMedia;window.matchMedia=vi.fn().mockReturnValue({matches:true,addEventListener:vi.fn(),removeEventListener:vi.fn()});
 const view=mount();try{const next=structuredClone(view.state.value);next.foundationJourney.heroine.map='public';view.state.value=next;await nextTick();expect(view.host.querySelector('[role=status]')).toBeNull();expect(vi.getTimerCount()).toBe(0);expect(view.host.querySelector('.foundation-companion')?.getAttribute('src')).toContain('-travel');}finally{view.close();window.matchMedia=previous;}
});
it('all supported milestones map to their own effects without replaying unrelated changes',()=>{
 const a=foundationSceneSnapshot(initial());
 expect(foundationSceneTransition(a,{...a,map:'public'})).toBe('map');
 expect(foundationSceneTransition(a,{...a,inheritance:'spring'})).toBe('inherit');
 expect(foundationSceneTransition(a,{...a,refined:true})).toBe('refine');
 expect(foundationSceneTransition(a,{...a,supplied:true})).toBe('supply');
 expect(foundationSceneTransition(a,{...a})).toBeUndefined();
});
it('leaving the page cancels the timeline and returning does not replay it',async()=>{
 vi.useFakeTimers();const view=mount();const visibility=Object.getOwnPropertyDescriptor(document,'hidden');
 try {const next=structuredClone(view.state.value);next.foundationJourney.heroine.meeting='strength';view.state.value=next;await nextTick();
 Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));await nextTick();expect(vi.getTimerCount()).toBe(0);expect(view.host.querySelector('[role=status]')).toBeNull();
 Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));await nextTick();expect(view.host.querySelector('[role=status]')).toBeNull();
 }finally{view.close();if(visibility)Object.defineProperty(document,'hidden',visibility);else delete (document as unknown as {hidden?:boolean}).hidden;}
});
it.each([
 ['estate','estateFlow','.estate-channel','老根下的细渠露出'],
 ['ferry','wellOpen','.well-opening','石偶垂下手臂'],
 ['frontier','circulation','.settled-circulation','三股乱流归于一息'],
] as const)('saved %s victory leaves persistent scenery after playback and reloading',async(location,kind,selector,label)=>{
 vi.useFakeTimers();const s=initial();s.foundationJourney.location=location;
 const view=mount(s);
 const completed=structuredClone(s);
 if(location==='estate')completed.foundationJourney.sides[location].step=2;
 if(location==='ferry')completed.foundationJourney.ferry=2;
 if(location==='frontier')completed.foundationJourney.won.push('culmination');
 try {
 expect(view.host.querySelector(selector)).toBeNull();
 expect(foundationSceneTransition(foundationSceneSnapshot(s),foundationSceneSnapshot(completed))).toBe(kind);
 view.state.value=completed;await nextTick();expect(view.host.textContent).toContain(label);expect(view.host.querySelector(selector)).not.toBeNull();
 expect(view.host.querySelector('.performance-caption button')).toBeNull();vi.advanceTimersByTime(2550);await nextTick();expect(vi.getTimerCount()).toBe(0);expect(view.host.querySelector(selector)).not.toBeNull();
 const moved=structuredClone(completed);moved.foundationJourney.location='home';view.state.value=moved;await nextTick();expect(view.host.querySelector(selector)).toBeNull();
 view.state.value=completed;await nextTick();expect(view.host.querySelector(selector)).not.toBeNull();expect(view.host.querySelector('[role=status]')).toBeNull();
 }finally{view.close();}
 const loaded=mount(completed);try{expect(loaded.host.querySelector(selector)).not.toBeNull();expect(loaded.host.querySelector('[role=status]')).toBeNull();expect(vi.getTimerCount()).toBe(0);}finally{loaded.close();}
});
it('雪线胜后可直接走近西门石案，留引与月份在查看和重进后保持', async () => {
 const before = foundationSiteCheckpoint('snow', false);
 const completed = foundationSiteCheckpoint('snow', true);
 const state = shallowRef(before);
 const host = document.createElement('div');
 document.body.append(host);
 const app = createApp({render: () => h(FoundationPanel, {game:state.value, busy:false})});
 app.mount(host);
 try {
   expect(host.querySelector('.snow-guide')).toBeNull();
   state.value = completed;
   await nextTick();
   expect(host.querySelector('.performance-caption')?.textContent).toContain('绳槽接起西门留引');
   expect(host.querySelector('.performance-caption button')).toBeNull();
   const month = completed.month;
   const stone = host.querySelector<HTMLButtonElement>('[data-hotspot="encounter"]')!;
   expect(stone.textContent).toContain('西门石案');
   stone.click();
   await nextTick();
   expect(host.querySelector('.performance-caption')).toBeNull();
   expect(host.querySelector('.snow-records')?.textContent).toContain('从西门带回的绳头');
   expect(host.querySelector('.snow-guide')).not.toBeNull();
   expect(state.value.month).toBe(month);
 } finally { app.unmount(); host.remove(); }
 const loaded = mount(completed);
 try {
   expect(loaded.host.querySelector('.snow-guide')).not.toBeNull();
   expect(loaded.host.querySelector('.performance-caption')).toBeNull();
 } finally { loaded.close(); }
});
it('unwon battle exit cannot open a site; completed well does not follow the player back to the ferry',async()=>{
 const s=initial();s.foundationJourney.location='ferry';s.foundationJourney.ferry=1;
 const before=foundationSceneSnapshot(s);
 expect(foundationSceneTransition({...before,duel:true},before)).toBeUndefined();
 s.foundationJourney.ferry=3;const view=mount(s);try{expect(view.host.querySelector('.well-opening')).toBeNull();}finally{view.close();}
});

it('药心经处理后才演出诊脉，已有其他主材也可触发，读档不重演', async () => {
  vi.useFakeTimers();
  const s = initial();
  s.foundationJourney.location = 'estate';
  s.foundationJourney.growth.refined = true;
  const view = mount(s);
  try {
    const next = structuredClone(s);
    next.foundationJourney.growth.routes.estate.processed = true;
    view.state.value = next;
    await nextTick();
    expect(view.host.textContent).toContain('引药入脉');
    vi.advanceTimersByTime(850);
    await nextTick();
    expect(view.host.querySelector('.estate-pulse-contact')).not.toBeNull();
    const loaded = mount(next);
    try { expect(loaded.host.querySelector('.estate-pulse-contact')).toBeNull(); }
    finally { loaded.close(); }
  } finally { view.close(); }
});

it("旧女性角色接回尹照川，在普通小队结局不放置道侣", async () => {
 const s=initial(), q=s.foundationJourney;
 s.social.gender="female";
 q.location="frontier";q.rescue=4;q.target="companion";q.whereabouts="rescued";
 const v=mount(s);
 try {
  expect(v.host.querySelector('.foundation-companion')?.getAttribute('alt')).toBe('尹照川在现场');
  expect(v.host.querySelector('.foundation-companion')?.getAttribute('src')).toContain('yinzhaochuan');
  const party=structuredClone(s);
  party.foundationJourney.target="party";party.foundationJourney.whereabouts="home";
  v.state.value=party;await nextTick();
  expect(v.host.querySelector('.foundation-companion')).toBeNull();
 } finally {v.close();}
});

it('the frontier camp only presents the traveler brought out of the inner formation', () => {
  const state = initial();
  const journey = state.foundationJourney;
  journey.location = 'frontier';
  journey.target = 'companion';
  journey.whereabouts = 'shelter';
  journey.rescue = 3;
  expect(rescueCampWitness(state)).toBeUndefined();
  journey.rescue = 4;
  expect(rescueCampWitness(state)).toBeUndefined();
  journey.whereabouts = 'rescued';
  expect(rescueCampWitness(state)?.name).toBe('苏婉宁');
  state.social.gender = 'female';
  expect(rescueCampWitness(state)?.name).toBe('尹照川');
  journey.target = 'party';
  journey.whereabouts = 'home';
  expect(rescueCampWitness(state)?.name).toBe('闻岑');
  expect(foundationCompanionPresent(state, 'journey')).toBe(false);
  journey.target = 'none';
  expect(rescueCampWitness(state)).toBeUndefined();
  journey.target = 'party';
  journey.location = 'home';
  expect(rescueCampWitness(state)).toBeUndefined();
});
