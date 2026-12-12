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

it('首合专顾郁青时，药篓的后果与新一合一起显示，数值留在战报', async () => {
 const { default: ExpeditionPanel } = await import('../src/expedition/ExpeditionPanel.vue');
 const { expeditionSession } = await import('../tools/expedition-simulation');
 const { dispatch, migrateSave } = await import('../src/core');
 const route = expeditionSession(42, 'sword');
 route.send({ type: 'expedition', action: 'accept' });
 route.send({ type: 'expedition', action: 'enter' });
 const game = shallowRef(route.state);
 const host = document.createElement('div');
 const app = createApp({ render: () => h(ExpeditionPanel, {
  game: game.value, busy: false,
  onAct: intent => { game.value = dispatch(game.value, { ...intent, id: 'cargo-round-one' }); },
 }) });
 app.mount(host);
 try {
  const field = document.querySelector<HTMLElement>('.expedition-panel.active-battle')!;
  expect(field.querySelector('.combat-tell')?.textContent).toContain('靴底却贴着车辙');
  field.querySelector<HTMLButtonElement>('[data-combat-command="discern"]')!.click();
  await nextTick();
  expect(game.value.expedition.cargo).toBe('scattered');
  expect(field.querySelector('.combat-tell')?.textContent).toContain('账页');
  expect(field.querySelector('[data-combat-command="guard"]')?.textContent).toContain('护页反推');
  expect(field.querySelector('.cargo-exchange')?.textContent).toContain('顺着车辙抢到车尾');
  expect(field.querySelector('.cargo-exchange')?.closest('details')).toBeNull();
  const report = field.querySelector<HTMLDetailsElement>('.combat-reference details');
  expect(report?.open).toBe(false);
  expect(report?.textContent).toContain('敌方气势');
  expect(report?.textContent).not.toContain('半篓药');
  game.value = migrateSave(JSON.parse(JSON.stringify(game.value)));
  await nextTick();
  expect(field.querySelector('.cargo-exchange')?.textContent).toContain('半篓药');
 } finally { app.unmount(); }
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
 const wrong=dispatch(before,{type:'expedition',action:'strike',id:'array-wrong-shadow'});
 expect(wrong.expedition.duel?.turn).toBe(1);
 expect(wrong.expedition.last).toContain('草根未动的那具石影');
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
   game.value=wrong;await nextTick();
   expect(document.querySelector('.expedition-panel .cargo-exchange')?.textContent).toContain('草根未动的那具石影');
   expect(document.querySelector('.expedition-panel .combat-reference details')?.textContent).not.toContain('草根未动');
   game.value=before;await nextTick();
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
 route.send({ type: 'road', action: 'pass' });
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
  if (outcome === 'win') {
   const panel = host.querySelector('.expedition-panel')!;
   expect(panel.firstElementChild?.textContent).toContain('这次，不必替你拦着了');
   const routeButton = [...panel.querySelectorAll('button')]
    .find(button => button.textContent?.trim() === '查看山口归路');
   expect(routeButton?.disabled).toBe(false);
   const won = game.value;
   routeButton!.click();
   await nextTick();
   expect(host.querySelector('.pass-solutions')).not.toBeNull();
   expect(game.value).toBe(won);
  }
 } finally {
  app.unmount();
  host.remove();
  vi.useRealTimers();
 }
});

it('筑基重返时在青嶂关看到分工，开阵由玩家确认', async () => {
 const { default: RoadPanel } = await import('../src/RoadPanel.vue');
 const { expeditionSession } = await import('../tools/expedition-simulation');
 const { dispatch } = await import('../src/core');
 const route = expeditionSession();
 route.send({ type: 'expedition', action: 'accept' });
 route.send({ type: 'expedition', action: 'enter' });
 route.fight();
 route.send({ type: 'supplies' });
 route.send({ type: 'expedition', action: 'healArray' });
 route.send({ type: 'road', action: 'pass' });
 expect(route.state.realm).toBe(0);
 expect(route.state.expedition.cleared).toBe(2);
 const game = shallowRef(route.state);
 const host = document.body.appendChild(document.createElement('div'));
 const act = vi.fn((intent: import('../src/core').Intent) => {
  game.value = dispatch(game.value, { ...intent, id: `opening-array-${act.mock.calls.length}` });
 });
 const app = createApp({ render: () => h(RoadPanel, { game: game.value, busy: false, onAct: act }) });
 const button = (label: string) => [...host.querySelectorAll('button')]
  .find(node => node.textContent?.trim().startsWith(label));
 const frame = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);
 app.mount(host);
 try {
  expect(host.querySelector('.narrative-goal')?.textContent).toContain('青嶂已封住旧阵');
  expect(button('查看开阵准备')).toBeUndefined();
  route.send({ type: 'road', action: 'camp' });
  route.prepare();
  game.value = route.state;
  await nextTick();
  host.querySelector<HTMLButtonElement>('[data-hotspot="prepare"]')!.click();
  await nextTick();
  expect(button('备齐补给，开始交锋')?.disabled).toBe(false);
  expect(button('请青嶂开阵 · 开始交锋')).toBeUndefined();
  route.send({ type: 'road', action: 'pass' });
  expect(route.state.realm).toBe(1);
  expect(route.state.adventure.road.stage).toBe('pass');
  const before = { ...route.state, social: { ...route.state.social, gender: 'male' as const } };
  game.value = before;
  await nextTick();
  expect(host.querySelector('.narrative-goal')?.textContent).toContain('青嶂去守退路，等你叫他开阵。阵核由你来对付。');
  expect(host.querySelector('.narrative-inspector')).toBeNull();
  host.querySelector('.walk-crop img')!.dispatchEvent(new Event('load'));
  await nextTick();
  button('此地见闻')!.click();
  await nextTick();
  button('查看开阵准备')!.click();
  await nextTick();
  expect(act).not.toHaveBeenCalled();
  expect(game.value).toBe(before);
  expect(host.querySelector('.walking-actor')?.getAttribute('data-moving')).toBe('true');
  expect(host.querySelector('.array-opening')?.textContent).toContain('郁青');
  expect(host.querySelector('.expedition-panel')?.textContent ?? '').toMatch(/筹备一月.*灵石\s*40/);
  const qingzhang = host.querySelector<HTMLButtonElement>('[data-hotspot="person"]')!;
  frame.mockRestore();
  qingzhang.click();
  await vi.waitFor(() => expect(host.querySelector('.npc-speech')?.textContent).toContain('阵核交给你'));
  expect(button('走到裂石旁，看石阶上的痕迹')).toBeUndefined();
  button('到阵口查看开阵准备')!.click();
  await nextTick();
  expect(button('请青嶂开阵 · 开始交锋')?.disabled).toBe(false);
  button('请青嶂开阵 · 开始交锋')!.click();
  await nextTick();
  expect(act).toHaveBeenCalledExactlyOnceWith({ type: 'expedition', action: 'enter' });
  expect(game.value.expedition.duel?.turn).toBe(0);
  expect(game.value.month).toBe(before.month + 1);
  expect(game.value.stones).toBe(before.stones - 40);
  const withdraw = [...document.querySelectorAll<HTMLButtonElement>('.expedition-panel button')]
   .find(node => node.textContent?.trim().startsWith('撤回整备'));
  expect(withdraw).toBeDefined();
  withdraw!.click();
  await nextTick();
  expect(game.value.expedition.duel).toBeNull();
  expect(host.querySelector('[data-arrival="withdraw"]')).not.toBeNull();
  expect(host.textContent).toContain('阵核尚未打破');
  expect(host.textContent).not.toContain('等你叫他开阵');
  expect(button('查看开阵准备')).toBeUndefined();
  const reloaded = document.createElement('div');
  const reopened = createApp(RoadPanel, { game: game.value, busy: false, onAct: act });
  reopened.mount(reloaded);
  try {
   reloaded.querySelector<HTMLButtonElement>('[data-hotspot="objects"]')!.click();
   await nextTick();
   const retry = [...reloaded.querySelectorAll('button')].find(node => node.textContent?.startsWith('请青嶂再开阵'));
   expect(retry?.disabled).toBe(false);
   expect(act).toHaveBeenCalledTimes(2);
   retry!.click();
   expect(act).toHaveBeenLastCalledWith({ type: 'expedition', action: 'enter' });
  } finally { reopened.unmount(); }
 } finally {
  app.unmount();
  host.remove();
  frame.mockRestore();
 }
});

it('长春首合出招前见耗草，命中后见实回，不重复扣草',async()=>{
 const {default:Panel}=await import('../src/expedition/ExpeditionPanel.vue');
 const {expeditionSession}=await import('../tools/expedition-simulation');
 const route=expeditionSession();
 route.send({type:'equip',technique:'spring'});
 route.send({type:'expedition',action:'accept'});
 route.send({type:'expedition',action:'enter'});
 const start=structuredClone(route.state);
 start.herbs=2;
 expect(start.journey.main).toBe('spring');
 const game=shallowRef(start);
 const {dispatch}=await import('../src/core');
 const app=createApp({render:()=>h(Panel,{game:game.value,busy:false,onAct:i=>{game.value=dispatch(game.value,{...i,id:'spring-guard'});}})});
 app.mount(document.createElement('div'));
 try{
   const guard=document.querySelector<HTMLButtonElement>('[data-combat-command="guard"]')!;
   expect(guard.textContent).toContain('耗草 1');
   guard.click();await nextTick();
   expect(game.value.herbs).toBe(1);
   expect(document.querySelector('.escort-recovery')?.textContent).toMatch(/回气 \+\d+/);
 }finally{app.unmount();}
});
