import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import {createApp,h,nextTick,shallowRef} from 'vue';
import {afterEach,expect,it} from 'vitest';
import {dispatch,migrateSave,type State,type Intent} from "../src/core";
import { teachingSolution } from '../src/golden-story/teaching';
import { clickPractice } from './helpers/practice-scene';
import StoryScene from '../src/golden-story/GoldenStoryScene.vue';
import CovenantScene from '../src/nascent-soul/CovenantScene.vue';
import {finishGoldenCompletion,goldenLateCheckpoint} from '../tools/golden-completion-checkpoint';
import {earlyConclaveCheckpoint} from '../tools/conclave-checkpoint';
import {readDialogue} from './read-dialogue';
let clean=()=>{};afterEach(()=>clean());
async function click(label:string){
 const button=[...document.querySelectorAll('button')].find(b=>b.textContent?.includes(label));
 expect(button,label).toBeTruthy();expect(button!.disabled,label).toBe(false);button!.click();await nextTick();await nextTick();
}
function mount(s:State,scene:'conclave'|'sea'|'covenant',onClose?:()=>void){
 const game=shallowRef(s);let serial=0;
 const onAct=(intent:Intent)=>{game.value=dispatch(game.value,{...intent,id:`narrative-ui-${++serial}`});};
 const app=createApp({render:()=>scene==='covenant'?h(CovenantScene,{game:game.value,busy:false,onAct}):h(StoryScene,{game:game.value,place:scene,busy:false,onAct,onClose})});
 const host=document.body.appendChild(document.createElement('div'));app.mount(host);clean=()=>{app.unmount();host.remove();};return game;
}
it('晚年会谷热点和实际问法同为当值传讲人，亲习照常完成',async()=>{
 const s=goldenLateCheckpoint();
 expect(s.month).toBeGreaterThanOrEqual(2400);
 s.conclave.location='court';s.conclave.introduced=true;
 s.goldenStory.teachings=[];s.goldenStory.teachingSources=[];s.goldenStory.teachingPracticeResults=[];

 const game=mount(s,'conclave');
 const speaker=document.querySelector<HTMLButtonElement>('.scene-actor[data-hotspot="teaching"]')!;
 expect(speaker?.getAttribute('aria-label')).toBe('当值传讲人');
 expect(speaker.querySelector('img')?.getAttribute('src')).toContain('duty-envoy');
 for (const id of ['teaching','record','rubbings','letters']) {
  expect(document.querySelectorAll(`[data-hotspot="${id}"]`)).toHaveLength(1);
  expect(document.querySelector(`[data-hotspot="${id}"] .hotspot-mark`)).toBeNull();
 }
 speaker.click();await nextTick();
 expect(await readDialogue()).toContain('沈前辈那册讲录归我管');
 expect(game.value).toBe(s);
 await click('演示旧法滞涩');
 expect(game.value.goldenStory.practice?.feedback).toContain('当值传讲人展开沈观微留下的论法实录');
 expect(document.querySelector('[aria-label="现场操作"]')).toBeNull();
 expect(document.querySelector('[aria-label="人物对白"]')).not.toBeNull();
 for (const move of teachingSolution('method')) await clickPractice('method', move);expect(game.value.goldenStory.teachings).toContain('method');
});
it('古渡未完的试具只在原处续试，不挪到沈观微的问法席',async()=>{
 const s=earlyConclaveCheckpoint();
 expect(s.month).toBeLessThan(2400);
 const publicPractice=dispatch(s,{type:'goldenStory',action:{kind:'ask',topic:'method',source:'public'},id:'public-practice'});
 const saved=migrateSave(JSON.parse(JSON.stringify(publicPractice)));
 expect(saved.goldenStory.practice?.source).toBe('public');
 // Controlled placement to check the other venue with an unfinished practice.
 saved.conclave.location='court';saved.conclave.introduced=true;
 const game=mount(saved,'conclave');
 await click('沈观微');
 expect(await readDialogue()).toContain('这边避风些');
 expect(document.querySelector('.material-apparatus')).toBeNull();
 expect(document.querySelector('[aria-label="现场操作"]')?.textContent).toContain('原来的试法还留在古渡公开论法处');
 expect(game.value.goldenStory.practice).toEqual(saved.goldenStory.practice);
});
it('点潮堤两位同道的人像可查看各自的测读、分工与交接，只在确认时离开',async()=>{
 const s=createGame('潮堤','wood');s.realm=2;s.outerSea.met=true;s.outerSea.location='ferry';
 let departures=0;
 const game=mount(s,'sea',()=>{departures++;});
 for (const [id,art,work] of [['gu','gu-cangyao','测读堤后回流'],['ye','ye-wenling','刻下今日满潮线']]) {
  const actor=document.querySelector<HTMLImageElement>(`.scene-actor[data-hotspot="${id}"] > img`);
  expect(actor?.getAttribute('src')).toContain(art);
  actor!.click();await nextTick();
  const panel=document.querySelector('[aria-label="现场操作"]')!;
  expect(panel.textContent).toContain(work);
  expect(panel.textContent).not.toContain('我来护堤');
  expect(game.value).toBe(s);
 }
 await click('图台');
 expect(document.querySelector('[aria-label="现场操作"]')?.textContent).toContain('我来护堤');
 expect(document.querySelector('.named-person')).toBeNull();
 const done=structuredClone(s); done.goldenStory.tideComplete=true; game.value=done;await nextTick();
 await click('顾沧遥');
 expect(document.querySelector('[aria-label="现场操作"]')?.textContent).toContain('回古渡商议潮图');
 expect(game.value).toBe(done);
 expect(departures).toBe(0);
 const leave=[...document.querySelectorAll<HTMLButtonElement>('[aria-label="现场操作"] button')]
  .find(button=>button.textContent?.trim()==='回古渡商议潮图');
 expect(leave?.disabled).toBe(false);leave!.click();
 expect(departures).toBe(1);
});
it('已商定的结契暂缓后可以从庭院续议，信物和礼式保留',async()=>{
 let s=finishGoldenCompletion(goldenLateCheckpoint(),'self','marry').checkpoints['covenant-prepared']!;
 const plan=structuredClone(s.nascentSoul.covenant);
 s=dispatch(s,{type:'nascentSoul',action:{kind:'ceremony',choice:'defer'},id:'review-defer'});
 expect(s.nascentSoul.ceremony).toBe('deferred');
 const game=mount(s,'covenant');await click('再点院中灯，续议结契');
 expect(game.value.nascentSoul.ceremony).toBe('discussed');expect(game.value.nascentSoul.covenant).toEqual(plan);
 await click('点灯行礼');expect(game.value.nascentSoul.ceremony).toBe('witnessed');
},30000);

it('曾选择独行而后来定情，庭院重新提供相谈和商议入口',async()=>{
 const s=finishGoldenCompletion(goldenLateCheckpoint(),'self','marry').checkpoints['covenant-prepared']!;
 // Isolated relationship-transition fixture; it does not claim a normal new-save playthrough.
 s.nascentSoul.ceremony='solitary';s.nascentSoul.covenant.meeting='none';
 const game=mount(s,'covenant');await click('先问你，这些年过得如何');
 await click('把心意说清，一同商议结契');expect(game.value.nascentSoul.ceremony).toBe('discussed');
},30000);
