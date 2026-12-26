import { expect,it } from 'vitest';
import { qiReviewCheckpoint } from '../docs/feedback-qi-review-20261118/checkpoint';
it('公开命令取得交付与亲习审查检查点',()=>{
 for(const stage of ['scales','core','training','beast','construct']){
  const s=qiReviewCheckpoint(stage);
  expect(s.status).toBe('alive');expect(s.pending).toBeNull();
  if(stage==='scales')expect(s.qiJourney.people.scales).toBe(true);
  if(stage==='core'||stage==='training')expect(s.qiJourney.people.core).toBe(true);
  if(stage==='training')expect(s.realm).toBe(1);
  if(stage==='beast'||stage==='construct')expect(s.qiJourney.duel).toBeNull();
 }
});
import {dispatch} from '../src/core';
import {personReply} from '../src/qi-journey/people';
it('交付四种分支的实际资源、持久回应和重复拒绝保持一致',()=>{
 for(const [stage,who,action] of [['scales','scout','reward:scales-money'],['scales','scout','reward:scales-medicine'],['core','smith','reward:core-money'],['training','smith','reward:core-training']] as const){
  let s=qiReviewCheckpoint(stage);
  s=dispatch(s,{type:'qiJourney',action:`person:${who}`,id:'feedback-meet'});
  const n=dispatch(s,{type:'qiJourney',action,id:'feedback-deliver'});
  expect(n).not.toBe(s);expect(dispatch(n,{type:'qiJourney',action,id:'feedback-repeat'})).toBe(n);
  if(action==='reward:scales-money'){expect(n.stones-s.stones).toBe(24);expect(personReply(n,who)).toContain('够裁两双护袖');}
  if(action==='reward:scales-medicine'){expect(n.herbs-s.herbs).toBe(4);expect(n.growth.medicines.healing-s.growth.medicines.healing).toBe(2);expect(personReply(n,who)).toContain('双结就是药');}
  if(action==='reward:core-money'){expect(n.stones-s.stones).toBe(32);expect(personReply(n,who)).toContain('还有一圈好纹');}
  if(action==='reward:core-training'){
   expect(n.growth.training.guard).toBe(2);expect(n.journey.known).toContain('guard');expect(personReply(n,who)).toContain('卸力');
   expect(n.qiJourney.last).not.toContain('装配为辅修后');
   n.journey.support='guard';
   expect(taskCompletion(s,n)?.next).toContain('已作辅修');
   n.journey.support=null;
   expect(taskCompletion(s,n)?.next).toContain('装配为辅修');
  }
 }
});

import {peopleSceneReply} from '../src/qi-journey/people';
import {taskCompletion} from '../src/presentation/task-completion';
it('现场对白跟随各自交付而变化，存档重载不回退泛泛招呼，两人交清都保留',()=>{
 for(const [stage,who,action,text] of [
  ['scales','scout','reward:scales-money','够裁两双护袖'],
  ['scales','scout','reward:scales-medicine','双结就是药'],
  ['core','smith','reward:core-money','还有一圈好纹'],
  ['training','smith','reward:core-training','卸力'],
 ] as const){
  let s=qiReviewCheckpoint(stage);
  s=dispatch(s,{type:'qiJourney',action:`person:${who}`,id:'scene-meet'});
  s=dispatch(s,{type:'qiJourney',action,id:'scene-deliver'});
  const reply=peopleSceneReply(s);
  expect(reply.speaker).toContain(who==='scout'?'许照岚':'裴铸');
  expect(reply.speechTurns.join('')).toContain(text);
  expect(peopleSceneReply(JSON.parse(JSON.stringify(s)))).toEqual(reply);
 }
 let s=qiReviewCheckpoint('core');
 for(const action of ['person:scout','reward:scales-money','person:smith','reward:core-money'] as const)s=dispatch(s,{type:'qiJourney',action,id:`both-${action}`});
 expect(peopleSceneReply(s).speechTurns).toHaveLength(2);
 expect(peopleSceneReply(s).speechTurns.join('')).toContain('够裁两双护袖');
 expect(peopleSceneReply(s).speechTurns.join('')).toContain('还有一圈好纹');
});

it("带蟒蜕回山再学识兽，许照岚认得手边的旧蜕，交付后不再指回泉边", () => {
  const seen = dispatch(qiReviewCheckpoint('scales'), {type:'qiJourney',action:'person:scout',id:'met-scout'});
  const paid = dispatch(seen, {type:'qiJourney',action:'reward:scales-medicine',id:'paid-scout'});
  for (const s of [seen, paid]) {
    const n = dispatch({...s,herbs:4},{type:'qiJourney',action:'lesson:scout',id:'study-scout'});
    expect(n.qiJourney.last).toContain(s === paid ? '交给她的蟒蜕' : '带回的蟒蜕');
    expect(n.qiJourney.last).not.toContain('泉边还留着');
    expect(n.herbs).toBe(1);
  }
});
