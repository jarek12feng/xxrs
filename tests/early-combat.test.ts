import { expeditionSession } from '../tools/expedition-simulation';
import { exchangePreview } from '../src/expedition/combat';
import { describe, expect, it } from 'vitest';
import { dispatch, migrateSave, validState, type Intent, type State } from '../src/core';
import { rescueCheckpoint, qiBattleCheckpoint, caveBattleCheckpoint } from '../tools/early-combat-checkpoint';
import { rescuePreview, rescueArts, rescueEnemy } from '../src/opening-combat/rules';
import { qiArts, qiPreview } from '../src/qi-journey/rules';
import { combatArts } from '../src/combat';
import { qiNarrativePreview } from '../src/qi-journey/narrative';
import { actionReceipt } from '../src/action-feedback';
import { SAVE_VERSION } from '../src/save-version';
import { arenaArts, turnPreview, artStance } from '../src/social';
import { createCultivator } from '../tools/cultivator-fixture';
let serial=0;
function send(s:State,intent:Intent){
  const c={...intent,id:`early-test-${serial++}`},before=structuredClone(s),n=dispatch(s,c);
  expect(s).toEqual(before);expect(validState(n)).toBe(true);
  expect(dispatch(s,c)).toEqual(n);expect(dispatch(n,c)).toBe(n);
  expect(migrateSave(JSON.parse(JSON.stringify(n)))).toEqual(n);
  return n;
}
describe('序章与炼气共享战斗',()=>{
  it.each(['medicine','guide','ward'] as const)('序章 %s 准备可亲自稳阵，不授予未学法术、不推进月份',method=>{
    let s=rescueCheckpoint(method);expect(validState(s)).toBe(true);expect(s.adventure.rescue).toBeTruthy();expect(rescueArts(s)).toEqual([]);
    const month=s.month,seed=s.seed;
    for(let i=0;i<12 && s.adventure.rescue;i++)s=send(s,{type:'adventure',action:rescueEnemy.pattern[s.adventure.rescue.turn%3]!});
    expect(s.adventure.step).toBe('home');expect(s.month).toBe(month);expect(s.seed).toBe(seed);expect(s.journey.known).toEqual([]);
    s=send(s,{type:'adventure',action:'return'});expect(s.adventure.step).toBe('done');
    expect(send(s,{type:'adventure',action:'strike'})).toBe(s);
  });
  it('救援拒绝越权、错误招式和战中修行，撤退可重试',()=>{
    let s=rescueCheckpoint();
    expect(send(s,{type:'adventure',action:'strike',art:'swordRush'})).toBe(s);
    expect(send(s,{type:'advance',activity:'cultivate',months:1})).toBe(s);
    expect(send(s,{type:'adventure',action:'challenge'})).toBe(s);
    s=send(s,{type:'adventure',action:'retreat'});expect(s.adventure.rescue).toBeNull();
    for(const action of ['depart','trail','confront'] as const)s=send(s,{type:'adventure',action});
    expect(s.adventure.rescue?.turn).toBe(0);
  });
  it('旧档不补造救援历史，损坏战中状态和未来版本拒绝覆盖',()=>{
    const s=rescueCheckpoint(),old=structuredClone(s);delete old.adventure.rescue;
    const n=migrateSave({...old,version:64});expect(n.version).toBe(SAVE_VERSION);expect(n.adventure.rescue).toBeUndefined();expect(n.adventure.attempts).toBe(old.adventure.attempts);
    expect(()=>migrateSave({...s,version:999})).toThrow();
    s.adventure.rescue!.hp=-1;expect(validState(s)).toBe(false);expect(()=>migrateSave(s)).toThrow();
  });
  it('炼气真实命令前置后按来源开放主动手段，报价与结算一致且耗草一次',()=>{
    const s=qiBattleCheckpoint();expect(validState(s)).toBe(true);
    const art=qiArts(s).find(a=>a.id==='springBind');expect(art?.error).toBe('');
    const p=qiPreview(s,'guard','springBind')!;expect(p.herbs).toBe(1);
    const n=send(s,{type:'qiJourney',action:'guard',art:'springBind'});
    expect(n.herbs).toBe(s.herbs-1);expect(n.month).toBe(s.month);expect(n.seed).toBe(s.seed);
    expect(n.qiJourney.duel?.hp).toBe(s.qiJourney.duel!.hp-p.incoming+p.healing);
    expect(n.qiJourney.last).toContain('青木缚形');
    expect(send(s,{type:'qiJourney',action:'strike',art:'springBind'})).toBe(s);
    expect(send(s,{type:'qiJourney',action:'withdraw',art:'springBind'})).toBe(s);
    expect(send({...s,herbs:0},{type:'qiJourney',action:'guard',art:'springBind'}).herbs).toBe(0);
  });
  it('救援败退不发奖励，仍能重试',()=>{
    let s=rescueCheckpoint();s.adventure.rescue!.hp=1;
    const p=rescuePreview(s,'strike')!;expect(p.incoming).toBeGreaterThan(0);
    s=send(s,{type:'adventure',action:'strike'});expect(s.adventure.step).toBe('shrine');expect(s.adventure.rescue).toBeNull();expect(s.stones).toBe(0);
    s=send(s,{type:'adventure',action:'confront'});expect(s.adventure.rescue?.hp).toBe(40);
  });
  it('炼气擂台保留一次随机抽取与六合规则，主动招式来源、耗草与姿态可存读',()=>{
    let s=createCultivator('擂台','wood',42);s.journey.known=['spring'];s.journey.main='spring';s.herbs=4;
    s.social.arena.wins=1;const hp=24+s.root+Math.floor(s.foundation/2);
    s.social.arena.duel={opponent:1,turn:0,hp,maxHp:hp,enemyHp:30,log:[]};
    const a=arenaArts(s).find(a=>a.id==='springBind')!;expect(a.error).toBe('');
    const p=turnPreview(s,artStance(combatArts[a.id].move),a.id)!;expect(p.herbs).toBe(1);
    s=send(s,{type:'arenaTurn',stance:'endure',art:a.id});expect(s.herbs).toBe(3);expect(s.social.arena.duel?.previous).toBe('guard');
    expect(s.social.arena.duel?.log.at(-1)).toContain('灵草 −1');
  });
  it('药窟沿真实前置进入，主动命令结算后可以撤回',()=>{
    const s=caveBattleCheckpoint();expect(validState(s)).toBe(true);
    const p=qiNarrativePreview(s,'guard','springBind')!;expect(p.herbs).toBe(1);
    const n=send(s,{type:'qiJourney',action:'narrative:guard',art:'springBind'});
    expect(n.herbs).toBe(s.herbs-1);expect(n.qiJourney.narrative.last).toContain('青木缚形');
    expect(n.qiJourney.narrative.duel!.enemy).toBe(s.qiJourney.narrative.duel!.enemy-p.damage);
    expect(send(n,{type:'qiJourney',action:'cave:return'}).qiJourney.narrative.location).toBe('home');
  });
  it('序章进行中不弹结果遮挡操作，结束回执区分救援与击杀',()=>{
    const s=rescueCheckpoint(),intent={type:'adventure',action:'guard'} as const;
    const n=send(s,intent);expect(actionReceipt(s,n,intent)).toBeNull();
    const low=structuredClone(n);low.adventure.rescue!.hp=1;
    const lost=send(low,{type:'adventure',action:'strike'});
    expect(actionReceipt(low,lost,{type:'adventure',action:'strike'})?.title).toContain('救援受阻');
  });

  it('青嶂护送保持行前开销，主动招式回合按实际报价耗草',()=>{
    const session=expeditionSession();session.prepare();session.send({type:'expedition',action:'accept'});session.send({type:'expedition',action:'enter'});
    const s=session.state;expect(s.expedition.duel).toBeTruthy();
    const p=exchangePreview(s,'guard','springBind')!;expect(p).toBeTruthy();
    const n=send(s,{type:'expedition',action:'guard',art:'springBind'});
    expect(n.month).toBe(s.month);expect(n.herbs).toBe(s.herbs-p.herbs+(n.expedition.cleared>s.expedition.cleared?2:0));expect(n.expedition.last).toContain(n.expedition.cleared>s.expedition.cleared?'护送完成':'青木缚形');
    expect(send(s,{type:'expedition',action:'strike',art:'springBind'})).toBe(s);
  });

});
