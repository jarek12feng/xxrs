import {it,expect} from 'vitest';import {dispatch} from '../src/core';import {remainingTaskCheckpoint} from '../docs/remaining-task-failures-20261118/checkpoint';import {estateQuote} from '../src/estate-life/rules';
it('公开命令耗尽辅草后仍可免费散热缓烘交药',()=>{
 let s=remainingTaskCheckpoint();expect(s.herbs).toBe(0);expect(estateQuote(s,'separate').error).toContain('灵草');expect(s.estateLife.completed.medicine).toBe(0);
 for(const [i,action] of (['dry','dry','cool','cool','herbs'] as const).entries())s=dispatch(s,{type:'estateLife',action,id:`finish-${i}`});expect(s.herbs).toBe(0);expect(s.materials!.foundation).toBeGreaterThanOrEqual(20);expect(s.estateLife.completed.medicine).toBe(1);
});
it('零草未接单时不能垫付2草，免费护运提供恢复路线',()=>{
 const s=remainingTaskCheckpoint('estate-zero');expect(s.herbs).toBe(0);expect(s.estateLife.work).toBeNull();expect(estateQuote(s,'medicine').error).toContain('灵草');expect(estateQuote(s,'escort').error).toBe('');
});
it('护运两批损耗4可交还无奖并重新合作',()=>{
 let s=remainingTaskCheckpoint('escort');expect(s.estateLife.work).toMatchObject({kind:'escort',progress:2,strain:4});expect(estateQuote(s,'ridge').error).toContain('灵印已有裂纹');const month=s.month,stones=s.stones,herbs=s.herbs;
 s=dispatch(s,{type:'estateLife',action:'cancel',id:'cancel'});expect(s.month).toBe(month);expect(s.stones).toBe(stones);expect(s.herbs).toBe(herbs);expect(s.estateLife.completed.escort).toBe(0);expect(estateQuote(s,'escort').error).toBe('');
});
