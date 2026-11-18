import {expect,it} from 'vitest';
import {createCultivator} from '../tools/cultivator-fixture';
import {dispatch} from '../src/core';
import {growthAchievements} from '../src/presentation/growth-achievements';
import {actionReceipt} from '../src/action-feedback';
import {actionSound} from '../src/action-sound';
import {growthComparison,growthPower} from '../src/growth-feedback';
import {monthlyGatherIncome} from '../src/preparation-rates';
const fresh=()=>createCultivator('成长回执','wood',42);
it('真实研修命令标清阶段与未装备，不宣称尚未生效的战力',()=>{
 const s=fresh();s.journey.known=['spring','blade'];s.journey.main='spring';s.stones=100;s.herbs=20;s.study=4;
 const intent={type:'trainTechnique' as const,technique:'blade' as const};
 const after=dispatch(s,{...intent,id:'train'});
 expect(after.growth.training.blade).toBe(1);
 expect(growthPower(after)).toEqual(growthPower(s));
 expect(actionReceipt(s,after,intent)?.unlocks).toContain('听松剑经 · 入门 → 熟练 · 尚未装配');
 expect(actionSound(s,after,intent)).toBe('upgrade');
 expect(actionReceipt(after,after,intent)).toBeNull();
});
it('真实任职命令补齐职位与晋升声音，辞职不会播放晋升音',()=>{
 const s=fresh();s.qi=120;s.adventure.step='done';s.expedition.cleared=1;s.qiJourney.cultivation.middle=true;s.recognition.deeds=[{tier:0,method:'supplies',affiliation:'none',month:s.month}];
 const intent={type:'recognition' as const,action:{kind:'appoint' as const}};
 const after=dispatch(s,{...intent,id:'appoint'});
 expect(after.recognition.office).toBe(1);
 expect(actionReceipt(s,after,intent)?.unlocks).toContain('任职 · 未任职 → 受邀领队');
 expect(actionSound(s,after,intent)).toBe('promotion');
 const resigned=dispatch(after,{type:'recognition',action:{kind:'resign'},id:'resign'});
 expect(actionSound(after,resigned,{type:'recognition',action:{kind:'resign'}})).not.toBe('promotion');
});
it('上限拓展独立呈现，不伪造当前神识、修为或物品',()=>{
 const s=fresh();s.realm=1;s.sense=11;
 const a=structuredClone(s);a.sense=12;a.spirit.manual='learned';a.itemGrowth.reinforced=true;
 const rows=growthAchievements(s,a).changes;
 expect(rows).toContainEqual({label:'御器容量',before:7,after:8,good:true});
 expect(rows).toContainEqual({label:'储物载荷上限',before:1,after:2,good:true});
 const receipt=actionReceipt(s,a,{type:'spirit',action:{kind:'study'}})!;
 expect(receipt.changes).toContainEqual({label:'神识上限',before:24,after:30,good:true});
 expect(a.sense).toBe(12);expect(a.itemGrowth.ore).toBe(0);
});
it('御剑熟习有独立反馈，旧档相同状态不再发奖',()=>{
 const s=fresh();s.realm=1;s.wayfaring.swordFlight='practiced';
 const a=structuredClone(s);a.wayfaring.swordFlight='learned';
 expect(growthAchievements(s,a).unlocks).toContain('御剑熟习 · 已亲自安全抵达');
 expect(actionSound(s,a,{type:'foundationJourney',action:{kind:'travel',destination:'inn',mode:'flight'}})).toBe('upgrade');
 expect(growthAchievements(a,structuredClone(a))).toEqual({unlocks:[],changes:[]});
});
it('采药成长说明与各境界结算共用产量，结丹回执不混入筑基修行加成',()=>{
 const s=fresh();s.realm=1;s.foundationJourney.cultivation=600;s.ascension={realm:1,step:3,strain:0,history:['一','二','三']};
 const a=structuredClone(s);a.realm=2;a.ascension=null;
 expect(growthComparison(s,a)).toContain(`每月采药灵草：${monthlyGatherIncome(s)} → ${monthlyGatherIncome(a)}（+2）`);
 const receipt=actionReceipt(s,a,{type:'ascension',action:'commit'})!;
 expect(receipt.payoff?.join(' ')).toContain(`基础伤害 ${growthPower(s).damage} → ${growthPower(a).damage}`);
 expect(growthAchievements(s,a).changes.some(row=>row.label.includes('修行上限'))).toBe(false);
});
it('元婴续篇与出关任职有反馈，接雷法门不虚报常规战力',()=>{
 const s=fresh();s.realm=2;const a=structuredClone(s);a.nascentSoul.thunder.method='continuity';
 expect(actionSound(s,a,{type:'nascentSoul',action:{kind:'studyMethod',method:'continuity'}})).toBe('upgrade');
 expect(growthAchievements(s,a).unlocks[0]).toContain('已研习，用于接雷');
 expect(growthPower(s)).toEqual(growthPower(a));
 a.nascentSoul.office='accepted';
 expect(growthAchievements(s,a).unlocks).toContain('出关任职 · 已接受职责');
});
it('研习被实际剧情打断时不以命令名宣称破限成功',()=>{
 const s=fresh();s.realm=1;s.spirit.manual='found';s.stones=100;s.herbs=20;s.study=4;
 const intent={type:'spirit' as const,action:{kind:'study' as const}};
 const a=dispatch(s,{...intent,id:'interrupted-study'});
 expect(a.pending).toBeTruthy();expect(a.spirit.manual).toBe('found');
 const r=actionReceipt(s,a,intent)!;
 expect(r.title).toBe('炼神准备暂歇 · 尚未取得新成果');
 expect(r.unlocks?.join(' ')).not.toContain('分念诀已通');
 expect(r.changes.some(c=>c.label==='神识上限')).toBe(false);
 expect(actionSound(s,a,intent)).not.toBe('upgrade');
});

it('圆满通路展示新去向，不把599到600的门槛差包装为战力加一',()=>{
 const s=fresh();s.realm=1;s.foundationJourney.won=['application'];s.foundationJourney.growth.refined=true;s.secretPact.trial='complete';
 const a=structuredClone(s);a.foundationJourney.won.push('culmination');
 const result=growthAchievements(s,a);
 expect(result.changes.some(c=>c.label.includes('修行上限'))).toBe(false);
 expect(result.unlocks).toContain('修行瓶颈已开 · 可积累至 600 修为（原上限 599）');
});
