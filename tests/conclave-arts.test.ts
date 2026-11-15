import { expect, it } from 'vitest';
import { dispatch, validState, type State } from '../src/core';
import { conclavePlayer, chooseConclaveMove } from '../tools/conclave-checkpoint';
import { conclaveArts, conclaveArtContext, conclaveExchange } from '../src/conclave/rules';
import { conclavePhase } from '../src/conclave/phases';
const player = conclavePlayer('spring');
player.arrive(); player.herbs(12); player.act({kind:'contest'});
const baseline = structuredClone(player.state);

it('carries deployed seal and trained arts into the court and honors medicine refusal', () => {
  const s = structuredClone(baseline);
  expect(validState(s)).toBe(true);
  expect(conclaveArts(s).map(a=>a.id)).toContain('sealAnchor');
  expect(conclaveArts(s).map(a=>a.id)).toContain('springBind');
  const before = JSON.stringify(s);
  expect(conclaveExchange(s,'guard',false,'springBind')).toBeNull();
  expect(conclaveArts(s,false).find(a=>a.id==='springBind')?.error).toBeTruthy();
  expect(dispatch(s,{type:'conclave',action:{kind:'move',move:'guard',art:'springBind',useHerbs:false},id:'no-herbs'})).toBe(s);
  expect(dispatch(s,{type:'conclave',action:{kind:'move',move:'strike',art:'sealAnchor'},id:'forged'})).toBe(s);
  expect(JSON.stringify(s)).toBe(before);
});
it('quotes and commits a paid active art once, recording its base move and exact herb expenditure', () => {
  const s = structuredClone(baseline);
  const q=conclaveExchange(s,'guard',true,'springBind')!;
  const intent={type:'conclave',action:{kind:'move',move:'guard',art:'springBind',useHerbs:true},id:'bind'} as const;
  const next=dispatch(s,intent);
  expect(next).not.toBe(s);
  expect(validState(next)).toBe(true);
  expect(next.herbs).toBe(s.herbs-q.herbs);
  expect(next.conclave.duel?.effort).toMatchObject({moves:{guard:1,strike:0,discern:0},herbs:1});
  expect(next.conclave.last).toContain('耗灵草 1');
  expect(next.conclave.last).toContain('青木缚形');
  expect(next.month).toBe(s.month); expect(next.seed).toBe(s.seed);
  expect(dispatch(JSON.parse(JSON.stringify(s)),intent)).toEqual(next);
  expect(dispatch(next,intent)).toBe(next);
});
it('derives artifact tells from half-health phases, including accelerated vault surges', () => {
  const s = structuredClone(baseline);
  expect(conclaveArtContext(s)?.tell).toBe('discern');
  s.conclave.duel!.enemy=1;
  expect(conclavePhase(s)?.mode).toBe('palm');
  expect(conclaveArtContext(s)?.tell).toBe('guard');
  s.conclave.duel!.kind='vault'; s.conclave.duel!.index=1;
  s.conclave.duel!.turn=1;
  expect(conclavePhase(s)?.mode).toBe('surge');
  expect(conclaveArtContext(s)).toMatchObject({tell:'guard',opponent:'array',terrain:'wet'});
});
it('finishes court combat with an active opener, keeps victory records valid and rejects post-battle arts', () => {
  let s=structuredClone(baseline);
  s=dispatch(s,{type:'conclave',action:{kind:'move',move:'guard',art:'sealAnchor'},id:'open'});
  for(let i=0;i<18 && s.conclave.duel;i++) {
    const move=chooseConclaveMove(s);
    s=dispatch(s,{type:'conclave',action:{kind:'move',move},id:`finish-${i}`});
    expect(validState(s)).toBe(true);
    s=JSON.parse(JSON.stringify(s));
  }
  expect(s.conclave.wins).toBe(1);
  const v=s.conclave.victories[0]!;
  expect(v.moves.guard).toBeGreaterThan(0);
  expect(v.moves.guard+v.moves.strike+v.moves.discern).toBe(v.turns);
  expect(s.month).toBe(baseline.month);
  expect(dispatch(s,{type:'conclave',action:{kind:'move',move:'guard',art:'sealAnchor'},id:'ended'})).toBe(s);
});
it('uses pearl in the real second vault and preserves earned preparation and pressure rules', () => {
  const p=conclavePlayer('spring'); p.arrive(); p.work(40);p.herbs(30);
  p.battle('contest');p.battle('contest');
  p.act({kind:'route',route:'shelter'});p.act({kind:'prepare'});p.act({kind:'enter'});p.battle('fight');
  p.work(18);p.act({kind:'attune'});
  p.send({type:'treasure',action:{kind:'withdraw',item:'tideSeal'}});
  p.send({type:'treasure',action:{kind:'deploy',item:'spiritPearl'}});
  p.work(10);p.herbs(4);p.act({kind:'prepare'});p.act({kind:'enter'});p.act({kind:'fight'});
  let s:State=structuredClone(p.state);
  expect(conclaveArts(s).map(a=>a.id)).toContain('pearlReflect');
  expect(conclaveArtContext(s)?.tell).toBe('discern');
  const q=conclaveExchange(s,'discern',true,'pearlReflect')!;
  expect(q.note).toContain('借力伤敌');
  const next=dispatch(s,{type:'conclave',action:{kind:'move',move:'discern',art:'pearlReflect'},id:'pearl'});
  expect(validState(next)).toBe(true);
  expect(next.conclave.duel?.enemy).toBe(s.conclave.duel!.enemy-q.damage);
  expect(next.conclave.duel?.effort?.moves.discern).toBe(1);
  expect(next.conclave.last).toContain('护识反照');
  expect(next.month).toBe(s.month);
});
