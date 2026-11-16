import {expect,it} from 'vitest';
import {dispatch,migrateSave,type Intent} from '../src/core';
import {actionReceipt} from '../src/action-feedback';
import golden from '../docs/promotion-save-play-20261116/golden-ready.json';
import forge from '../docs/promotion-save-play-20261116/forge-ready.json';
it('actual golden ascension lists pill cost and lifespan in years',()=>{
 let s=migrateSave(golden)!;
 for(const action of ['start','method','method','method'] as const)s=dispatch(s,{type:'ascension',action,id:action+String(s.ascension?.step)});
 const intent:Intent={type:'ascension',action:'commit'};const after=dispatch(s,{...intent,id:'review-commit'});
 expect(after.realm).toBe(2);
 const r=actionReceipt(s,after,intent)!;
 expect(r.notes).not.toContain('闭关行功耗时一月，寿元随之流逝。');
 expect(r.notes).toEqual(expect.arrayContaining(s.ascension!.history));
 expect(r.changes).toContainEqual({label:'凝丹丹药',before:1,after:0,good:false});
 expect(r.changes).toContainEqual({label:'寿元上限（年）',before:200,after:500,good:true});
});
it('actual reforge puts new capability in equipment reward, without repeating it below',()=>{
 const s=migrateSave(forge)!;const intent:Intent={type:'itemGrowth',action:{kind:'reforge',relic:'vial'}};
 const after=dispatch(s,{...intent,id:'review-reforge'});expect(after.itemGrowth.reforged.vial).toBe(true);
 const r=actionReceipt(s,after,intent)!;expect(r.equipment?.benefit).toContain('守势承伤');
 expect(r.notes.some(note=>note.includes(r.equipment!.benefit!))).toBe(false);
 expect(r.changes.find(x=>x.label==='灵石')?.after).toBe(s.stones-240);
 expect(r.changes).toContainEqual({label:'沉纹器髓',before:1,after:0,good:false});
});
