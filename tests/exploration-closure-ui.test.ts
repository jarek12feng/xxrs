// @vitest-environment happy-dom
import { afterEach, expect, it } from 'vitest';
import { createApp, h, nextTick, type App } from 'vue';
import { dispatch, migrateSave, validState } from '../src/core';
import { mistCheckpoint } from "../tools/mist-checkpoint";

function explorationReviewCheckpoint(place: 'valley' | 'peak' | 'sea') {
  let s = mistCheckpoint();
  let id = 0;
  function send(input: import('../src/core').Intent) {
    const next = dispatch(s, { ...input, id: 'explore-' + ++id });
    if (s === next || !validState(next)) throw Error(JSON.stringify(input));
    s = next;
  }
  send({ type: 'explore', place: 'valley' });
  send({ type: 'explore', place: 'valley', approach: 'rescue' });
  if (place === 'valley') return s;
  send({ type: 'explore', place: 'valley' });
  for (const site of ['peak', 'sea'] as const) {
    send({ type: 'explore', place: site });
    for (let i = 0; s.journey.maps[site] === 1 && i < 10; i++) {
      while (s.injury) send({ type: 'advance', activity: 'rest', months: 1 });
      send({ type: 'challenge', place: site, mode: s.journey.encounters[site]?.kind === 'guardian' ? 'parley' : 'fight' });
    }
    if (site === place) break;
    send({ type: 'explore', place: site });
  }
  return s;
}

import { explorationClosure } from '../src/exploration/closure';
import { familySearchView } from '../src/exploration/family-search-view';
import { familyQuestGoal } from '../src/expedition/progression';
import { luchiView } from '../src/characters';
import { lifeReview } from '../src/life-review';
import WorldPanel from '../src/WorldPanel.vue';
let app:App|undefined;
afterEach(()=>{app?.unmount();document.body.innerHTML='';});
it('失约后独自寻亲，陆迟在家门口接信，不在雾海与玩家并肩', () => {
  const before = explorationReviewCheckpoint('sea');
  before.story.luchi = 'distant';
  before.story.choice = 'self';
  before.journey.encounters.sea!.aid = 'none';
  expect(luchiView(before).known).toContain('亲笔信');
  expect(luchiView(before).quote).not.toContain('“');
  expect(familyQuestGoal(before)).toContain('送回陆家');
  const after = dispatch(before, {type:'explore', place:'sea', id:'分道后再见'});
  expect(explorationClosure(after, 'sea')?.body).toContain('陆家门前');
  expect(luchiView(after).quote).toContain('没能一道走完');
  expect(after.story.luchi).toBe('distant');
});
it('三个真实收尾完成后持久显示回应和去向，重看不再留下继续追寻按钮或重复奖励',async()=>{
 for(const place of ['valley','peak','sea'] as const){
  const before=explorationReviewCheckpoint(place);
  expect(explorationClosure(before,place)).toBeUndefined();
  const after=dispatch(before,{type:'explore',place,id:`close-${place}`});
  expect(validState(after)).toBe(true);expect(after.journey.maps[place]).toBe(3);
  const closure=explorationClosure(after,place)!;
  expect(closure.body).not.toBe('');expect(closure.quote).not.toBe('');
  const saved=structuredClone(after);
  app=createApp({render:()=>h(WorldPanel,{game:saved,busy:false,running:false,atlasMode:'explore',selectedPlace:place,embedded:true})});
  app.mount(document.body.appendChild(document.createElement('div')));await nextTick();
  const card=[...document.querySelectorAll('.map-card')].find(node=>node.getAttribute('style')!=='display: none;')!;
  expect(card.textContent).toContain(closure.quote);expect(card.textContent).toContain(closure.title);
  expect([...card.querySelectorAll('button')].some(b=>b.textContent?.includes('继续追寻'))).toBe(false);
  expect(saved).toEqual(after);
  expect(dispatch(saved,{type:'explore',place,id:`repeat-${place}`})).toBe(saved);
  app.unmount();app=undefined;document.body.innerHTML='';
 }
});
it('谷中救人与追笔记的持久结果不同，不虚构已错过的人物见闻',()=>{
 const s=explorationReviewCheckpoint('valley');
 const saved=dispatch(s,{type:'explore',place:'valley',id:'valley-rescue'});
 expect(explorationClosure(saved,'valley')?.body).toContain('采药人已经脱险');
 const trace=structuredClone(saved);trace.journey.approach='trace';
 expect(explorationClosure(trace,'valley')?.body).toContain('没有听到');
 expect(explorationClosure(trace,'valley')?.quote).not.toContain('答应替你');
});
it('全屏成长地图将旧迹切换放在自身可见header里，点击后能往返两张地图',async()=>{
 const s=explorationReviewCheckpoint('valley');
 app=createApp({render:()=>h(WorldPanel,{game:s,busy:false,running:false,embedded:true})});
 app.mount(document.body.appendChild(document.createElement('div')));await nextTick();
 const map=document.querySelector('.travel-map')!;
 const tabs=map.querySelector('header nav[aria-label="地图路线"]')!;
 expect(tabs).not.toBeNull();
 const oldSites=[...tabs.querySelectorAll('button')].find(b=>b.textContent==='道友寻亲')!;
 oldSites.click();await nextTick();
 expect(document.querySelector('.travel-map')).toBeNull();
 const back=[...document.querySelectorAll('nav[aria-label="地图路线"] button')].find(b=>b.textContent?.trim()==='成长行路') as HTMLButtonElement;
 back.click();await nextTick();
 expect(document.querySelector('.travel-map header nav[aria-label="地图路线"]')).not.toBeNull();
});

it('重读雾岭只认当初怎么过阵，后续药圃往来不会把闯阵改成旧交放行', () => {
  const state = explorationReviewCheckpoint('peak');
  const encounter = state.journey.encounters.peak!;
  encounter.kind = 'guardian';
  encounter.outcome = 'win';
  const after = dispatch(state, {type:'explore', place:'peak', id:'记下山路'});
  expect(explorationClosure(after, 'peak')?.body).toContain('闯过去');
  const oldFriend = structuredClone(after);
  oldFriend.adventure.mist.garden = true;
  expect(explorationClosure(oldFriend, 'peak')).toEqual(explorationClosure(after, 'peak'));
  encounter.outcome = 'peace';
  const peaceful = dispatch(state, {type:'explore', place:'peak', id:'记下山路'});
  expect(explorationClosure(peaceful, 'peak')?.body).toContain('亲手撤了瘴阵');
});

it.each(['luchi', 'mentor', 'none'] as const)('灯塔护持 %s 只按此次遭遇记录决定谁带信进家门', aid => {
  const before = explorationReviewCheckpoint('sea');
  before.journey.encounters.sea!.aid = aid;
  const handoff = familySearchView(before, 'sea');
  expect(handoff.voice).toBe('守灯人');
  expect(handoff.line.startsWith('阿迟')).toBe(aid === 'luchi');
  const after = dispatch(before, {type:'explore', place:'sea', id:'交家书'});
  expect(after.stones).toBe(before.stones + 20);
  expect(after.journey.maps.sea).toBe(3);
  expect(after.log.some(e => e.text.includes('是爹亲手交给我的'))).toBe(aid === 'luchi');
  const reading = explorationClosure(after, 'sea')!;
  expect(reading.body.includes('亲手接过父亲的信')).toBe(aid === 'luchi');
  expect(reading.body.includes('执事守住灯塔的阵眼')).toBe(aid === 'mentor');
  expect(JSON.stringify(lifeReview(after)).includes('陆迟在孤灯认出父亲')).toBe(aid === 'luchi');
  const reloaded = migrateSave(JSON.parse(JSON.stringify(after)));
  expect(explorationClosure(reloaded,'sea')).toEqual(reading);
  expect(dispatch(reloaded,{type:'explore',place:'sea',id:'又回陆家'})).toBe(reloaded);
});

it('沿同一条营地线索接到雾岭，并在灯塔现场交代谁亲手接信', async () => {
  const ridge = explorationReviewCheckpoint('peak');
  ridge.journey.maps.peak = 0;
  expect(familySearchView(ridge, 'peak').line).toContain('采药人');
  ridge.journey.maps.peak = 2;
  expect(familySearchView(ridge, 'peak').line).toContain('或许知道陆迟父亲的下落');
  ridge.journey.maps.peak = 0;
  ridge.journey.approach = 'trace';
  expect(familySearchView(ridge, 'peak').line).toContain('营地笔记');
  const sea = explorationReviewCheckpoint('sea');
  sea.journey.encounters.sea!.aid = 'luchi';
  app = createApp({render:() => h(WorldPanel, {game:sea,busy:false,running:false,atlasMode:'explore',selectedPlace:'sea',embedded:true})});
  app.mount(document.body.appendChild(document.createElement('div')));
  await nextTick();
  const room = document.querySelector('[data-family-site="sea"]')!;
  expect(room.textContent).toContain('陆迟喊了声爹');
  expect(room.textContent).toContain('阿迟，给你娘');
  expect(room.textContent).toContain('陪陆迟送信回家');
});
