import { lineageCast } from '../lineage';
import type { State } from '../../../world';

export interface PracticeState {
  topic: 'ground'; schema: 2;
  guard: 'none'|'inner'|'outer'|'divided';
  outlet: boolean;
  rack: 'edge'|'inner'|'high';
  debris: boolean;
  soaked: boolean;
  outcome: 'pending'|'sheltered'|'transferred';
}
export const fresh = (step:0|1):PracticeState => ({topic:'ground',schema:2,guard:'none',outlet:false,rack:step===0?'inner':'edge',debris:step===1,soaked:false,outcome:'pending'});
export function valid(x:unknown):x is PracticeState {
  if(!x || typeof x!=='object') return false;
  const v=x as PracticeState;
  return v.topic==='ground' && v.schema===2 && ['none','inner','outer','divided'].includes(v.guard)
    && typeof v.outlet==='boolean' && ['edge','inner','high'].includes(v.rack)
    && typeof v.debris==='boolean' && typeof v.soaked==='boolean'
    && ['pending','sheltered','transferred'].includes(v.outcome)
    && (v.outcome==='pending' || (!v.soaked && (v.outcome==='sheltered' ? v.rack==='inner' && ['inner','divided'].includes(v.guard) : v.rack==='high')));
}
/** Preserve old placements and opened return flow, never infer a completed result. */
export function upgrade(old:unknown,step:0|1):PracticeState {
  if(valid(old)) return {...old};
  const next=fresh(step);
  if(!old || typeof old!=='object') return next;
  const v=old as Record<string,unknown>;
  if(v.topic!=='ground' || v.schema!==undefined) return next;
  if(typeof v.outlet==='boolean') next.outlet=v.outlet;
  if(v.guard==='inner'||v.guard==='outer') next.guard=v.guard;
  // The old completed supply preparation becomes a clear working aisle.
  if(v.supply===2) next.debris=false;
  return next;
}
export const choices:{move:string,label:string}[]=[
  {move:'ground-inner',label:'收阵护住内圈'},
  {move:'ground-outer',label:'沿通道布外护'},
  {move:'ground-divide',label:'运分念诀布阵'},
  {move:'ground-open',label:'打开回流口'},
  {move:'ground-close',label:'关闭回流口'},
  {move:'ground-clear',label:'以丹元震开浮木'},
  {move:'ground-gather',label:'把灵药阵眼收入内圈'},
  {move:'ground-transfer',label:'沿通道移往高台'},
  {move:'ground-dry',label:'收潮运火 · 恢复阵心灵苗'},
  {move:'ground-test',label:'放行试潮 · 看灵药阵眼是否安稳'},
];
export function quote(s:State,move:string) {
  const p=s.goldenStory.practice as unknown as {topic:string;step:0|1;material:unknown}|undefined;
  const current=p?.material;
  const next=valid(current)?{...current}:fresh(p?.step===1?1:0);
  const result={error:'',herbs:0,next,failed:false,passed:false,note:''};
  const reject=(error:string)=>({...result,error});
  if (p && valid(p.material) && p.step === 1 && typeof move === "string" && move.startsWith("ground-cast-")) {
    const cast = lineageCast(s,next);
    if (cast && cast.move === move && cast.next.topic === "ground")
      return { error:cast.error, herbs:cast.herbs, next:cast.next, failed:false, passed:false, note:cast.note };
  }
  if(!p || p.topic!=='ground' || !valid(current) || ![0,1].includes(p.step) || !choices.some(c=>c.move===move))return reject('当前没有这项护阵操作');
  if(next.outcome!=='pending')return reject('灵药阵眼已经安置妥当');
  switch(move){
    case 'ground-inner':
    case 'ground-outer':
    case 'ground-divide': {
      const guard=move==='ground-inner'?'inner':move==='ground-outer'?'outer':'divided';
      if(guard==='divided' && s.spirit.manual!=='learned')return reject('尚未研修分念诀，无法同时维持两处护持');
      if(next.guard===guard)return reject('护阵已在此处，无须重布');
      next.guard=guard;result.note=guard==='inner'?'护阵缩入内圈，圈外的灵药阵眼不在护持之下。':guard==='outer'?'护阵沿移阵通道铺开，灵药阵眼离开内圈时，道路有了遮护。':'两缕神念分别守住灵药阵眼和通道，外场回潮被隔在两处护持之外。';break;
    }
    case 'ground-open':case 'ground-close':
      if(next.outlet===(move==='ground-open'))return reject('回流口已是这个状态');
      next.outlet=move==='ground-open';result.note=next.outlet?'回潮折入外渠，移阵通道水势平缓。':'回潮留在外场；内圈可独立护药，外场移阵须兼顾灵药阵眼和道路。';break;
    case 'ground-clear':
      if(!next.debris)return reject('通道已无浮木');
      next.debris=false;result.note='你运丹元将浮木震出阵外，移阵通道露出来了。';break;
    case 'ground-gather':
      if(next.rack==='inner')return reject('灵药阵眼已在内圈');
      next.rack='inner';result.note='灵药阵眼沿阵纹收入内圈；外场回潮不必经过这条阵纹。';break;
    case 'ground-transfer':
      if(next.rack==='high')return reject('灵药阵眼已在高台');
      if(next.debris)return reject('浮木挡住了灵药阵眼的轮子');
      if(next.guard!=='divided' && !(next.guard==='outer' && next.outlet))return reject('搬运时灵药阵眼暴露在回潮中，当前护持未能遮住这段路');
      next.rack='high';result.note='灵药阵眼沿护持通道移上高台，已离开潮水能抵达的低处。';break;
    case 'ground-dry':
      if(!next.soaked)return reject('阵心灵苗仍干燥，无须运火');
      next.soaked=false;result.note='收回试潮，真火烘干阵心灵苗；灵药阵眼位置、通道和护阵仍按你的布置保留。';break;
    case 'ground-test':
      result.passed=!next.soaked && (next.rack==='high' || (next.rack==='inner' && ['inner','divided'].includes(next.guard)));
      if(result.passed){next.outcome=next.rack==='high'?'transferred':'sheltered';result.note=next.outcome==='sheltered'?'试潮绕过内圈，灵药阵眼留在原地仍然干燥。':'试潮淹过低处，灵药阵眼已在高台，阵心灵苗安然无损。';}
      else {
        result.note=next.soaked ? '上一股潮留下的水还在药叶间。试潮退尽，叶尖仍在滴水。'
          : next.rack==='edge' ? '回潮漫过外沿的阵石，最下层阵心灵苗先湿了。灵药阵眼仍停在低处。'
          : next.guard==='outer' ? '通道上的阵纹亮了，内圈却没有起光。水越过内圈的石边，浸到灵药阵眼下层。'
          : '内圈的阵石没有亮。水从石缘直接漫到灵药阵眼下层。';
        next.soaked=true;
        result.failed=true;
      }
      break;
  }
  return result;
}
export function view(p:{step:0|1;material:unknown}) {
  const v=valid(p.material)?p.material:fresh(p.step);
  return {title:p.step===0?'护阵示范 · 内圈灵药阵眼':'回潮入场 · 护药还是转移',
    clue:'丹元入阵，护住阵心灵苗。可守内圈，也可移阵高台。',
    visual:'灵药阵眼、回流口与移阵通道',status:[`灵药阵眼：${{edge:'外沿',inner:'内圈',high:'高台'}[v.rack]} · ${v.soaked?'阵心灵苗待真火烘干':'阵心灵苗干燥'}`,`护持：${{none:'尚未布阵',inner:'内圈灵药阵眼',outer:'移阵通道',divided:'灵药阵眼与通道同时护持'}[v.guard]}`,`回流：${v.outlet?'流入外渠':'留在外场'} · 通道${v.debris?'被浮木挡住':'畅通'}`,v.outcome==='pending'?'尚未验潮':v.outcome==='sheltered'?'灵药阵眼就地保全':'灵药阵眼已转移保全']};
}
export const solution=(step:0|1):string[]=>step===0?['ground-inner','ground-test']:['ground-open','ground-outer','ground-clear','ground-transfer','ground-test'];
