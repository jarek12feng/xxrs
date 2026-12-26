import { expect, it } from 'vitest';
import { createCultivator } from '../tools/cultivator-fixture';
import { milestoneFeedback } from '../src/milestone-feedback';
import { actionReceipt } from '../src/action-feedback';
import { dispatch } from '../src/core';
it('celebrates actual foundation attainment, never a failed or repeated attempt', () => {
 const before=createCultivator('验景','wood',42), after=structuredClone(before);
 after.realm=1;
 expect(actionReceipt(before,after,{type:'break',pill:true})?.milestone?.kind).toBe('foundation');
 expect(milestoneFeedback(after,structuredClone(after))).toBeUndefined();
 after.realm=0;after.injury++;
 expect(milestoneFeedback(before,after)).toBeUndefined();
});
it('only presents a newly obtained first primary manual or relic, not compensation or upgrades',()=>{
 const before=createCultivator('验景','wood',42);before.journey.known=[];before.journey.relics.sword=0;before.journey.relics.vial=0;
 const after=structuredClone(before);after.journey.known.push('blade');
 expect(milestoneFeedback(before,after)?.item).toBe('blade');
 expect(milestoneFeedback(after,{...structuredClone(after),stones:99})).toBeUndefined();
 const relic=structuredClone(before);relic.journey.relics.vial=1;
 expect(milestoneFeedback(before,relic)?.item).toBe('vial');
 const upgrade=structuredClone(relic);upgrade.journey.relics.vial=2;
 expect(milestoneFeedback(relic,upgrade)).toBeUndefined();
});
it('separates first takeoff practice from travel mastery and does not change saved state',()=>{
 const before=createCultivator('验景','wood',42);before.realm=1;before.wayfaring.swordFlight='none';
 const intent={type:'wayfaring',action:{kind:'study'}} as const;
 const after=dispatch(before,{...intent,id:'study-flight'});
 const snapshot=JSON.stringify(after);
 const outcome=actionReceipt(before,after,intent);
 expect(after.wayfaring.swordFlight).toBe('practiced');
 expect(outcome?.sceneLocal).toBe(true);
 expect(outcome?.unlocks).toContain('御剑初试 · 已可选择御剑行路');
 expect(outcome?.milestone).toBeUndefined();
 expect(JSON.stringify(after)).toBe(snapshot);
 const learned=structuredClone(after);learned.wayfaring.swordFlight='learned';
 expect(milestoneFeedback(after,learned)).toBeUndefined();
 after.status='dead';expect(milestoneFeedback(before,after)).toBeUndefined();
});
it('uses saved meetings and departures without inventing attendance or replaying on reload',()=>{
 const before=createCultivator('故人','wood',42);before.social.gender='male';
 const after=structuredClone(before);after.foundationJourney.departedAt=after.month;after.foundationJourney.whereabouts='away';
 expect(milestoneFeedback(before,after)?.kind).toBe('farewell');
 expect(milestoneFeedback(after,structuredClone(after))).toBeUndefined();
 const met=structuredClone(after);met.foundationJourney.reunion=true;met.foundationJourney.whereabouts='returned';
 expect(milestoneFeedback(after,met)?.kind).toBe('reunion');
 const golden=structuredClone(before);golden.goldenStory.reunion.stage='invited';
 const arrived=structuredClone(golden);arrived.goldenStory.reunion.stage='met';
 expect(milestoneFeedback(golden,arrived)?.companion).toContain('shentinglan-tide');
 expect(milestoneFeedback(after,met)?.companion).toContain('shentinglan-travel');
});
it('keeps deferred ceremonies quiet and uses distinct envoys only from actual attendance',()=>{
 const before=createCultivator('观礼','wood',42);before.realm=3;before.nascentSoul.emerged=true;
 const after=structuredClone(before);after.nascentSoul.celebration='deferred';
 expect(milestoneFeedback(before,after)).toBeUndefined();
 const formal=structuredClone(after);formal.nascentSoul.celebration='formal';formal.nascentSoul.guests=['衡璇院轮值使者','澄渊宗轮值使者'];
 const receipt=milestoneFeedback(after,formal)!;
 expect(receipt.kind).toBe('ceremony');expect(receipt.guests).toHaveLength(2);
 expect(new Set(receipt.guests!.map(g=>g.art)).size).toBe(2);
 expect(receipt.guests!.some(g=>g.name==='苏婉宁')).toBe(false);
 expect(milestoneFeedback(formal,structuredClone(formal))).toBeUndefined();
 formal.nascentSoul.guests.push('苏婉宁');
 expect(milestoneFeedback(after,formal)?.guests?.find(g=>g.name==='苏婉宁')?.art).toContain('shentinglan-jade');
 after.nascentSoul.office='accepted';
 formal.nascentSoul.office='declined';
 formal.nascentSoul.ability='done';
 const closing=milestoneFeedback(after,formal)?.beats.at(-1);
 expect(closing).toContain('交还镇界符');
 expect(closing).toContain('界锚已定');
 expect(closing).not.toContain('复起');
});
it('breakthroughs retain old realm robes during channeling, celebrations use current realm',()=>{
 const before=createCultivator('衣冠','wood',42);before.social.gender='male';before.realm=1;
 const after=structuredClone(before);after.realm=2;
 const m=milestoneFeedback(before,after)!;
 expect(m.kind).toBe('golden');expect(m.beforeSeated).toContain('foundation-meditate');expect(m.hero).toContain('golden-idle');
 const old=structuredClone(after);old.realm=3;old.nascentSoul.emerged=true;
 const celebrated=structuredClone(old);celebrated.nascentSoul.celebration='formal';
 expect(milestoneFeedback(old,celebrated)?.hero).toContain('nascent-idle');
});
it('covenant follows chosen token and actual witnesses, never discussion or repeated ceremony',()=>{
 const before=createCultivator('结契','wood',42);before.realm=2;before.social.gender='male';before.nascentSoul.ceremony='discussed';
 const after=structuredClone(before);after.nascentSoul.ceremony='witnessed';Object.assign(after.nascentSoul.covenant,{form:'quiet',token:'map',promise:'letters',witnesses:[]});
 const m=milestoneFeedback(before,after)!;
 expect(m.kind).toBe('covenant');expect(m.token).toBe('map');expect(m.guests).toEqual([]);expect(m.hero).toContain('golden-idle');expect(m.beats[2]).toContain('信路');
 const witness = actionReceipt(before, after, {type:'nascentSoul',action:{kind:'ceremony',choice:'witness'}});
 expect(witness?.milestone?.kind).toBe('covenant');
 expect(witness?.sceneLocal).not.toBe(true);
 const meal = {...after,nascentSoul:{...after.nascentSoul,ceremony:'married' as const,last:'礼成后共餐。'}};
 expect(actionReceipt(after,meal,{type:'nascentSoul',action:{kind:'ceremony',choice:'meal'}})?.sceneLocal).toBe(true);
 expect(milestoneFeedback(after,structuredClone(after))).toBeUndefined();
});
it('only real first championships trigger the celebration; second place and unclaimed sect prizes stay truthful',()=>{
 const before=createCultivator('争魁','wood',42);before.realm=2;
 const after=structuredClone(before);after.conclave.tournament.wins=2;
 expect(milestoneFeedback(before,after)).toBeUndefined();
 after.conclave.tournament.championEdition=2;after.conclave.tournament.wins=3;
 expect(milestoneFeedback(before,after)?.title).toContain('第2届');
 expect(milestoneFeedback(after,structuredClone(after))).toBeUndefined();
 const sect=structuredClone(before);sect.sectContest.best=3;
 expect(milestoneFeedback(before,sect)?.beats[2]).toContain('尚未领取');
});

it('formal tribulation keeps its result readable without covering the scene climax; practice keeps its result modal',()=>{
 const before=createCultivator('渡劫','wood',42);before.realm=2;
 before.nascentSoul.thunder.battle={kind:'tribulation',wave:2,turn:2,hp:100,maxHp:100,enemy:1,effect:''};
 const after=structuredClone(before);after.realm=3;after.nascentSoul.thunder.battle=null;after.nascentSoul.thunder.cleared=true;
 after.nascentSoul.thunder.last={serial:1,move:'strike',damage:1,incoming:0,wave:2,outcome:'win'};
 const intent={type:'nascentSoul',action:{kind:'thunderMove',move:'strike'}} as const;
 const result=actionReceipt(before,after,intent);
 expect(result?.spotlight).toBe(false);expect(result?.ritual).toBeNull();expect(result?.title).toContain('胜利');
 before.nascentSoul.thunder.battle.kind='practice';
 expect(actionReceipt(before,after,intent)?.spotlight).toBe(true);
});

it.each([[0,1,'青嶂'],[1,2,'云壁']] as const)('跨境 %s 用真实寿限和旧地串联突破', (from,to,place)=>{
 const before=createCultivator('问山','wood',42); before.realm=from;
 const after=structuredClone(before); after.realm=to; after.limit+=1200;
 const reveal=milestoneFeedback(before,after);
 expect(reveal?.beats[2]).toContain(place);
 expect(reveal?.horizon?.years).toBe(100);
 after.limit=before.limit;
 expect(milestoneFeedback(before,after)?.horizon?.years).toBe(0);
});
it('首次拿到灵瓶说明古阵耗材与装配条件',()=>{
 const before=createCultivator('问山','wood',42);before.journey.relics.vial=before.journey.relics.sword=0;
 const after=structuredClone(before);after.journey.relics.vial=1;after.expedition.cleared=1;
 expect(milestoneFeedback(before,after)?.beats[2]).toMatch(/装配.*古阵.*一株灵草/);
});
