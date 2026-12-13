import { createCultivator as createGame } from "../tools/cultivator-fixture";
// @vitest-environment happy-dom
import { readDialogue } from "./read-dialogue";
import { createApp, h, nextTick } from 'vue';
import { expect, it } from 'vitest';
import NarrativeStage from '../src/scene2d/NarrativeStage.vue';
it('lets the same portrait reopen its folded line without selecting the scene action again', async () => {
 const host = document.body.appendChild(document.createElement('div'));
 let selections = 0;
 const app = createApp({ render: () => h(NarrativeStage, {
   image: '', title: '渡头', stageKey: 'pier', active: 'keeper',
   hotspots: [{ id: 'keeper', label: '守灯人', kind: 'person', actor: '/keeper.png',
     x: 78, y: 52, foot: { x: 78, y: 85 }, speech: '灯油在船头。' }],
   onSelect: () => { selections++; },
 }) });
 app.mount(host);
 try {
   expect(host.querySelector('.conversation-actions')?.classList.contains('panel-left')).toBe(true);
   host.querySelector<HTMLButtonElement>('[aria-label="收起对白"]')!.click();
   await nextTick();
   host.querySelector<HTMLButtonElement>('button[data-hotspot="keeper"]')!.click();
   await nextTick();
   expect(host.querySelector('.npc-speech')?.textContent).toContain('灯油在船头');
   expect(selections).toBe(0);
 } finally { app.unmount(); host.remove(); }
});
it('anchors an NPC conversation to its own hotspot without moving the camera', async () => {
 const host=document.createElement('div'); document.body.append(host);
 const app=createApp({render:()=>h(NarrativeStage,{image:'',title:'交谈',stageKey:'test',hotspots:[{id:'a',label:'甲',x:25,y:55,kind:'person'},{id:'b',label:'乙',speech:'道友，别来无恙。',x:72,y:50,kind:'person'}],active:'b'},()=>h('p','系统说明：消耗灵石 12，耗时 1 月。'))});
 app.mount(host); await nextTick();
 try { expect(host.querySelector('.speech-bubble')?.textContent).toContain('道友，别来无恙。'); expect(host.querySelector('.speech-bubble')?.textContent).not.toContain('消耗灵石'); expect(host.querySelector('.scene-observation')?.textContent).toContain('消耗灵石'); expect(host.querySelector('.speech-bubble')?.getAttribute('data-speaker')).toBe('b'); }
 finally {app.unmount();host.remove();}
});

import {speechBubbleStyle, BUBBLE_WIDTH} from '../src/scene2d/speech-bubble';
import {openingScene} from '../src/scene2d/opening';
import {dispatch} from "../src/core";
import {foundationApproachPoint} from '../src/foundation-journey/scene-approach';
it('keeps edge speech inside the viewport and tail aligned after resize',()=>{
 for(const width of [390,1280,1920,2560])for(const x of [2,25,72,98]){
  const style=speechBubbleStyle({x,y:55},width,720);
  const left=parseFloat(style['--bubble-left']);
  expect(left).toBeGreaterThanOrEqual(16);
  expect(left+Math.min(BUBBLE_WIDTH,width-32)).toBeLessThanOrEqual(width-16);
  expect(parseFloat(style['--bubble-tail'])).toBeGreaterThanOrEqual(16);
 }
});
it('keeps two apothecary speakers and added foundation objects at distinct standing targets',()=>{
 let s=createGame('落脚','wood',42);
 for(const action of ['inspect','depart'] as const)s=dispatch(s,{id:action,type:'adventure',action});
 const people=openingScene(s.adventure).objects.filter(o=>o.kind==='person');
 expect(people.map(o=>o.foot)).toEqual([{x:22,y:72},{x:67,y:72}]);
 expect(foundationApproachPoint('home','sect-handover')).not.toEqual(foundationApproachPoint('home','encounter'));
 expect(foundationApproachPoint('home','home-letter')).not.toEqual(foundationApproachPoint('home','sect-handover'));
});

it('keeps the quote clear of an open action panel instead of covering its controls',()=>{
 const panel={left:638,top:220,right:1258,bottom:632};
 const style=speechBubbleStyle({x:56,y:50},1280,720,panel);
 const left=parseFloat(style['--bubble-left']), width=Math.min(BUBBLE_WIDTH,1280-32);
 const bottomFromTop=720-parseFloat(style['--bubble-bottom']);
 const clear=left+width<=panel.left-12||left>=panel.right+12||bottomFromTop<=panel.top-12;
 expect(clear).toBe(true);
 expect(parseFloat(style['--bubble-tail'])).toBeGreaterThanOrEqual(16);
 expect(parseFloat(style['--bubble-tail'])).toBeLessThanOrEqual(width-32);
});
it('lifts the quote above a centred panel when neither side has room',()=>{
 const panel={left:260,top:250,right:1020,bottom:634};
 const style=speechBubbleStyle({x:50,y:50},1280,720,panel);
 expect(720-parseFloat(style['--bubble-bottom'])).toBeLessThanOrEqual(panel.top-12);
 expect(parseFloat(style['--bubble-content-height'])).toBeGreaterThanOrEqual(100);
});
it('leaves the anchored quote alone when the panel does not intersect it',()=>{
 const panel={left:16,top:220,right:360,bottom:632};
 const plain=speechBubbleStyle({x:88,y:50},1280,720);
 const style=speechBubbleStyle({x:88,y:50},1280,720,panel);
 expect(style).toEqual(plain);
});
it('measures the rendered action panel before placing the quote', async () => {
 const host=document.createElement('div'); document.body.append(host);
 const rect=(left:number,top:number,right:number,bottom:number)=>({left,top,right,bottom,width:right-left,height:bottom-top,x:left,y:top,toJSON(){return this;}}) as DOMRect;
 const widthGetter=Object.getOwnPropertyDescriptor(HTMLElement.prototype,'clientWidth');
 const heightGetter=Object.getOwnPropertyDescriptor(HTMLElement.prototype,'clientHeight');
 const bounds=Element.prototype.getBoundingClientRect;
 Object.defineProperty(HTMLElement.prototype,'clientWidth',{configurable:true,get(this:HTMLElement){return this.classList?.contains('narrative-stage')?1280:0;}});
 Object.defineProperty(HTMLElement.prototype,'clientHeight',{configurable:true,get(this:HTMLElement){return this.classList?.contains('narrative-stage')?720:0;}});
 Element.prototype.getBoundingClientRect=function(this:Element){
  if(this.classList?.contains('narrative-stage'))return rect(0,0,1280,720);
  if(this.classList?.contains('conversation-actions'))return rect(638,220,1258,632);
  return rect(0,0,0,0);
 };
 const app=createApp({render:()=>h(NarrativeStage,{image:'',title:'交谈',stageKey:'panel',hotspots:[{id:'b',label:'乙',speech:'道友，别来无恙。',x:56,y:50,kind:'person'}],active:'b'},()=>h('p','消耗灵石 12，耗时 1 月。'))});
 try{
  app.mount(host); await nextTick(); await nextTick();
  const bubble=host.querySelector<HTMLElement>('.speech-bubble')!;
  const left=parseFloat(/--bubble-left:\s*([\d.]+)px/.exec(bubble.getAttribute('style')||'')?.[1]??'');
  expect(Number.isFinite(left)).toBe(true);
  expect(left+Math.min(BUBBLE_WIDTH,1280-32)).toBeLessThanOrEqual(638-12);
 }finally{
  app.unmount(); host.remove(); Element.prototype.getBoundingClientRect=bounds;
  if(widthGetter)Object.defineProperty(HTMLElement.prototype,'clientWidth',widthGetter);else delete (HTMLElement.prototype as {clientWidth?:unknown}).clientWidth;
  if(heightGetter)Object.defineProperty(HTMLElement.prototype,'clientHeight',heightGetter);else delete (HTMLElement.prototype as {clientHeight?:unknown}).clientHeight;
 }
});

it('places the scene mark on its authored point and hangs the caption below', async () => {
 const host=document.createElement('div');
 const selected: string[] = [];
 const app=createApp({render:()=>h(NarrativeStage,{image:'',title:'现场',stageKey:'marks',hotspots:[{id:'herbs',label:'祠边药圃',x:77,y:66}],onSelect:id=>selected.push(id)})});
 app.mount(host); await nextTick();
 try {
  const button=host.querySelector<HTMLElement>('[data-hotspot="herbs"]')!;
  expect(button.style.left).toBe('77%');
  expect(button.style.top).toBe('66%');
  expect(button.querySelector('.hotspot-mark')).not.toBeNull();
  expect(button.querySelector('.hotspot-label')?.textContent).toBe('祠边药圃');
  expect(button.textContent?.trim()).toBe('祠边药圃');
  expect(host.querySelector('.narrative-hint')).toBeNull();
  button.click();
  expect(selected).toEqual(['herbs']);
 } finally {app.unmount();host.remove();}
});

it('does not present unclassified scene prose as NPC speech', async () => {
 const host=document.createElement('div'); const app=createApp({render:()=>h(NarrativeStage,{image:'',title:'现场',stageKey:'test',hotspots:[{id:'npc',label:'药工',x:50,y:60,kind:'person'}],active:'npc'},()=>h('p','药工已离开阵门，在归路旁等候。'))});
 app.mount(host); await nextTick();
 try {expect(host.querySelector('.speech-bubble')).toBeNull();expect(host.textContent).toContain('药工已离开阵门');}finally{app.unmount();}
});

it('renders explicit full-body actors separately from narration and suppresses the goal while talking', async () => {
 const host=document.createElement('div');
 const app=createApp({render:()=>h(NarrativeStage,{image:'',title:'药庄',stageKey:'actors',goal:'先备药材',hotspots:[{id:'npc',label:'药庄事务',speaker:'阙明棠',speech:'请坐。',actor:'/art/foundation-journey/qu-heir.webp',foot:{x:47,y:88},x:47,y:55,kind:'person'}],active:'npc'},()=>h('p','消耗灵草 2，耗时 1 月。'))});
 app.mount(host); await nextTick();
 try {
  expect(host.querySelector('.hotspot-actor')?.getAttribute('alt')).toBe('阙明棠');
  expect(host.querySelector('.speech-bubble')?.textContent).toContain('阙明棠');
  expect(host.querySelector('.speech-bubble')?.textContent).not.toContain('消耗');
  expect(host.querySelector('.narrative-goal')).toBeNull();
  expect(host.querySelector('.scene-observation')?.textContent).toContain('消耗灵草 2，耗时 1 月。');
  expect(host.querySelector('.scene-observation')?.textContent).not.toContain('先备药材');
  expect(host.querySelector('.conversation-actions')).not.toBeNull();
 }finally{app.unmount();}
});

it('keeps scene goals in the notes and preserves action-specific status', async () => {
 const host=document.createElement('div');
 const app=createApp({render:()=>h(NarrativeStage,{image:'',title:'药庄',stageKey:'blocks',goal:'先备药材。再问护运。',hotspots:[{id:'npc',label:'药庄事务',speaker:'阙明棠',speech:'请坐。',x:47,y:55,kind:'person'}],active:'npc'},{
  default:()=>h('button','请教封药'),
  status:()=>h('span','护运需两份灵草'),
 })});
 app.mount(host); await nextTick();
 try {
  expect(host.querySelector('.scene-observation')?.textContent).not.toContain('先备药材');
  expect(host.querySelector('.inspector-status')?.textContent).toContain('护运需两份灵草');
  const actions=host.querySelector('.inspector-actions')!;
  expect(actions.textContent).toContain('请教封药');
  expect(actions.textContent).not.toContain('先备药材');
  expect(host.querySelector('.speech-bubble > strong')?.textContent).toBe('阙明棠');
  expect(await readDialogue(host)).toBe('请坐。');
  expect(host.querySelector('.speech-bubble')?.textContent).not.toContain('先备药材');
  host.querySelector<HTMLButtonElement>('.narrative-heading button')!.click();
  await nextTick();
  expect(host.querySelector('.narrative-notes')?.textContent).toContain('先备药材。再问护运。');
 } finally {app.unmount();host.remove();}
});

 it('keeps left-hand dialogue below the measured HUD and chapter navigation',()=>{
  for(const height of [656,720,1080]) {
   const safeTop=220;
   const style=speechBubbleStyle({x:17,y:35},1280,height,{left:800,top:270,right:1260,bottom:height-50},safeTop);
   const bottom=height-parseFloat(style['--bubble-bottom']);
   const content=parseFloat(style['--bubble-content-height']);
   expect(bottom-content-66).toBeGreaterThanOrEqual(safeTop+16);
   expect(parseFloat(style['--bubble-left'])+460).toBeLessThan(800);
  }
 });


it('moves a framed scroll to the side when the header leaves too little space above the face', () => {
  const panel = {left:180, top:500, right:1100, bottom:644};
  const layout = speechBubbleStyle({x:22,y:44}, 1280, 720, panel, 210, 152);
  expect(layout['--bubble-side']).toBe('left');
  expect(parseFloat(layout['--bubble-left'])).toBeGreaterThan(1280 * .22 + 100);
  const top = parseFloat(layout['--bubble-top']!);
  expect(top).toBeGreaterThanOrEqual(226);
  expect(top + 108 + parseFloat(layout['--bubble-content-height'])).toBeLessThanOrEqual(484);
});

it("药床与工单前给掌案人和许芦留出站位", () => {
  for (const object of ["revisit", "estate-life"]) {
    const foot = foundationApproachPoint("estate", object);
    expect(foot.x).toBeGreaterThanOrEqual(60);
    expect(foot.x).toBeLessThan(68);
  }
});
