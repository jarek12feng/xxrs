// @vitest-environment happy-dom
import {createApp,h,nextTick} from 'vue';
import {expect,it} from 'vitest';
import ArtifactScene from '../src/artifact-growth/ArtifactScene.vue';
import {lizhaoFixture} from '../tools/lizhao-fixture';
it('行功使用器物与三处进度，不出现遮挡操作的旧战斗面板或傀儡',async()=>{
 const s=lizhaoFixture();s.outerSea.met=true;s.itemGrowth.golden.duel={kind:'seal',hp:8,enemy:3,turn:0,effect:'none',broken:false,preparation:'sense'};
 const host=document.createElement('div');document.body.append(host);const sent:unknown[]=[];
 const app=createApp({render:()=>h(ArtifactScene,{game:s,busy:false,onAct:(v:unknown)=>sent.push(v)})});app.mount(host);
 try{
  expect(host.querySelector('[aria-label="法宝续炼现场"]')).not.toBeNull();
  expect(host.querySelector('[aria-label="现场操作"]')).toBeNull();
  expect(host.querySelector('.combat-enemy img')).toBeNull();
  const b=[...host.querySelectorAll('button')].find(b=>b.textContent==='察看潮路')!;b.click();await nextTick();
  expect(sent).toEqual([{type:'artifactGrowth',action:{kind:'move',move:'discern'}}]);
 }finally{app.unmount();host.remove();}
});
it('器室交锋保留对手与来势，将战报折叠且不再覆盖右侧人物',()=>{
 const s=lizhaoFixture();s.outerSea.met=true;s.itemGrowth.golden.duel={kind:'proof',hp:86,enemy:186,turn:1,effect:'guard',broken:false,preparation:'sense'};
 const host=document.createElement('div');document.body.append(host);
 const app=createApp({render:()=>h(ArtifactScene,{game:s,busy:false})});app.mount(host);
 try{
  expect(host.querySelector('[aria-label="现场操作"]')).toBeNull();
  expect(host.querySelector('.combat-enemy img')?.getAttribute('alt')).toBe('罡衣试剑石偶');
  expect(host.querySelector('.combat-tell')?.textContent).toContain('罡衣换息');
  expect(host.querySelector('details.artifact-exchange')?.hasAttribute('open')).toBe(false);
  expect(host.querySelector('.combat-vitals')?.textContent).toContain('186 / 240');
 }finally{app.unmount();host.remove();}
});
