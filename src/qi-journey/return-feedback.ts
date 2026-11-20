import type { State } from '../world';
import { springReturn } from './valley-trial';
import { qiSites } from './content';

/** Read only an explicit return from the current expedition, never infer one from injury. */
export function qiReturnFeedback(s:State){
 const q=s.qiJourney,site=qiSites[q.gates];
 if(s.realm!==0||s.status!=='alive'||q.node||q.duel||q.essence||!site)return null;
 if(q.last.endsWith(springReturn.loss)||q.last===springReturn.withdraw){
  const lost=q.last.endsWith(springReturn.loss);
  const guidance='再走一趟药谷需一月。若想用药引，可带两株灵草。';
  return {kind:lost?'loss' as const:'withdraw' as const,speaker:'许照岚',title:lost?'从药泉败退':'收势退出药泉',
   speechTurns:[lost?'“伤口让我看看。歇过这一阵再下水也来得及。”':'“人回来了就好。上回你认过的泉眼，还找得到吧？”',guidance],guidance};
 }
 let kind:'loss'|'withdraw'|undefined;
 for(const entry of s.log){
  const text=entry.text;
  // A newer departure or completion supersedes every older return.
  if(qiSites.some(candidate=>text===candidate.intro)||text.includes('瓶颈已开')||text.includes(`取得${site.material}`))break;
  if(text==='撤回山下。已用补给不返还，已炼化的成果保留；准备后可再来。'){kind='withdraw';break;}
  if(text.endsWith('败退，伤势 +1。静养后可筹备重试；修为与已炼化成果保留。')){
   if(site.enemies.some(enemy=>text.startsWith(`${enemy.name}气势`)))kind='loss';
   break;
  }
 }
 if(!kind)return null;
 const speaker=q.gates===1?'裴铸':'许照岚';
 const recovery=kind==='loss'?(s.injury?`“回来就好。眼下伤势${s.injury}，先静养或用回春散；这次没带回主材，修为和已经炼化的根基还在。”`:'“伤已经平复了。这次没带回主材，也没白走从前的路。把行装点清，再决定何时进山。”'):'“肯在险处收势，是给自己留下一次再来的机会。这趟没有新增伤势；已经用掉的补给要重新备。”';
 const herbs=q.route==='medicine'?4:0;
 const shortages=[s.stones<site.fee?`还差灵石${site.fee-s.stones}`:'',herbs&&s.herbs<herbs?`还差灵草${herbs-s.herbs}`:''].filter(Boolean);
 const cost=`再进${site.name}耗时一月、灵石${site.fee}${herbs?'；沿药理护身还需灵草4':''}。`;
 const missingStones=Math.max(0,site.fee-s.stones),missingHerbs=Math.max(0,herbs-s.herbs);
 const purchaseGap=missingHerbs?Math.max(0,site.fee+8-s.stones):0;
 const supplyHint=missingHerbs
  ? purchaseGap ? `可自行采药；若买一份灵草4需8灵石，连同入山费用还差灵石${purchaseGap}，可劳作筹齐。` : '可自行采药，或在坊市花8灵石买灵草4；现有灵石够购药并再次入山。'
  : missingStones ? '可先劳作筹齐入山费用。' : '';
 const next=shortages.length?`${shortages.join('、')}。${supplyHint}`:'本次入山所需已备齐；可以再看功法与行装，也可以现在出发。';
 return {kind,speaker,title:kind==='loss'?`从${site.name}败退`:'主动撤回山下',speechTurns:[recovery,`“${cost}${next}回春散能养伤，不能在交锋中补回气势。”`],guidance:`${cost}${next}`};
}
