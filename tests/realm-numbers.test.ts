import { expect, it } from 'vitest';
import foundationSave from '../docs/playtest-20261113/normal-save-month199.json';
import goldenSave from '../docs/tideblade-continuation-20261113/normal-save-month2976.json';
import { dispatch, migrateSave, validState } from '../src/core';
import { monthlyGatherIncome, monthlyWorkIncome } from '../src/preparation-rates';
import { materialStock, materialPrice, freshMaterials } from '../src/economy/realm';
import { nascentQuote } from '../src/nascent-soul/rules';
import { workshopQuote } from '../src/workshop/rules';
import { readiness, tacticalPreview } from '../src/combat/game';
import { startRealmBattle, combatValidationState, combatUnit } from '../src/combat/scale';
import { resolveTurn } from '../src/combat';

it('旧档保持余额与普通灵草，不按境界补造高阶材料',()=>{
 for(const saved of [foundationSave,goldenSave]) {
  const before=structuredClone(saved),s=migrateSave(saved);
  expect(saved).toEqual(before);expect(s.stones).toBe(saved.stones);expect(s.herbs).toBe(saved.herbs);
  expect(materialStock(s,1)+materialStock(s,2)+materialStock(s,3)).toBe(0);
  expect(validState(s)).toBe(true);expect(migrateSave(s)).toEqual(s);
 }
});
it('实际劳作和采药按境界结算，采得高阶灵材而非升级旧库存',()=>{
 for(const saved of [foundationSave,goldenSave]) {
  const s=migrateSave(saved),tier=s.realm as 1|2;
  s.journey.known=[...new Set([...s.journey.known,"herb" as const])];
  const work=dispatch(s,{type:'advance',activity:'work',months:1,id:'numeric-work'});
  expect(work.stones-s.stones).toBe(tier===1?80:1200);
  expect(work.stones-s.stones).toBe(monthlyWorkIncome(s));
  const harvest=dispatch(s,{type:'advance',activity:'gather',months:1,id:'numeric-gather'});
  expect(materialStock(harvest,tier)).toBe(monthlyGatherIncome(s));
  expect(materialStock(harvest,tier)*materialPrice(tier)).toBeGreaterThanOrEqual(monthlyWorkIncome(s));
  expect(validState(harvest)).toBe(true);expect(dispatch(s,{type:'advance',activity:'gather',months:1,id:'numeric-gather'})).toEqual(harvest);
 }
});
it('养神丹的报价、实际材料与灵石扣除一致，旧草不能替代',()=>{
 const s=migrateSave(goldenSave);s.stones=10000;s.herbs=100;s.study=4;s.materials=freshMaterials();
 const order={product:'spirit',method:'craft'} as const;
 expect(workshopQuote(s,order).error).toContain('凝露灵草');
 expect(dispatch(s,{type:'workshop',order,id:'no-grade'})).toBe(s);
 const bought=dispatch(s,{type:'buyMaterials',tier:2,count:6,id:'buy-grade'});
 expect(bought.stones).toBe(s.stones-1200);expect(materialStock(bought,2)).toBe(6);
 expect(dispatch(bought,{type:'buyMaterials',tier:2,count:6,id:'buy-grade'})).toBe(bought);
 const q=workshopQuote(bought,order);expect(q.stones).toBe(1800);expect(q.materialCount).toBe(6);expect(q.error).toBe('');
 const crafted=dispatch(bought,{type:'workshop',order,id:'grade-craft'});
 expect(crafted.stones).toBe(bought.stones-q.stones);expect(crafted.herbs).toBe(bought.herbs);
 expect(materialStock(crafted,2)).toBe(0);expect(crafted.growth.medicines.spirit).toBe(bought.growth.medicines.spirit+1);
 expect(validState(crafted)).toBe(true);expect(migrateSave(crafted)).toEqual(crafted);
 expect(q.stones+6*materialPrice(2)+monthlyWorkIncome(s)).toBeLessThan(workshopQuote(s,{product:'spirit',method:'buy'}).stones);
});
it('修复的栖尘戒让五株凝露灵草足以自炼或委托养神丹', () => {
 const s = migrateSave(goldenSave);
 s.materials = { ...freshMaterials(), golden: 5 };
 s.stones = 10000;
 const brew = { kind: 'brew', method: 'self', fire: 'steady' } as const;
 const breakthroughCost = nascentQuote(s, brew).materialCount;
 expect(breakthroughCost).toBeGreaterThan(0);
 for (const method of ['craft', 'commission'] as const) {
  const order = { product: 'spirit', method } as const;
  expect(workshopQuote(s, order)).toMatchObject({ materialCount: 6, error: expect.stringContaining('凝露灵草 6') });
  const ring = structuredClone(s);
  ring.itemGrowth.discovered = true;
  ring.itemGrowth.ring = 2;
  expect(workshopQuote(ring, order)).toMatchObject({ materialCount: 5, error: '', saving: expect.stringContaining('凝露灵草1株') });
  const result = dispatch(ring, { type: 'workshop', order, id: 'ring-spirit-' + method });
  expect(result.materials!.golden).toBe(0);
  expect(result.herbs).toBe(ring.herbs);
  expect(result.growth.medicines.spirit).toBe(ring.growth.medicines.spirit + 1);
  expect(nascentQuote(ring, brew).materialCount).toBe(breakthroughCost);
  expect(workshopQuote(ring, { product: 'spirit', method: 'buy' })).toMatchObject({ saving: '', stones: 4800 });
 }
});

it('低阶同名药不因买家境界涨价，高阶药形成实际价差',()=>{
 for(const saved of [foundationSave,goldenSave]){
  const s=migrateSave(saved);
  expect(workshopQuote(s,{product:'healing',method:'buy'}).stones).toBe(12);
  expect(workshopQuote(s,{product:'clarity',method:'buy'}).stones).toBe(12);
 }
 expect(workshopQuote(migrateSave(goldenSave),{product:'spirit',method:'buy'}).stones).toBe(4800);
});
it('新战斗真实血量/伤害/治疗扩大，旧战斗保留单位；高境低阶对手不自动升级',()=>{
 const s=migrateSave(goldenSave),unit=combatUnit(s.realm),power=readiness(s);
 const enemy={hp:300,attack:40,realm:2 as const,stage:0,pattern:['guard','strike','discern'] as const};
 const d=startRealmBattle(s,power.hp,enemy.hp,2);
 const q=tacticalPreview(s,{battle:d,encounter:enemy,move:'strike',effect:'none'})!;
 expect(d.enemy).toBe(30000);expect(d.hp).toBeGreaterThan(5000);expect(q.damage).toBeGreaterThan(1000);
 const turn=resolveTurn(d,q,{resolution:'simultaneous',turnLimit:18});
 expect(turn.battle.enemy).toBe(d.enemy-q.damage);expect(turn.battle.hp).toBe(d.hp-q.incoming+q.healing);
 // A saved old battle explicitly selects legacy power rather than retroactively replacing its HP.
 s.outerSea.duel={depth:1,hp:100,enemy:185,turn:0,effect:''};
 const legacy=readiness(s);expect(power.damage).toBe(legacy.damage*unit);
 s.outerSea.duel=null;
 const low=startRealmBattle(s,power.hp,64,0);
 const lowQuote=tacticalPreview(s,{battle:low,encounter:{...enemy,hp:64,attack:12,realm:0},move:'strike',effect:'none'})!;
 expect(low.enemy).toBe(64);expect(lowQuote.damage).toBeGreaterThan(low.enemy);
 expect(lowQuote.incoming).toBe(0);
 expect(combatValidationState(s)).toBe(s);
});

it('高阶灵材拒绝非法采购、越境与事件中交易，损坏库存不覆盖旧档',()=>{
 const s=migrateSave(foundationSave);s.stones=10000;
 for(const [tier,count] of [[2,1],[1,0],[1,-1],[1,1.5],[1,101]] as const)
  expect(dispatch(s,{type:'buyMaterials',tier,count,id:`invalid-${tier}-${count}`})).toBe(s);
 const poor={...s,stones:0};expect(dispatch(poor,{type:'buyMaterials',tier:1,count:1,id:'poor'})).toBe(poor);
 const dead={...s,status:'dead' as const};expect(dispatch(dead,{type:'buyMaterials',tier:1,count:1,id:'dead'})).toBe(dead);
 for(const value of [-1,0.5,1e9+1]) {
  const broken={...s,materials:{foundation:value,golden:0,nascent:0}};
  expect(validState(broken)).toBe(false);expect(()=>migrateSave(broken)).toThrow();
 }
});
it('高境界即时分炉仍实际扣材，普通自炼不被劳作购买完全挤掉',()=>{
 for(const saved of [foundationSave,goldenSave]) {
  const s=migrateSave(saved);s.stones=10000;s.herbs=100;s.study=4;
  for(const product of ['healing','clarity'] as const) {
   const order={product,method:'craft' as const},q=workshopQuote(s,order);
   expect(q.error).toBe('');expect(q.months).toBe(0);
   expect(q.stones+q.herbs*2+q.months*monthlyWorkIncome(s)).toBeLessThan(q.quantity*12);
   const n=dispatch(s,{type:'workshop',order,id:`instant-${product}`});
   expect(n.month).toBe(s.month);expect(n.herbs).toBe(s.herbs-q.herbs);
   expect(n.stones).toBe(s.stones-q.stones);expect(n.growth.medicines[product]).toBe(s.growth.medicines[product]+q.quantity);
   expect(validState(n)).toBe(true);
  }
 }
});
it('战斗回合保留尺度及上限，不接受孤立的可伪造单位或上限',async()=>{
 const {validCombatScales}=await import('../src/combat/scale');
 const s=migrateSave(goldenSave),d=startRealmBattle(s,readiness(s).hp,300,2);
 const context={realm:s.realm,outerSea:{duel:d}};
 expect(validCombatScales(context,66)).toBe(true);expect(validCombatScales(context,65)).toBe(false);
 const t=resolveTurn(d,{damage:100,incoming:100,healing:0,herbs:0},{resolution:'simultaneous',turnLimit:18});
 expect(t.battle).toMatchObject({combatScale:100,enemyScale:100,maxHp:d.maxHp,maxEnemy:30000});
 for(const malformed of [{hp:1,enemy:1,turn:0,enemyScale:100},{hp:1,enemy:1,turn:0,maxEnemy:30000},{...d,hp:d.maxHp!+1}]) {
  const broken={realm:2,outerSea:{duel:malformed}};
  expect(validCombatScales(broken,66)).toBe(false);
 }
 expect(validCombatScales(combatValidationState(context),65)).toBe(true);
});
