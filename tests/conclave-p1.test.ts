import { withoutChronicle } from './legacy-world';
import { combatValidationState } from "../src/combat";
import { SAVE_VERSION } from "../src/save-version";
import {it,expect} from 'vitest';
import { dispatch, migrateSave, validState } from '../src/core';
import { conclavePlayer } from '../tools/conclave-checkpoint';
import {conclavePhase} from '../src/conclave/phases';
import { conclaveExchange } from '../src/conclave/rules';

function ready(){const p=conclavePlayer();p.arrive();p.work(40);p.herbs(20);return p;}

it('可见阶段统一正确应对与报价，顾沧遥半血后不再沿用辨攻固定答案',()=>{
 const p=ready();p.act({kind:'contest'});const s=p.state;
 expect(conclavePhase(s)?.responses).toEqual(['guard','discern']);
 for(const m of ['guard','strike','discern'] as const)expect(conclaveExchange(s,m)!.correct).toBe(conclavePhase(s)!.responses.includes(m));
 const late=structuredClone(s);late.conclave.duel!.enemy=15000;late.conclave.duel!.effect='guard';
 expect(conclavePhase(late)?.mode).toBe('palm');
 const held=conclaveExchange(late,'strike')!;late.conclave.duel!.effect='discern';
 expect(held.damage).toBeGreaterThan(conclaveExchange(late,'strike')!.damage);
 expect(held.incoming).toBeLessThan(conclaveExchange(late,'strike')!.incoming);
});
it('纪闻霜转短剑，程砚舟转封最常用招式，阵核半血后加快且无隐藏随机',()=>{
 const p=ready();p.act({kind:'contest'});const s=structuredClone(p.state),d=s.conclave.duel!;
 d.index=1;d.enemy=17000;expect(conclavePhase(s)?.mode).toBe('quick');d.turn=1;expect(conclavePhase(s)?.mode).toBe('recover');d.turn=2;expect(conclavePhase(s)?.mode).toBe('feint');
 d.index=2;d.enemy=21000;d.effect='discern';d.effort={moves:{strike:3,guard:1,discern:1},herbs:0};d.turn=5;
 expect(conclavePhase(s)?.sealed).toBe('strike');
 const before=JSON.stringify(s);conclaveExchange(s,'guard');expect(JSON.stringify(s)).toBe(before);
 d.kind='vault';d.index=1;d.enemy=20000;d.turn=1;
 expect(conclavePhase(s)?.mode).toBe('surge');d.enemy=20100;expect(conclavePhase(s)?.mode).toBe('gather');
});
it('是否用草由命令决定，报价、扣除和记录一致，不能提交非布尔用药设置',()=>{
 const p=ready();p.act({kind:'contest'});const s=p.state;
 const q=conclaveExchange(s,'guard')!,reserved=conclaveExchange(s,'guard',false)!;
 expect(q.healing).toBeGreaterThan(0);expect(reserved.healing).toBe(0);expect(reserved.herbs).toBe(0);
 const next=dispatch(s,{type:'conclave',action:{kind:'move',move:'guard',useHerbs:false},id:'reserve'});
 expect(next.herbs).toBe(s.herbs);expect(next.conclave.duel!.effort!.herbs).toBe(0);
 expect(next.conclave.duel!.hp).toBe(s.conclave.duel!.hp-reserved.incoming);
 expect(validState(next)).toBe(true);
 expect(dispatch(s,{type:'conclave',action:{kind:'move',move:'guard',useHerbs:'no'} as never,id:'bad'})).toBe(s);
});
it('拒绝 v36、损坏的交锋记录和未来版本',()=>{
 const p=ready();p.act({kind:'contest'});p.act({kind:'move',move:'guard'});
 const current=p.state;const old=JSON.parse(JSON.stringify(withoutChronicle(combatValidationState(current))));old.version=36;delete old.conclave.victories;delete old.conclave.duel.effort;
 const copy = structuredClone(old);
 expect(() => migrateSave(old)).toThrow("原档未修改");
 expect(old).toEqual(copy);
 const corrupt=structuredClone(current);corrupt.conclave.duel!.effort!.moves.strike=19;expect(()=>migrateSave(corrupt)).toThrow();
 expect(()=>migrateSave({...current,version:SAVE_VERSION + 1})).toThrow();
});

it('程砚舟按出手前的步数落封，同数与旧战记录都给出相符的现场和败退回顾',async()=>{
 const {defeatReview}=await import('../src/conclave/battle-feedback');
 const p=ready();p.act({kind:'contest'});
 const s=p.state,d=s.conclave.duel!;
 d.index=2;d.turn=5;d.enemy=20000;d.effect='guard';
 d.effort={moves:{strike:2,guard:2,discern:1},herbs:0};
 const phase=conclavePhase(s)!;
 expect(phase.seal?.move).toBe('strike');
 expect(phase.next).toContain('此前5合，你2次反击，与其他招式并列最多');
 const caught=conclaveExchange(s,'strike')!, passed=conclaveExchange(s,'discern')!;
 expect(caught.note).toContain(phase.seal!.form.caught);
 expect(passed.note).toContain(phase.seal!.form.opening);
 expect(defeatReview(s,'strike',caught.damage,caught.incoming,caught.note,false)).toContain('这一步若换势');
 expect(defeatReview(s,'discern',passed.damage,passed.incoming,passed.note,false)).toContain('最后一手已从阵隙穿过');
 d.effort=null;
 expect(conclavePhase(s)?.next).toContain('上一合你用了守势');
 expect(conclavePhase(s)?.next).not.toContain('此前5合');
 d.kind='vault';d.index=0;
 expect(conclavePhase(s)?.seal).toBeUndefined();
});
