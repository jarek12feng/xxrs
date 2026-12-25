import { combatValidationState } from "../src/combat/scale";
import { expect, it } from 'vitest';
import { balanceFixture, balanceMatrix, runBalance } from '../tools/thunder-balance-audit';
import { dispatch, migrateSave, validState } from '../src/core';
import { thunderExchange } from '../src/nascent-soul/thunder';
import { equipmentControl } from '../src/equipment';

it('同一准备预算下三主修、两配装、两续篇均有可用打法，连续固守不能通关', () => {
 const rows=balanceMatrix();
 expect(rows).toHaveLength(36);
 for(const r of rows) {
  const s=balanceFixture(r.main,r.gear,r.method);
  expect(validState(s),JSON.stringify(r)).toBe(true);
  expect(equipmentControl(s).used).toBeLessThanOrEqual(14);
  expect(r.win,JSON.stringify(r)).toBe(r.policy!=='guard');
 }
 const fast=rows.find(r=>r.main==='blade'&&r.gear==='sword'&&r.method==='continuity'&&r.policy==='forecast')!;
 const safe=rows.find(r=>r.main==='blade'&&r.gear==='ward'&&r.method==='stillness'&&r.policy==='forecast')!;
 expect(fast.turns).toBeLessThan(safe.turns);expect(fast.hp).toBeLessThan(safe.hp);
 const medic=rows.find(r=>r.main==='spring'&&r.gear==='sword'&&r.method==='continuity'&&r.policy==='forecast')!;
 expect(medic.herbs).toBeGreaterThan(0);expect(medic.herbs).toBeLessThanOrEqual(16);
 expect(runBalance(balanceFixture('spring','sword','continuity',0),'forecast').hp).toBeLessThan(medic.hp);
});
it('只有已温养且出战的剑可截雷，蓄势与正确应对仍是前提', () => {
 const s=balanceFixture('blade','sword','continuity'),b=s.nascentSoul.thunder.battle!;
 b.turn=1;b.effect='guard';
 const active=thunderExchange(s,'strike')!;
 s.treasures.artifacts=[];
 const owned=thunderExchange(s,'strike')!;
 expect(active.damage).toBeGreaterThan(owned.damage);expect(active.incoming).toBeLessThan(owned.incoming);
 s.treasures.artifacts=['tideBlade'];b.effect='strike';
 expect(thunderExchange(s,'strike')!.note).not.toContain('潮纹剑循已备雷隙');
 b.wave=1;b.effect='guard';
 expect(thunderExchange(s,'strike')!.note).not.toContain('潮纹剑循已备雷隙');
});
it('v65进行中旧雷劫迁移保留报价；不追改已开战规则，不接受伪造新规则旧档', () => {
 for(const rule of [undefined,2] as const){
  const s=combatValidationState(balanceFixture('blade','sword','continuity'));s.nascentSoul.thunder.battle!.ruleset=rule;delete s.nascentSoul.thunder.battle!.seam;{delete s.nascentSoul.thunder.battle!.flanks; delete s.nascentSoul.thunder.battle!.flow; delete s.nascentSoul.thunder.battle!.cadence;}
  s.nascentSoul.thunder.battle!.turn=1;s.nascentSoul.thunder.battle!.effect='guard';
  const old={...s,version:65};const before=structuredClone(old);
  const next=migrateSave(old);expect(old).toEqual(before);expect(validState(next)).toBe(true);
  expect(next.nascentSoul.thunder.battle).toEqual(old.nascentSoul.thunder.battle);
  expect(thunderExchange(next,'strike')).toEqual(thunderExchange(s,'strike'));
 }
 expect(()=>migrateSave({...balanceFixture('blade','sword','continuity'),version:65})).toThrow();
});
it('修正后的报价、草药扣除、濒死判定与命令重放一致', () => {
 const s=balanceFixture('spring','sword','continuity'),b=s.nascentSoul.thunder.battle!;
 b.hp=25 * (b.combatScale ?? 1);b.turn=1;b.effect='guard';b.cadence='guard';
 const q=thunderExchange(s,'strike')!,cmd={type:'nascentSoul',id:'balanced-strike',action:{kind:'thunderMove',move:'strike'}} as const;
 const next=dispatch(s,cmd);expect(next).toEqual(dispatch(s,cmd));expect(validState(next)).toBe(true);
 expect(next.nascentSoul.thunder.battle!.hp).toBe(b.hp-q.incoming+q.healing);
 expect(next.herbs).toBe(s.herbs-q.herbs);expect(migrateSave(JSON.parse(JSON.stringify(next)))).toEqual(next);
});

it('阶段提示与实际境界单位一致，潮纹剑奖励不重复换算',()=>{
 const s=balanceFixture('blade','sword','continuity');
 expect(thunderExchange(s,'guard')!.note).toContain('承伤 −400');
 s.nascentSoul.thunder.battle!.turn=1;s.nascentSoul.thunder.battle!.effect='guard';
 const q=thunderExchange(s,'strike')!;
 expect(q.note).toContain('伤害 +600');expect(q.note).toContain('削雷再增3000');
 expect(q.note).not.toContain('削雷再增300000');
 expect(q.damage).toBe(14700);expect(q.incoming).toBe(300);
});
