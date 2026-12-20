// @vitest-environment happy-dom
import { createApp,h,nextTick,shallowRef,type Component } from 'vue';
import { it, expect } from 'vitest';
import QiJourneyPanel from '../src/qi-journey/QiJourneyPanel.vue';
import QiNarrativeScene from '../src/qi-journey/QiNarrativeScene.vue';
import RescueCombat from '../src/opening-combat/RescueCombat.vue';
import { useRescueBattleField } from '../src/opening-combat/battle-presentation';
import { rescueCheckpoint,qiBattleCheckpoint,caveBattleCheckpoint } from '../tools/early-combat-checkpoint';
import {dispatch,type State,type Intent} from '../src/core';
import { gameAudioScene } from '../src/audio-scene';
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
it('药窟误接主流时，现场反馈回到脚边的枯叶，数值另可回看',async()=>{
 await mounted(QiNarrativeScene,caveBattleCheckpoint(),async(host,picked)=>{
   expect(host.querySelector('.combat-tell')?.textContent).toContain('药气沿旧阵正面涌来');
   host.querySelector<HTMLButtonElement>('[data-combat-command="discern"]')!.click();
   await nextTick();
   expect(picked).toEqual([{type:'qiJourney',action:'narrative:discern'}]);
   expect(host.querySelector('.narrative-exchange')?.textContent).toContain('枯叶一齐被推到你脚边');
   const report=host.querySelector<HTMLDetailsElement>('.combat-reference details');
   expect(report?.open).toBe(false);
   expect(report?.textContent).toContain('自身气势');
   expect(report?.textContent).not.toContain('枯叶');
 });
});
it('序章无正式功法时只展示救援攻守，发出真实救援命令',async()=>{
 await mounted(RescueCombat,rescueCheckpoint(),async(host,picked)=>{
   const threshold = host.querySelector('.shrine-threshold');
   expect(threshold?.closest('.combat-field')).not.toBeNull();
   expect(threshold?.closest('.combat-enemy')).toBeNull();
   expect(host.querySelector('[role="img"][aria-label*="守祠妖修"]')).not.toBeNull();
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
   const forecast = [...host.querySelectorAll('.combat-reference details')]
     .find(item => item.querySelector('summary')?.textContent === '本合推演');
   expect(forecast?.textContent).toContain(`截断残纹：削减阵流 ${remaining} · 承伤 0`);
 });
});

it('山祠招式失手后展开眼前的来势反馈，气势结算仍可回看', async () => {
 await mounted(RescueCombat, rescueCheckpoint(), async (host) => {
   button(host, '截断残纹').click();
   await nextTick();
   expect(host.querySelector('.worker-signal')?.textContent).toContain('跟着石门一起下坠的阵光撞上你的肩');
   const details = host.querySelector<HTMLDetailsElement>('.combat-reference details');
   expect(details?.open).toBe(false);
   expect(details?.textContent).toContain('阵流 −');
   expect(details?.textContent).not.toContain('阵光撞上你的肩');
 });
});

it('山祠红绳固定在石阶锚点，另一端随药工手移动', async () => {
 await mounted(RescueCombat, rescueCheckpoint(), async (host) => {
   const anchor = host.querySelector('.cord-anchor');
   const path = () => host.querySelector('.guide-cord')?.getAttribute('d') ?? '';
   const start = path();
   expect(anchor).not.toBeNull();
   expect(start).toMatch(new RegExp(`^M${anchor?.getAttribute('cx')} ${anchor?.getAttribute('cy')} `));
   button(host, '稳住断门').click();
   await nextTick();
   host.querySelector<HTMLButtonElement>('.combat-skip button')?.click();
   await nextTick();
   expect(path()).toMatch(new RegExp(`^M${anchor?.getAttribute('cx')} ${anchor?.getAttribute('cy')} `));
   expect(path()).not.toBe(start);
 });
});

it('山祠三种来势各自在门洞内有对应的光影', async () => {
 await mounted(RescueCombat, rescueCheckpoint(), async (host) => {
   const ward = host.querySelector('.doorway-ward');
   expect(ward).not.toBeNull();
   expect(ward?.querySelector('.ward-falling')).not.toBeNull();
   expect(ward?.querySelector('.ward-crossing')).not.toBeNull();
   expect(ward?.querySelector('.ward-exposed')).not.toBeNull();
   expect(ward?.querySelector('path')).toBeNull();
 });
});

it.each([
 { actions: ['稳住断门', '辨清阵流', '截断残纹'], outcome: 'escaped', step: 'home', exhausted: false, nextMusic: 'basket-home' },
 { actions: ['截断残纹'], outcome: 'blocked', step: 'shrine', exhausted: true, nextMusic: 'bell-trail' },
 { actions: ['撤回药庐'], outcome: 'withdrawn', step: 'apothecary', exhausted: false, nextMusic: 'herb-lamplight' },
])('序章终局 $outcome 依据实际救援结果呈现阵门与药工，离场后接续 $nextMusic', async ({actions, outcome, step, exhausted, nextMusic}) => {
 const host = document.createElement('div');
 const game = shallowRef(rescueCheckpoint());
 if (exhausted) game.value.adventure.rescue!.hp = 1;
 let intentNumber = 0;
 const app = createApp({setup() {
   const { aftermath, submit } = useRescueBattleField(() => game.value, () => {});
   return () => h(RescueCombat, {
     game: game.value, busy: false, terminal: aftermath.value?.snapshot,
     onAct(intent: Intent) {
       submit(intent);
       game.value = dispatch(game.value, {...intent, id: `shrine-result-${++intentNumber}`});
     },
   });
 }});
 document.body.append(host);
 app.mount(host);
 try {
   for (const label of actions) {
     expect(gameAudioScene(game.value, '', '', 'opening').music).toBe(exhausted ? 'iron-pass' : 'crossing-blades');
     button(host, label).click();
     await nextTick();
   }
   await nextTick();
   host.querySelector<HTMLButtonElement>('.combat-skip button')?.click();
   await nextTick();
   expect(game.value.adventure.step).toBe(step);
   expect(gameAudioScene(game.value, '', '', 'opening').music).toBe(nextMusic);
   expect(game.value.month).toBe(0);
   expect(host.querySelector('.shrine-threshold')?.getAttribute('data-rescue')).toBe(outcome);
   expect(host.querySelector('.ward-active') !== null).toBe(outcome !== 'escaped');
   expect(host.querySelector('.trapped-worker')?.getAttribute('aria-label')).toContain(outcome === 'escaped' ? '已越过门槛' : '仍在门内');
 } finally {
   app.unmount();
   host.remove();
 }
});
