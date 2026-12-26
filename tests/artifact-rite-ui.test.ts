// @vitest-environment happy-dom
import {createApp,h,nextTick,shallowRef} from 'vue';
import {expect,it} from 'vitest';
import ArtifactScene from '../src/artifact-growth/ArtifactScene.vue';
import {lizhaoFixture} from '../tools/lizhao-fixture';
import {dispatch} from '../src/core';
import type {Intent} from '../src/world';
it('行功使用器物与三处进度，不出现遮挡操作的旧战斗面板或傀儡',async()=>{
 const s=lizhaoFixture();s.outerSea.met=true;s.itemGrowth.golden.duel={kind:'seal',hp:8,enemy:3,turn:0,effect:'none',broken:false,preparation:'sense'};
 const host=document.createElement('div');document.body.append(host);const sent:unknown[]=[];
 const app=createApp({render:()=>h(ArtifactScene,{game:s,busy:false,onAct:(v:unknown)=>sent.push(v)})});app.mount(host);
 try{
  const rite = host.querySelector('[aria-label="法宝续炼现场"]');
  expect(rite).not.toBeNull();
  expect([...rite!.querySelectorAll('p')].find(p=>p.textContent?.startsWith('心力'))?.textContent).toContain('伤势 +1');
  expect(host.querySelector('[aria-label="现场操作"]')).toBeNull();
  expect(host.querySelector('.combat-enemy img')).toBeNull();
  const b=[...host.querySelectorAll('button')].find(b=>b.textContent?.startsWith('察看潮路'))!;
  expect(b.textContent).toContain('耗心力 1');
  expect(host.querySelector('.rite .tell')?.textContent).toContain('末端却被潮沫盖住');
  b.click();await nextTick();
  expect(sent).toEqual([{type:'artifactGrowth',action:{kind:'move',move:'discern'}}]);
 }finally{app.unmount();host.remove();}
});
it('续炼伤退后仍能在现场看到刚才做错了什么',async()=>{
 const game = shallowRef(lizhaoFixture());
 game.value.outerSea.met=true;
 game.value.conclave={...game.value.conclave,attuned:true,depth:2};
 game.value.itemGrowth.golden.duel={kind:'pearl',hp:2,enemy:3,turn:2,effect:'strike',broken:false,preparation:'sense'};
 const host=document.createElement('div');document.body.append(host);
 const app=createApp({render:()=>h(ArtifactScene,{game:game.value,busy:false,onAct:(intent:Intent)=>{
   game.value=dispatch(game.value,{...intent,id:'failed-pearl-cut'});
 }})});
 app.mount(host);
 try{
  [...host.querySelectorAll('button')].find(button=>button.textContent?.startsWith('截断外声'))!.click();
  await nextTick();
  expect(game.value.itemGrowth.golden.duel).toBeNull();
  expect(host.querySelector('.artifact-result[role="status"]')?.textContent).toContain('珠壁折返的雷声');
 }finally{app.unmount();host.remove();}
});
it('温养台平时是器物，器室败退后可直接点药船修士',async()=>{
 const game = shallowRef(lizhaoFixture());
 const host = document.createElement('div');
 const app = createApp({render:()=>h(ArtifactScene,{game:game.value,busy:false})});
 app.mount(host);
 try {
  expect(host.querySelector('.narrative-overview [data-hotspot="forge"], nav [data-hotspot="forge"]')).toBeTruthy();
  expect(host.querySelector('.hotspot-mark')).toBeNull();
  const setback = structuredClone(game.value);
  setback.itemGrowth.golden.last = '器室阵势将你逼退';
  game.value = setback;
  await nextTick();
  expect(host.querySelector('[data-hotspot="forge"] img')?.getAttribute('src')).toContain('lizhao-apothecary');
 }finally{app.unmount();}
});
it('器室交锋保留对手与来势，将战报折叠且不再覆盖右侧人物',()=>{
 const s=lizhaoFixture();s.outerSea.met=true;s.itemGrowth.golden.duel={kind:'proof',hp:86,enemy:186,turn:1,effect:'guard',broken:false,preparation:'sense'};
 const host=document.createElement('div');document.body.append(host);
 const app=createApp({render:()=>h(ArtifactScene,{game:s,busy:false})});app.mount(host);
 try{
  expect(host.querySelector('[aria-label="现场操作"]')).toBeNull();
  expect(host.querySelector('.combat-enemy img')?.getAttribute('alt')).toBe('罡衣试剑石偶');
  expect(host.querySelector('.combat-tell')?.textContent).toContain('罡衣仍贴着胸甲');
  expect(host.querySelector('details.artifact-exchange')?.hasAttribute('open')).toBe(false);
  expect(host.querySelector('.combat-vitals')?.textContent).toContain('186 / 240');
 }finally{app.unmount();host.remove();}
});
it('温养台补齐一次续炼所缺灵材，购入后须自行开阵', async () => {
 const base = lizhaoFixture();
 base.outerSea = { ...base.outerSea, met: true, seal: true, attuned: true, cleared: 2 };
 base.materials = { foundation: 0, golden: 1, nascent: 0 };
 const game = shallowRef(base);
 const host = document.createElement('div');
 document.body.append(host);
 const sent: Intent[] = [];
 const app = createApp({
   render: () => h(ArtifactScene, {
     game: game.value,
     busy: false,
     onAct(intent: Intent) {
       sent.push(intent);
       game.value = dispatch(game.value, { ...intent, id: 'rite-grass' });
     },
   }),
 });
 app.mount(host);
 const button = (text: string) => [...host.querySelectorAll('button')].find(b => b.textContent?.includes(text));
 try {
   expect(button('布泄流三阵')?.disabled).toBe(true);
   expect(button('补齐一次续炼所缺的凝露灵草')?.textContent).toContain('3 株');
   button('补齐一次续炼所缺的凝露灵草')!.click();
   await nextTick();
   expect(sent).toEqual([{ type: 'buyMaterials', tier: 2, count: 3 }]);
   expect(game.value.materials?.golden).toBe(4);
   expect(game.value.stones).toBe(base.stones - 600);
   expect(game.value.month).toBe(base.month);
   expect(game.value.itemGrowth.golden.duel).toBeNull();
   expect(button('布泄流三阵')?.disabled).toBe(false);
   expect(button('补齐一次续炼所缺的凝露灵草')).toBeUndefined();
 } finally {
   app.unmount();
   host.remove();
 }
});
