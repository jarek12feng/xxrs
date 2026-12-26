import type {State} from '../core';
import {techniqueIds, techniques} from '../techniques';
import {currentOffice, officeName, identity} from '../recognition/rules';
import {temperInfo} from '../workshop/state';
import {qiCap, foundationCap, goldenCap} from '../progression';
import {storageProfile} from '../item-growth/state';
import {thunderMethodNames} from '../nascent-soul/thunder';
import {controlCapacity} from '../spirit';

/** Small earned upgrades share the normal receipt; acquiring does not imply equipping. */
export function growthAchievements(before:State, after:State) {
  const unlocks:string[]=[];
  const changes:{label:string;before:number;after:number;good:boolean}[]=[];
  if(before.life!==after.life || before.status!=='alive' || after.status!=='alive')return {unlocks,changes};
  const ranks=['入门','熟练','通达'];
  for(const id of techniqueIds) if(after.growth.training[id]>before.growth.training[id])
    unlocks.push(`${techniques[id].name} · ${ranks[before.growth.training[id]]} → ${ranks[after.growth.training[id]]}${after.journey.main===id || after.journey.support===id ? ' · 已装配' : ' · 尚未装配'}`);
  if(identity(before)!==identity(after))unlocks.push(after.realm >= 2 ? "旧籍已补录 · 雾岭通行令" : `身份 · ${identity(before)} → ${identity(after)}`);
  if(currentOffice(after)>currentOffice(before))unlocks.push(`任职 · ${officeName(before)} → ${officeName(after)}`);
  for(const id of ['sword','vial'] as const) if(before.workshop.temper[id]!==after.workshop.temper[id])
    unlocks.push(`${id==='sword'?'灵剑':'灵瓶'}器纹 · ${temperInfo(before.workshop,id).name} → ${temperInfo(after.workshop,id).name}${after.journey.equipped===id ? ' · 已装备' : ' · 尚未装备'}`);
  if(before.wayfaring.swordFlight!==after.wayfaring.swordFlight && after.wayfaring.swordFlight!=='none')
    unlocks.push(after.wayfaring.swordFlight==='learned'?'御剑熟习 · 已亲自安全抵达':'御剑初试 · 已可选择御剑行路');
  if(before.spirit.manual!=='learned' && after.spirit.manual==='learned')unlocks.push('分念诀已通 · 神识上限拓展，仍须继续凝神');
  if(before.spirit.jade!=='refined' && after.spirit.jade==='refined')unlocks.push('玉髓炼化 · 神识上限拓展，仍须继续凝神');
  if(before.nascentSoul.office!=='accepted' && after.nascentSoul.office==='accepted')unlocks.push('应邀镇界 · 古渡镇界使');
  const method=after.nascentSoul.thunder.method;
  if(method!=='none' && method!==before.nascentSoul.thunder.method)unlocks.push(`${thunderMethodNames[method]} · 已研习，用于接雷`);
  const add=(label:string,a:number,b:number)=>{if(b>a)changes.push({label,before:a,after:b,good:true});};
  // Different major realms use different cultivation scales; do not subtract them.
  if(before.realm===after.realm && after.realm<3){
    const cap=(s:State)=>s.realm===0?qiCap(s):s.realm===1?foundationCap(s):goldenCap(s);
    if(cap(after)>cap(before)) unlocks.push(`修行瓶颈已开 · 可积累至 ${cap(after)} 修为（原上限 ${cap(before)}）`);
  }
  add('御器容量',controlCapacity(before.sense),controlCapacity(after.sense));
  add('储物载荷上限',storageProfile(before.itemGrowth).capacity,storageProfile(after.itemGrowth).capacity);
  return {unlocks,changes};
}
