import { expect, it } from 'vitest';
import { expeditionSession } from '../tools/expedition-simulation';
import { openingWalkDuration } from '../src/wayfaring/playback';
import { roadGoal, roadError } from '../src/road';
import { settlementReceipt } from '../src/scene2d/combat/battle-settlement';
import { actionReceipt } from '../src/action-feedback';

it('补图只报当前长春主修的缺额，也保留辨药与普通交草',()=>{
  const s = structuredClone(expeditionSession().state);
  Object.assign(s.adventure.road,{ stage:'market',met:true,commission:true,map:false });
  s.sense=3; s.study=0; s.herbs=1; s.journey.main='spring';
  expect(roadError(s,'preserveMedicine')).toContain('还缺 1 株');
  expect(roadGoal(s)).toMatch(/长春诀.*还缺 1 株/);
  s.sense=6;s.study=2;
  expect(roadGoal(s)).toContain('辨药');
  s.journey.main='blade';s.study=0;
  expect(roadGoal(s)).toContain('还缺 3 株');
});

it('护送净收支与毛奖励分列，续战不计入读档前的补给',()=>{
  const route=expeditionSession();
  route.send({type:'expedition',action:'accept'});
  const start=route.state;
  route.send({type:'expedition',action:'enter'});
  const mid=route.state;
  route.fight();
  const end=route.state;
  expect(end.expedition.cleared).toBe(1);
  const receipt=actionReceipt(mid,end,{type:'expedition',action:'discern'})!;
  const full=settlementReceipt('expedition',receipt,start,end,false);
  expect(full.breakdown).toContain('补给 −2');
  expect(full.breakdown).toContain('报酬 +4');
  expect(full.gainsLabel).toContain('净收支');
  expect(settlementReceipt('expedition',receipt,mid,end,true).breakdown).not.toContain('补给');
});

it('近郊寻人来回路缩短演出，去程仍随里程增长',()=>{
  expect(openingWalkDuration(15)).toBeLessThan(openingWalkDuration(25));
  expect(openingWalkDuration(45)).toBeLessThanOrEqual(2200);
});
