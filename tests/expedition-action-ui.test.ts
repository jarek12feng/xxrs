// @vitest-environment happy-dom
import {createApp,h,nextTick,shallowRef} from 'vue';
import {expect,it,vi} from 'vitest';
import BattleStage from '../src/expedition/BattleStage.vue';
import {freshExpedition,type Expedition} from '../src/expedition/rules';
it('旧战报只呈现状态，新一招及终局才播放，Esc不修改战果',async()=>{
 vi.useFakeTimers();
 const quest=shallowRef<Expedition>({...freshExpedition(),attempts:1,effect:'strike' as const,duel:{hp:30,enemy:40,turn:2}});
 const host=document.createElement('div');
 const app=createApp({render:()=>h(BattleStage,{quest:quest.value,gender:'male',realm:0,foe:'蚀阵傀儡'})});app.mount(host);
 try{
  expect(host.querySelector('.battle-stage')?.classList.contains('strike')).toBe(false);
  quest.value={...quest.value,duel:{hp:28,enemy:32,turn:3}};await nextTick();
  expect(host.querySelector('.battle-stage')?.classList.contains('strike')).toBe(true);
  const saved=JSON.stringify(quest.value);window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));await nextTick();
  expect(JSON.stringify(quest.value)).toBe(saved);expect(host.querySelector('.battle-stage')?.classList.contains('strike')).toBe(false);
  await vi.advanceTimersByTimeAsync(2000);expect(host.querySelector('.battle-stage')?.classList.contains('strike')).toBe(false);
  quest.value={...quest.value,duel:null,effect:'win',cleared:1};await nextTick();
  expect(host.querySelector('.battle-stage')?.classList.contains('win')).toBe(true);
  await vi.advanceTimersByTimeAsync(1000);expect(host.querySelector('.battle-stage')?.classList.contains('win')).toBe(false);
  expect(host.textContent).toContain('关卡完成');
 }finally{app.unmount();vi.useRealTimers();}
});

it('远征真实入口在战场卸载后保留蚀阵傀儡的败退；重新打开旧战报不重播',async()=>{
 const { default: ExpeditionPanel } = await import('../src/expedition/ExpeditionPanel.vue');
 const { expeditionSession } = await import('../tools/expedition-simulation');
 const {dispatch,validState} = await import('../src/core');
 const route=expeditionSession();
 route.prepare();
 route.send({type:'expedition',action:'accept'});
 route.send({type:'expedition',action:'enter'});
 route.fight();
 route.send({type:'expedition',action:'studyArray'});
 route.send({type:'expedition',action:'enter'});
 const before=structuredClone(route.state);
 before.expedition.duel!.hp=1;
 const after=dispatch(before,{type:'expedition',action:'strike',id:'terminal-stage'});
 expect(validState(after)).toBe(true);
 expect(after.expedition.effect).toBe('loss');
 const game=shallowRef(before);
 const host=document.createElement('div');
 document.body.append(host);
 const mount=()=>createApp({render:()=>h(ExpeditionPanel,{game:game.value,busy:false})});
 let app=mount();app.mount(host);
 try{
   expect(document.querySelector('.combat-field')).not.toBeNull();
   game.value=after;await nextTick();
   const end=host.querySelector('[data-arrival="loss"]');
   expect(end?.getAttribute('data-foe')).toBe('golem');
   expect(end?.textContent).toContain('交锋失利');
   app.unmount();app=mount();app.mount(host);
   expect(host.querySelector('[data-arrival="loss"]')).toBeNull();
 }finally{app.unmount();host.remove();}
});

it.each(['win', 'loss'] as const)('青嶂关续读守阵交锋后，场内显示 %s 收势', async outcome => {
 const { default: RoadPanel } = await import('../src/RoadPanel.vue');
 const { expeditionSession } = await import('../tools/expedition-simulation');
 const { dispatch, validState } = await import('../src/core');
 const { moves } = await import('../src/expedition/content');
 const { actionReceipt } = await import('../src/action-feedback');
 const route = expeditionSession();
 route.prepare();
 route.send({ type: 'expedition', action: 'accept' });
 route.send({ type: 'expedition', action: 'enter' });
 route.fight();
 route.send({ type: 'expedition', action: 'studyArray' });
 route.send({ type: 'expedition', action: 'enter' });
 const before = structuredClone(route.state);
 if (outcome === 'win') before.expedition.duel!.enemy = 1;
 else before.expedition.duel!.hp = 1;
 const game = shallowRef(before);
 const host = document.createElement('div');
 document.body.append(host);
 vi.useFakeTimers();
 const app = createApp({ render: () => h(RoadPanel, {
  game: game.value,
  busy: false,
  onAct: intent => { game.value = dispatch(game.value, { ...intent, id: 'road-reload-finish' }); },
 }) });
 app.mount(host);
 try {
  host.querySelector('.road-panel')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await nextTick();
  const strike = [...document.querySelectorAll<HTMLButtonElement>('.expedition-panel .combat-commands button')]
   .find(button => button.textContent?.includes(moves.strike));
  expect(strike).toBeDefined();
  strike!.click();
  await nextTick();
  expect(game.value.expedition.duel).toBeNull();
  expect(game.value.expedition.effect).toBe(outcome);
  expect(validState(game.value)).toBe(true);
  expect(document.querySelector('.expedition-panel .combat-field')?.getAttribute('data-phase')).toBe('approach');
  expect(host.querySelector('[data-arrival]')).toBeNull();
  const receipt = actionReceipt(before, game.value, { type: 'expedition', action: 'strike' });
  expect(receipt?.battle).toBe(true);
  await vi.advanceTimersByTimeAsync(1000);
  expect(host.querySelector(`[data-arrival="${outcome}"]`)?.getAttribute('data-foe')).toBe('golem');
 } finally {
  app.unmount();
  host.remove();
  vi.useRealTimers();
 }
});
