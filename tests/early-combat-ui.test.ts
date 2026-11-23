// @vitest-environment happy-dom
import { createApp,h,nextTick,shallowRef,type Component } from 'vue';
import { it, expect } from 'vitest';
import QiJourneyPanel from '../src/qi-journey/QiJourneyPanel.vue';
import QiNarrativeScene from '../src/qi-journey/QiNarrativeScene.vue';
import RescueCombat from '../src/opening-combat/RescueCombat.vue';
import { rescueCheckpoint,qiBattleCheckpoint,caveBattleCheckpoint } from '../tools/early-combat-checkpoint';
import {dispatch,type State,type Intent} from '../src/core';
async function mounted(component:Component,state:State,run:(host:HTMLElement,picked:Intent[])=>Promise<void>){
 const host=document.createElement('div');document.body.append(host);const game=shallowRef(state),picked:Intent[]=[];
 const app=createApp({render:()=>h(component,{game:game.value,busy:false,onAct:(i:Intent)=>{picked.push(i);game.value=dispatch(game.value,{...i,id:`ui-${picked.length}`});}})});
 app.mount(host);try{await nextTick();await run(host,picked);}finally{app.unmount();host.remove();}
}
const button=(host:HTMLElement,label:string)=>[...host.querySelectorAll('button')].find(b=>b.textContent?.includes(label))!;
it.each([{name:'炼气试炼',component:QiJourneyPanel,checkpoint:qiBattleCheckpoint,action:'guard'},{name:'药窟',component:QiNarrativeScene,checkpoint:caveBattleCheckpoint,action:'narrative:guard'}])('$name 主动按钮发出完整意图，已提交回合才播放技能',async({component,checkpoint,action})=>{
 await mounted(component,checkpoint(),async(host,picked)=>{
   expect(host.querySelector('[data-hotspot]')).toBeNull();
   expect(host.querySelector('.narrative-inspector')).toBeNull();
   if (action === 'guard') expect(host.querySelector('.combat-vitals')?.textContent).toContain('拆解枢点');
   button(host,'功法与御器').click();await nextTick();
   button(host,'青木缚形').click();await nextTick();await nextTick();
   expect(picked).toEqual([{type:'qiJourney',action,art:'springBind'}]);
   expect(host.querySelector('.combat-field')?.getAttribute('data-art')).toBe('springBind');
   expect(button(host,'灵瓶回流').disabled).toBe(true);
 });
});
it('序章无正式功法时只展示救援攻守，发出真实救援命令',async()=>{
 await mounted(RescueCombat,rescueCheckpoint(),async(host,picked)=>{
   expect(button(host,'稳住断门').querySelector('small')?.textContent).toContain('撑住');
   expect(button(host,'功法与御器')).toBeUndefined();button(host,'稳住断门').click();await nextTick();
   expect(host.querySelector('.shrine-threshold')?.getAttribute('data-current')).toBe('discern');
   expect(host.querySelector('.worker-signal')?.textContent).toContain('篓底磕上石阶');
   const last = host.querySelector('.combat-reference details') as HTMLDetailsElement;
   expect(last.open).toBe(false);
   expect(last.textContent).toContain('阵流 −');
   expect(picked).toEqual([{type:'adventure',action:'guard'}]);expect(host.textContent).toContain('39 / 40');
   button(host,'辨清阵流').click();await nextTick();
   const remaining = Number(host.querySelector('.combat-vitals span:last-child')?.textContent?.match(/阵流 (\d+)/)?.[1]);
   expect(remaining).toBeGreaterThan(0);
   const forecast = host.querySelector('.combat-reference details:last-child');
   expect(forecast?.textContent).toContain(`截断残纹：削减阵流 ${remaining} · 承伤 0`);
 });
});
