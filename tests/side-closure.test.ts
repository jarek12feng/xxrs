import { beforeAll, expect, it } from 'vitest';
import { dispatch, type State } from '../src/core';
import { snowWitnesses } from '../src/foundation-journey/snow-witnesses';
import { foundationActionObject } from '../src/foundation-journey/scene-objects';
import { sideClosure } from '../src/foundation-journey/side-closure';
import { actionReceipt } from '../src/action-feedback';
import { journeyOptions, journeyPresentation } from '../src/foundation-journey/view';
import { foundationSiteCheckpoint } from '../tools/foundation-sites-checkpoint';
import { journeyPlayer } from '../tools/foundation-journey-checkpoint';
import { firstRosterEnds } from '../src/timeline/first-roster';
let estate:State, snow:State, inn:State;
beforeAll(()=>{
 estate=foundationSiteCheckpoint('estate',true);
 snow=foundationSiteCheckpoint('snow',true);
 const p=journeyPlayer(estate);p.act({kind:'travel',destination:'inn'});p.act({kind:'sideInvestigate',side:'inn'});inn=p.state;
},30000);
it('八种收尾真实命令改变人物与现场；回访奖励只结一次，查看不结算',()=>{
 for(const [side,base,outcomes] of [['estate',estate,['heir','shared','split']],['snow',snow,['public','protect','repair']],['inn',inn,['leave','roof']]] as const){
  expect(sideClosure(base)).toBeUndefined();
  for(const outcome of outcomes){
   const intent={type:'foundationJourney' as const,action:{kind:'sideResolve' as const,side,outcome}};
   const done=dispatch(base,{...intent,id:`resolve-${side}-${outcome}`});
   expect(done).not.toBe(base);
   const scene=sideClosure(done)!;
   expect(scene.outcome).toBe(outcome);expect(scene.done).toBe(false);
   expect(actionReceipt(base,done,intent)?.sceneLocal).toBe(true);
   if(side==='estate')expect(journeyPresentation(done).speech).toBe(scene.speech);
   const revisit={type:'foundationJourney' as const,action:{kind:'revisit' as const,side}};
   const returned=dispatch(done,{...revisit,id:`visit-${outcome}`});
   expect(returned).not.toBe(done);expect(sideClosure(returned)?.speech).not.toBe(scene.speech);
   expect(sideClosure(returned)?.done).toBe(true);
   expect(dispatch(returned,{...revisit,id:`repeat-${outcome}`})).toBe(returned);
   const copy=structuredClone(returned);sideClosure(returned);expect(returned).toEqual(copy);
   returned.foundationJourney.location='home';expect(sideClosure(returned)).toBeUndefined();
  }
 }
});
it('无伤者喝汤不虚报伤势减少',()=>{
 expect(inn.injury).toBe(0);
 const done=dispatch(inn,{type:'foundationJourney',action:{kind:'sideResolve',side:'inn',outcome:'roof'},id:'warm'});
 expect(done.foundationJourney.last).toContain('本无伤');
 expect(sideClosure(done)?.followup.label).toContain('无伤亦可歇脚');
 const returned=dispatch(done,{type:'foundationJourney',action:{kind:'revisit',side:'inn'},id:'soup'});
 expect(returned.foundationJourney.last).not.toContain('伤势 −1');
 expect(returned.injury).toBe(0);
 expect(journeyPresentation(returned).body).not.toContain('伤势 −1');
 expect(journeyPresentation(returned).image).toContain('inn-mended-shelter');
});

it('旅亭旧档停在第一步时仍可循脚印，查看现场不会代选留灯', () => {
  const saved = structuredClone(inn);
  saved.foundationJourney.sides.inn = { step: 1, outcome: '' };
  const before = structuredClone(saved);
  expect(journeyPresentation(saved).image).toContain('roadside-pavilion');
  const investigate = journeyOptions(saved, 'journey').find(option => option.action.kind === 'sideInvestigate');
  expect(investigate?.error).toBe('');
  expect(saved).toEqual(before);
  const next = dispatch(saved, {type:'foundationJourney', action:{kind:'sideInvestigate',side:'inn'}, id:'find-wet-trail'});
  expect(next.foundationJourney.sides.inn).toEqual({step:2,outcome:''});
  expect(journeyPresentation(next).image).toContain('inn-old-shelter');
  expect(journeyOptions(next, 'journey').filter(o => o.action.kind === 'sideResolve' && !o.error)).toHaveLength(2);
});

it('雪线交班后由接任人核对旧令、试绳并带领回访', () => {
  expect(snow.month).toBeGreaterThanOrEqual(firstRosterEnds);
  const trial = structuredClone(snow);
  trial.foundationJourney.sides.snow = { step: 0, outcome: '' };
  const first = snowWitnesses(trial);
  expect(first.map(witness => witness.speaker)).toEqual(['守门弟子', '掌药人']);
  expect(first[0].speech).toContain('季衡留下');
  expect(first[1].speech).toContain('温蘅留下');
  const investigated = dispatch(trial, { type:'foundationJourney', action:{kind:'sideInvestigate',side:'snow'}, id:'read-old-orders' });
  expect(snowWitnesses(investigated)[0].speech).not.toBe(first[0].speech);
  expect(investigated.month).toBe(trial.month);
  expect(snowWitnesses(snow)[1].speech).toContain('她家的门牌');
  const protectedPage = dispatch(snow, { type:'foundationJourney', action:{kind:'sideResolve',side:'snow',outcome:'protect'}, id:'protect-the-address' });
  expect(snowWitnesses(protectedPage)).toEqual([]);
  expect(sideClosure(protectedPage)?.speaker).toBe('掌药人');
  expect(foundationActionObject({kind:'revisit',side:'snow'})).toBe('closure');
});

it('照夜篇已通达时，雪线结算只说明纪实，不虚报研修增长', () => {
  const trained = structuredClone(snow);
  if (!trained.journey.known.includes('lantern')) trained.journey.known.push('lantern');
  trained.growth.training.lantern = 2;
  const done = dispatch(trained, {
    type: 'foundationJourney', action: { kind: 'sideResolve', side: 'snow', outcome: 'public' }, id: 'snow-record-at-cap',
  });
  expect(done.growth.training.lantern).toBe(2);
  expect(done.foundationJourney.last).toContain('照夜篇已经通达');
  expect(done.foundationJourney.last).not.toContain('研修提升一阶');
});
