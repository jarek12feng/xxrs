import type { State } from '../world';
import { lizhaoRecoveryWasTimeout } from './recovery-cause';
/** Recent recovery is reconstructed from explicit retained logs, never invented for old saves. */
export function lizhaoSetbackFeedback(s: State) {
 const l=s.lizhao,timeout=lizhaoRecoveryWasTimeout(s);
 if(s.status!=='alive'||l.duel)return null;
 if(l.recovery){
  const missing=Math.max(0,2-s.herbs);
  return {title:timeout?'交锋超时，先养丹元':'先排残毒，再定去路',speech:[
   timeout?'十八合没能结束交锋，好在你还守得住退路。丹元已经耗损，先调息复养；先前成果都还在。':'先把药囊放下。残毒还没排清，这趟没有取到新的成果；已开通路和原有药材都还在。',
   `你现在伤势${s.injury}。在港口调息三个月，需灵草2，${timeout?'按排毒同等疗程修复耗损、减轻伤势2':'能清除残毒、减轻伤势2'}。${missing?`随身只有${s.herbs}草，还缺${missing}草；可先回古渡采药或购药。`:timeout?'复养用的灵草已经够，先安顿下来。':'排毒用的灵草已经够，先在药囊与静养处安顿下来。'}`,
  ],detail:`当前伤势 ${s.injury} · 灵草 ${s.herbs} / 2 · 调息三月，不收灵石。${missing?'材料未齐，可以先回古渡筹备。':'调息后再判断是否继续，先前行装保留。'}`};
 }
 let recovered=false;
 for(const entry of s.log){
  const t=entry.text;
  const withdrawn=t.startsWith('你从定性药池收势回港')?'inner':t.startsWith('你从分潮石道收势回港')?'outer':t.startsWith('你从伏潮湾收势回港')?'han':null;
  if(withdrawn){
   if(withdrawn==='han'&&['settled','exposed','repelled','killed','bypassed'].includes(l.pursuit))return null;
   const where=withdrawn==='inner'?'定性药池':withdrawn==='outer'?'分潮石道':'伏潮湾';
   return {title:'收势归港，退路还在',speech:[
    `从${where}撤回来也好，先看清下一步。这次没有新增伤势，已经花去的年月和费用不会退回。`,
    withdrawn==='inner'?'这趟还没取到定性辅药。外层通路和行装都还在，准备好便能直抵内层；别把未取到的药记进匣里。':withdrawn==='outer'?'分潮禁阵还没打通，先前备的行装留着。你可以再试，也可以沿航路回古渡。':'雇契还没了结。先前设伏或同行安排已散，可以重新应对，也可以赔偿或另寻绕行的航路。',
   ],detail:`当前伤势 ${s.injury} · 本次主动撤回，不发新战利品。${withdrawn==='inner'?'外层已开，内层辅药未取。':withdrawn==='outer'?'外层仍待打通。':'追索待议，重新赴约需重新准备。'}`};
  }
  if(t.startsWith('韩砺舟横刀起势。')||t.includes('已起势。最多十八合')||t.startsWith('你沿预留退路回港')||t.startsWith('分潮禁阵已稳')||t.startsWith('你稳住药性，将两份定性辅药'))return null;
  if(t.startsWith('三个月调息排毒，伤势减轻2。')||t.startsWith('三个月调息复养，丹元耗损已修复'))recovered=true;
  if(t.startsWith('你循退路回港，伤势 +2，需排出残毒。')||t.startsWith('十八合未破阵')||t.startsWith('十八合未分胜负')){
   if(!recovered)return null;
   return {title:s.injury>1?'调息已成，伤势还需养稳':timeout?'丹元已稳，旧路仍在':'残毒已清，旧路仍在',speech:[
    timeout?'药碗放在原处就好，丹元耗损已经修复。先前备的行装和认过的路都留着，不必重新交一份。':'药碗放在原处就好，残毒已经排清。先前备的行装和认过的路都留着，不必重新交一份。',
    s.injury>1?`眼下伤势${s.injury}，先养到不超过1再入境。`:'气息稳了。要再进石道，先看清毒潮再动手；要暂缓，就在港口歇一歇。',
   ],detail:`当前伤势 ${s.injury} · ${timeout?'丹元已复':'残毒已清'}；此时没有新增战利品。${s.injury>1?'仍需继续养伤。':'可以循已备行装重试，也可沿航路离开。'}`};
  }
 }
 return null;
}
