// @vitest-environment happy-dom
import { afterEach, expect, it } from 'vitest';
import { createApp, h, shallowRef, nextTick, type App } from 'vue';
import FoundationPanel from '../src/foundation-journey/FoundationPanel.vue';
import { foundationSiteCheckpoint } from '../tools/foundation-sites-checkpoint';
import { journeyPlayer } from '../tools/foundation-journey-checkpoint';
let app:App;
afterEach(()=>{app?.unmount();document.body.innerHTML='';});
it('两条实际亲习的已结算结果在战场外露，连续辨影与引绳到期不同，重载不重新结算',async()=>{
 const base=foundationSiteCheckpoint('snow',true);
 for(const outcome of ['public','protect'] as const){
  const p=journeyPlayer(base);
  p.act({kind:'sideResolve',side:'snow',outcome});p.act({kind:'revisit',side:'snow'});
  p.cultivate(200);p.act({kind:'routePrepare',route:'snow',method:'service'});
  p.act({kind:'routeChoose',route:'snow',choice:'careful'});p.act({kind:'battle',battle:'deer'});
  const game=shallowRef(p.state);
  const mount=()=>{app=createApp({render:()=>h(FoundationPanel,{game:game.value,busy:false})});app.mount(document.body.appendChild(document.createElement('div')));};
  const result=()=>document.querySelector('[aria-label="亲习实战结果"]');
  mount();expect(result()).toBeNull();
  p.act({kind:'move',move:'discern'});game.value=p.state;await nextTick();
  expect(result()?.closest('details')).toBeNull();
  expect(result()?.textContent).toContain(outcome==='public'?'伤敌 350，承伤 70':'伤敌 320，承伤 60');
  expect(result()?.textContent).toContain(outcome==='public'?'辨痕识破落点':'引绳拉住退势');
  p.act({kind:'move',move:'discern'});game.value=p.state;await nextTick();
  expect(result()?.textContent).toContain(outcome==='public'?'连续辨认没有再得到辨痕助益':'前两合承伤 −30');
  const saved=structuredClone(p.state),text=result()?.textContent;
  app.unmount();document.body.innerHTML='';game.value=saved;mount();await nextTick();
  expect(result()?.textContent).toBe(text);expect(game.value).toEqual(saved);
  p.act({kind:'move',move:'strike'});game.value=p.state;await nextTick();
  expect(result()?.textContent).toContain(outcome==='public'?'这一合未换入辨影':'引绳护持已结束');
  p.act({kind:'move',move:'guard'});p.act({kind:'move',move:'discern'});game.value=p.state;await nextTick();
  expect(result()?.textContent).toContain(outcome==='public'?'伤敌 290，承伤 150':'伤敌 260，承伤 170');
  p.act({kind:'move',move:'strike'});game.value=p.state;await nextTick();
  expect(p.state.foundationJourney.won).toContain('deer');expect(result()).toBeNull();
  app.unmount();document.body.innerHTML='';
 }
});

import { foundationExchange } from '../src/foundation-journey/combat';
import type { Move } from '../src/combat';

it.each([
 ['deer','repair'],['rescue','public'],['rescue','protect'],['rescue','repair'],
] as const)('%s的%s亲习通过实际结算显示生效与失效，战中读档保持原合结果',async(battle,outcome)=>{
 const p=journeyPlayer(foundationSiteCheckpoint('snow',true));
 p.cultivate(200);p.act({kind:'routePrepare',route:'snow',method:'service'});p.act({kind:'routeChoose',route:'snow',choice:'careful'});
 p.act({kind:'sideResolve',side:'snow',outcome});p.act({kind:'revisit',side:'snow'});
 if(battle==='rescue'){
  p.cultivate(280);p.fight('deer');
  while(p.state.herbs<6)p.send({type:'supplies'});
  p.act({kind:'routeProcess',route:'snow',method:'self'});p.act({kind:'travel',destination:'home'});
  p.act({kind:'mapPlan',plan:'public'});p.act({kind:'contact',contact:'letters'});p.act({kind:'depart'});
  p.cultivate(400);p.act({kind:'reunion'});p.act({kind:'expeditionPlan'});p.cultivate(420);
  p.act({kind:'travel',destination:'frontier'});p.act({kind:'report'});p.act({kind:'signal'});p.fight('frontier');p.act({kind:'mentor'});
 }
 p.act({kind:'battle',battle});expect(p.state.foundationJourney.duel?.id).toBe(battle);
 const game=shallowRef(p.state);
 const mount=()=>{app=createApp({render:()=>h(FoundationPanel,{game:game.value,busy:false})});app.mount(document.body.appendChild(document.createElement('div')));};
 const result=()=>document.querySelector('[aria-label="亲习实战结果"]');
 mount();expect(result()).toBeNull();
 if (battle === 'rescue') {
  expect(document.querySelector('.combat-enemy img')).toBeNull();
  expect(document.querySelector('.combat-enemy')?.textContent).toContain('崩裂的核心禁制');
 }
 const move=async(action:Move,active:boolean,detail:string)=>{
  const before=p.state.foundationJourney.duel!,exchange=foundationExchange(p.state,action);
  if (!exchange) throw new Error("亲习交锋应返回招式结算");
  p.act({kind:'move',move:action});game.value=p.state;await nextTick();
  const after=p.state.foundationJourney.duel!;expect(after).toBeTruthy();
  expect(after.enemy).toBe(before.enemy-exchange.damage);
  const fieldContact = document.querySelector('.combat-bar .pursuit-result');
  const detailReport = document.querySelector('.field-battle-details');
  expect((fieldContact ? detailReport : result())?.textContent).toContain(`伤敌 ${exchange.damage}，承伤 ${exchange.incoming}`);
  expect(result()?.classList.contains('active')).toBe(active);expect(result()?.textContent).toContain(detail);
  expect(result()?.closest('details')).toBeNull();
 };
 const reload=async()=>{
  const saved=JSON.parse(JSON.stringify(p.state)),text=result()?.textContent;
  app.unmount();document.body.innerHTML='';game.value=saved;mount();await nextTick();
  expect(result()?.textContent).toBe(text);expect(game.value).toEqual(saved);
 };
 if(outcome==='repair'){
  await move('guard',false,'没有接出守势后的反击');
  await move('strike',true,battle==='deer'?'试架留引时练过的借力':'稳守破障');
  await reload();await move('strike',false,'没有接出守势后的反击');
 }else if(outcome==='public'){
  await move('discern',true,'辨痕应援');await reload();
  await move('discern',true,'辨痕应援');
  await move('discern',false,'前两合应援已过');
 }else{
  await move('guard',true,'备用引绳稳住外缘');await reload();
  await move('guard',false,'首合护持已过');
 }
 await reload();
 p.act({kind:'withdraw'});game.value=p.state;await nextTick();expect(result()).toBeNull();
});

it('未亲习旧门也能在战中续档读到上一招实际耗草与伤害', async () => {
 const p = journeyPlayer(foundationSiteCheckpoint('snow', true));
 p.cultivate(280);
 p.act({kind:'routePrepare',route:'snow',method:'service'});
 p.act({kind:'routeChoose',route:'snow',choice:'careful'});
 p.act({kind:'battle',battle:'deer'});
 p.act({kind:'move',move:'guard',art:'springBind'});
 const saved = structuredClone(p.state);
 app = createApp({render:() => h(FoundationPanel, {game:saved,busy:false})});
 app.mount(document.body.appendChild(document.createElement('div')));
 await nextTick();
 expect(saved.foundationJourney.duel?.turn).toBe(1);
 expect(document.querySelector('.combat-bar .practice-result')?.textContent)
   .toContain(saved.foundationJourney.last.split('。')[0]);
 expect(document.querySelector('.combat-enemy img')?.getAttribute('src')).toContain('deer-field.webp');
});
