import { goldenFighter, newlyEmerged } from "./realm-fixtures";
import { expect, it } from 'vitest';
import { dispatch, validState } from '../src/core';
import { seaQuote } from '../src/outer-sea/rules';
import { inlandViewAvailable } from '../src/wayfaring/inland-view';
import { storyChapter, storyChapters } from '../src/scene2d/story-routing';
import { sceneOwner } from '../src/scene-activity';
import { travelQuote } from '../src/wayfaring/rules';

it.each([2, 3])('高境界归山后仍可研习和飞行，返程不重复授予修行成果，境界 %s', realm => {
 const original=realm === 2 ? goldenFighter() : newlyEmerged();
 expect(inlandViewAvailable(original)).toBe(false);
 const run=()=>{
  let s=dispatch(original,{type:'outerSea',action:{kind:'home'},id:'return-home'});
  expect(s.month-original.month).toBe(6);
  expect(inlandViewAvailable(s)).toBe(true);
  expect(storyChapters(s).some(c=>c.id==='foundation')).toBe(true);
  s=dispatch(s,{type:'wayfaring',action:{kind:'study'},id:'study-flight'});
  const quote=travelQuote(s,'inn','flight');
  expect(quote.error).toBe('');
  expect(travelQuote(s, 'inn')).toEqual(quote);
  const before=s.month;
  s=dispatch(s,{type:'foundationJourney',action:{kind:'travel',destination:'inn',mode:'flight'},id:'visit-inn'});
  expect(s.month-before).toBe(quote.months);
  expect(s.foundationJourney.location).toBe('inn');
  expect(s.wayfaring.last).toContain(s.realm === 3 ? '踏虚抵达听雨旅亭' : '凌空抵达听雨旅亭');
  expect(storyChapter(s,'foundation')).toBe('foundation');
  expect(seaQuote(s,{kind:'sail'}).error).toContain('先回听松');
  expect(s.realm).toBe(original.realm);
  expect(s.nascentSoul.ability).toBe(original.nascentSoul.ability);
  expect(s.goldenCore).toEqual(original.goldenCore);
  expect(validState(s)).toBe(true);
  return s;
 };
 expect(run()).toEqual(run());
});
it('元婴护渡未完成仍锁定现场，不提前开放归山或重开金丹历练',()=>{
 const s=newlyEmerged();
 expect(seaQuote(s,{kind:'prepare'}).error).not.toBe('');
 s.nascentSoul.ability='sheltered';
 expect(sceneOwner(s)).toBe('nascent');
 expect(storyChapters(s).some(c=>c.id==='sea')).toBe(false);
 expect(seaQuote(s,{kind:'home'}).error).not.toBe('');
});
