import { withoutChronicle } from './legacy-world';
import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import {createApp, h, nextTick, shallowRef} from 'vue';
import {afterEach,beforeAll,expect,it,vi} from 'vitest';
import {dispatch,migrateSave,validState,type State,type Intent} from "../src/core";
import {goldenLateCheckpoint,finishGoldenCompletion} from '../tools/golden-completion-checkpoint';
import {nascentQuote} from '../src/nascent-soul/rules';
import {freshCovenant} from '../src/nascent-soul/covenant';
import {covenantMeal} from '../src/nascent-soul/occasion-conversations';
import CovenantScene from '../src/nascent-soul/CovenantScene.vue';
let checkpoints:Record<string,State>;
beforeAll(()=>{checkpoints=finishGoldenCompletion(goldenLateCheckpoint(),'self','marry').checkpoints;});
let clean=()=>{};afterEach(()=>clean());
it('ceremony requires an actual shared plan and keeps it through save restoration',()=>{
 const s=checkpoints['covenant-discussed']!;
 expect(nascentQuote(s,{kind:'ceremony',choice:'witness'}).error).not.toBe('');
 expect(dispatch(s,{id:'skip-plan',type:'nascentSoul',action:{kind:'ceremony',choice:'witness'}})).toBe(s);
 const prepared=checkpoints['covenant-prepared']!,married=checkpoints['covenant-married']!;
 expect(prepared.nascentSoul.covenant).toMatchObject({form:'friends',token:'map',promise:'return'});
 expect(checkpoints['covenant-witnessed']!.nascentSoul.last).toContain('出关先来一封平安信');
 expect(married.foundationJourney.bond).toBe('covenant');
 expect(migrateSave(JSON.parse(JSON.stringify(married)))).toEqual(married);
 expect(validState(married)).toBe(true);
 expect(dispatch(married,{id:'repeat-wedding',type:'nascentSoul',action:{kind:'ceremony',choice:'meal'}})).toBe(married);
});
it('private vows alter the ceremony and grant no cultivation or wealth',()=>{
 let s=structuredClone(checkpoints['covenant-discussed']!);
 const before={qi:s.outerSea.cultivation,stones:s.stones,month:s.month};
 for(const action of [
 {kind:'covenant',topic:'form',choice:'quiet'},
 {kind:'covenant',topic:'token',choice:'cord'},
 {kind:'covenant',topic:'promise',choice:'letters'},
 {kind:'ceremony',choice:'witness'},
 {kind:'ceremony',choice:'meal'},
 ] as const)s=dispatch(s,{id:JSON.stringify(action),type:'nascentSoul',action});
 expect(s.nascentSoul.last).toContain('素绳');expect(s.nascentSoul.last).toContain('信驿');
 expect(s.nascentSoul.covenant.witnesses).toEqual([]);
 expect({qi:s.outerSea.cultivation,stones:s.stones,month:s.month}).toEqual(before);
});
it('a missing partner cannot be invented for preparations',()=>{
 const s=structuredClone(checkpoints['covenant-discussed']!);s.foundationJourney.whereabouts='missing';
 expect(nascentQuote(s,{kind:'covenant',topic:'token',choice:'cord'}).error).not.toBe('');
});
it('v41 preserves old teachings and vows without inventing performance choices',()=>{
 for(const initial of [createGame('迁移','wood'),checkpoints['covenant-married']!]){
  const old=structuredClone(withoutChronicle(initial)) as any;old.version=41;delete old.goldenStory.practice;delete old.goldenStory.teachingPracticeResults;delete old.nascentSoul.covenant;
  const before=JSON.stringify(old);const s=migrateSave(old);
  expect(s.goldenStory.practice).toBeNull();expect(s.goldenStory.teachingPracticeResults).toEqual([]);
  expect(s.goldenStory.teachings).toEqual(initial.goldenStory.teachings);
  expect(s.nascentSoul.covenant).toEqual(freshCovenant());expect(s.nascentSoul.ceremony).toBe(initial.nascentSoul.ceremony);
  if (s.nascentSoul.ceremony === 'married') {
   expect(covenantMeal(s)?.choices.find(choice => choice.id === 'promise')?.label).toBe('问往后把信寄到哪里');
  }
  expect(JSON.stringify(old)).toBe(before);expect(validState(s)).toBe(true);
 }
});
it('courtyard objects preview locally; only successful commands settle a vow',async()=>{
 const state=shallowRef(structuredClone(checkpoints['covenant-discussed']!));
 const act=vi.fn((intent:Intent)=>{state.value=dispatch(state.value,{...intent,id:JSON.stringify(intent)});});
 const host=document.body.appendChild(document.createElement('div'));
 const app=createApp({render:()=>h(CovenantScene,{game:state.value,busy:false,onAct:act})});app.mount(host);clean=()=>{app.unmount();host.remove();};
 const old=structuredClone(state.value);
 expect(host.querySelector('.covenant-dialogue')).toBeNull();
 const attire=()=>host.querySelector('.covenant-partner')?.getAttribute('src');
 expect(attire()).toContain('shentinglan-tide');
 expect(host.querySelector('.covenant-scene .hotspot-mark')).toBeNull();
 host.querySelector('.walk-crop img')?.dispatchEvent(new Event('load'));
 (host.querySelector('[data-hotspot="lantern"]') as HTMLButtonElement).click();await nextTick();
 expect(state.value).toEqual(old);expect(host.querySelector('.covenant-partner')).not.toBeNull();
 const choose=[...host.querySelectorAll('button')].find(b=>b.textContent?.includes('只留两盏灯'))!;choose.click();await nextTick();
 expect(state.value.nascentSoul.covenant.form).toBe('quiet');expect(validState(state.value)).toBe(true);
 expect(host.querySelector('.covenant-dialogue[role=status]')?.textContent).toContain('今晚就咱们俩吧');
 const partner = () => host.querySelector<HTMLButtonElement>('[data-hotspot="companion"]')!;
 partner().click();
 await nextTick();
 expect(host.querySelector('.covenant-dialogue')).toBeNull();
 expect(host.querySelector('.npc-speech')?.textContent).toContain('我该往哪儿寄信');
 expect(host.querySelector('.npc-speech')?.textContent).not.toContain('夫君');
 state.value=checkpoints['covenant-prepared']!;
 await nextTick();
 expect(host.querySelectorAll('.covenant-keepsake img[src$="/map.webp"]')).toHaveLength(2);
 state.value=checkpoints['covenant-married']!;
 await nextTick();
 partner().click();
 await nextTick();
 expect(host.querySelector('.npc-speech')?.textContent).toContain('夫君，路上还好么');
 expect(attire()).toContain('shentinglan-tide');
 expect(host.querySelector('.npc-speech')?.textContent).not.toContain('今日真高兴');
 state.value=checkpoints['covenant-witnessed']!;
 await nextTick();
 expect(host.querySelector('.npc-speech')?.textContent).toContain('来，坐我身边');
 expect(host.textContent).not.toMatch(/礼已成|礼成/);
 expect(attire()).toContain('shentinglan-ceremony');
 expect(host.querySelector('.covenant-keepsake')).toBeNull();
 const celebrate = [...host.querySelectorAll('button')].find(b=>b.textContent?.includes('与苏婉宁坐下来吃饭'))!;
 celebrate.click();
 await nextTick();
 expect(state.value.nascentSoul.ceremony).toBe('married');
 expect(state.value.nascentSoul.last).toContain('结契礼成');
 expect(host.querySelector('.npc-speech')?.textContent).toContain('夫君，我今日真高兴');
 expect(document.querySelector<HTMLElement>('.occasion-scene')?.style.backgroundImage).toContain('meal-vow');
});
it('旧约暂缓时不让失联者在场说话，也不把先前行功当作本次交谈',async()=>{
 const s=structuredClone(checkpoints['covenant-prepared']!);
 s.foundationJourney.whereabouts='missing';
 s.nascentSoul.last='上次试雷的结算';
 const state=shallowRef(s);
 const host=document.body.appendChild(document.createElement('div'));
 const onAct=(intent:Intent)=>{state.value=dispatch(state.value,{...intent,id:'absent-defer'});};
 const app=createApp({render:()=>h(CovenantScene,{game:state.value,busy:false,onAct})});
 app.mount(host);clean=()=>{app.unmount();host.remove();};
 expect(host.querySelector('.covenant-partner')).toBeNull();
 expect(host.textContent).not.toMatch(/旧信路仍通|上次试雷|方才说过的话/);
 [...host.querySelectorAll('button')].find(b=>b.textContent?.includes('这一回先不行礼'))!.click();
 await nextTick();
 expect(state.value.nascentSoul.ceremony).toBe('deferred');
 expect(host.querySelector('.covenant-dialogue')?.textContent).toContain('等下回见了苏婉宁');
 expect(host.querySelector('[aria-label="人物对白"]')).toBeNull();
});
it('旧约可听伴侣讲下一程，也可循原来约好的旅亭续话',async()=>{
 const old=structuredClone(checkpoints['covenant-married']!);
 old.nascentSoul.ceremony='none';
 old.nascentSoul.covenant=freshCovenant();
 old.foundationJourney.contact='station';
 const state=shallowRef(migrateSave(old));
 const onAct=vi.fn((intent:Intent)=>{state.value=dispatch(state.value,{...intent,id:'renew-listen'});});
 const host=document.body.appendChild(document.createElement('div'));
 const app=createApp({render:()=>h(CovenantScene,{game:state.value,busy:false,onAct})});
 app.mount(host);clean=()=>{app.unmount();host.remove();};
 expect(host.querySelector('[data-hotspot="lantern"]')).toBeNull();
 (host.querySelector('[data-hotspot="table"]') as HTMLButtonElement).click();await nextTick();
 expect(host.textContent).toContain('将它压平');
 expect(onAct).not.toHaveBeenCalled();
 expect(host.textContent).toContain('指一指旧图上的旅亭，续下旧约');
 const other=dispatch(state.value,{type:'nascentSoul',action:{kind:'ceremony',choice:'renew'},id:'renew-old'});
 expect(other.nascentSoul.last).toContain('云栈旅亭');
 const choose=[...host.querySelectorAll('button')].find(b=>b.textContent?.includes('问起对方下一程'))!;
 expect(choose.disabled).toBe(false);choose.click();await nextTick();
 expect(state.value.nascentSoul.ceremony).toBe('renewed');
 expect(host.querySelector('[role="status"]')?.textContent).toContain('这段要等低潮再量');
 expect(state.value.nascentSoul.covenant).toEqual(freshCovenant());
 expect(state.value.month).toBe(old.month);expect(state.value.stones).toBe(old.stones);
 expect(validState(state.value)).toBe(true);
 expect(migrateSave(JSON.parse(JSON.stringify(state.value)))).toEqual(state.value);
 expect(dispatch(state.value,{type:'nascentSoul',action:{kind:'ceremony',choice:'renew'},id:'repeat-renew'})).toBe(state.value);
});
