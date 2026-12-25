import { withoutChronicle } from './legacy-world';
import { combatValidationState } from "../src/combat/scale";
import {beforeAll,expect,it} from 'vitest';
import {dispatch,migrateSave,validState,type State} from '../src/core';
import {finishGoldenCompletion,goldenLateCheckpoint} from '../tools/golden-completion-checkpoint';
import {thunderSignal,thunderExchange,thunderEncounter,startThunder} from '../src/nascent-soul/thunder';
import {chooseThunderMove} from '../tools/nascent-thunder-policy';
import {phaseAdjustments} from '../src/nascent-soul/thunder-phases';
let start:State;
beforeAll(()=>{start=finishGoldenCompletion(goldenLateCheckpoint()).checkpoints['thunder-start']!;});
it('三重雷兆与应对不同，真雷必须先辨、合劫不能连续乱攻',()=>{
 const s=structuredClone(start),b=s.nascentSoul.thunder.battle!;
 b.turn=0; expect(thunderSignal(b).name).toBe('青霆压身');
 expect(phaseAdjustments(b,'guard')[0]).toMatchObject({incoming:-4});
 b.wave=1;b.turn=1;b.effect='guard';
 expect(thunderSignal(b).responses).not.toContain('strike');expect(thunderEncounter(b).coreOpen).toBe(false);
 const blind=thunderExchange(s,'strike')!;b.effect='discern';
 expect(thunderSignal(b).responses).toContain('strike');expect(thunderEncounter(b).coreOpen).toBe(true);
 const clear=thunderExchange(s,'strike')!;
 expect(clear.damage).toBeGreaterThan(blind.damage);expect(clear.incoming).toBeLessThan(blind.incoming);
 b.wave=2;b.effect='guard';const prepared=thunderExchange(s,'strike')!;
 b.effect='strike';const rushed=thunderExchange(s,'strike')!;
 expect(prepared.damage).toBeGreaterThan(rushed.damage);expect(prepared.incoming).toBeLessThan(rushed.incoming);
});
it('v63已开劫保留原规则和逐合结果，未知规则拒绝',()=>{
 const old=structuredClone(withoutChronicle(combatValidationState(start))) as any;old.version=63;delete old.nascentSoul.thunder.battle.ruleset;delete old.nascentSoul.thunder.battle.seam;
 const copy=structuredClone(old),upgraded=migrateSave(old);
 expect(old).toEqual(copy);expect(upgraded.nascentSoul.thunder.battle).toEqual(old.nascentSoul.thunder.battle);
 expect(thunderSignal(upgraded.nascentSoul.thunder.battle!).name).toBe('云根蓄雷');
 expect(phaseAdjustments(upgraded.nascentSoul.thunder.battle!,'guard')).toEqual([]);
 const bad=structuredClone(upgraded) as any;bad.nascentSoul.thunder.battle.ruleset=99;expect(validState(bad)).toBe(false);
 const fake=structuredClone(old);fake.nascentSoul.thunder.battle.ruleset=2;expect(()=>migrateSave(fake)).toThrow();
});
it('新劫逐合存取和确定性重放，转重不恢复气势/药草，成功只增寿一次',()=>{
 let s=structuredClone(start);const month=s.month,limit=s.limit;let changes=0;
 for(let i=0;s.nascentSoul.thunder.battle&&i<36;i++){
  const b=s.nascentSoul.thunder.battle!,move=chooseThunderMove(s),p=thunderExchange(s,move)!;
  const cmd={id:`phase-test-${i}`,type:'nascentSoul',action:{kind:'thunderMove',move}} as const;
  const next=dispatch(s,cmd);expect(next).toEqual(dispatch(s,cmd));expect(dispatch(next,cmd)).toBe(next);
  expect(validState(next)).toBe(true);expect(migrateSave(JSON.parse(JSON.stringify(next)))).toEqual(next);
  if(next.nascentSoul.thunder.battle?.wave!==b.wave&&next.nascentSoul.thunder.battle){changes++;expect(next.nascentSoul.thunder.battle.hp).toBe(Math.min(b.maxHp,b.hp+p.healing-p.incoming));expect(next.herbs).toBe(s.herbs-p.herbs);}
  s=next;
 }
 expect(changes).toBe(2);expect(s.realm).toBe(3);expect(s.month).toBe(month);expect(s.limit).toBe(limit+6000);
 const cmd={id:'after-victory',type:'nascentSoul',action:{kind:'thunderMove',move:'guard'}} as const;expect(dispatch(s,cmd)).toBe(s);
});
it('任何一重都可主动退劫；旧试雷不突然换规则，气势耗尽仍按原约定陨落',()=>{
 for(let wave=0;wave<3;wave++){
  const s=structuredClone(start);s.nascentSoul.thunder.battle!.wave=wave;
  const n=dispatch(s,{id:`withdraw-${wave}`,type:'nascentSoul',action:{kind:'withdraw'}});
  expect(n.status).toBe('alive');expect(n.nascentSoul.thunder.battle).toBeNull();expect(n.injury).toBe(2);expect(n.nascentSoul.pills).toBe(s.nascentSoul.pills);
 }
 const practice=structuredClone(start);startThunder(practice,'practice');expect(practice.nascentSoul.thunder.battle?.ruleset).toBeUndefined();
 const s=structuredClone(start);s.nascentSoul.thunder.battle!.hp=1;s.herbs=0;
 const n=dispatch(s,{id:'lethal-phase',type:'nascentSoul',action:{kind:'thunderMove',move:'strike',useHerbs:false}});expect(n.status).toBe('dead');
});

it("本重雷路重复辨势减效，换重后重新辨明，不影响旧式雷劫",()=>{
  const s=structuredClone(start), b=s.nascentSoul.thunder.battle!;
  b.ruleset=3;
  b.turn=2;b.effect='discern';
  const repeat=thunderExchange(s,'discern')!;
  expect(repeat.note).toContain('雷路已明');
  b.effect='guard';
  expect(repeat.damage).toBeLessThan(thunderExchange(s,'discern')!.damage);
  b.turn=0;b.effect='discern';
  expect(thunderExchange(s,'discern')!.note).not.toContain('雷路已明');
  b.turn=2;b.ruleset=2;
  expect(thunderExchange(s,'discern')!.note).not.toContain('雷路已明');
});
