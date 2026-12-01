import type { State } from '../world';
import { oldSpringReturn, springReturn } from './valley-trial';
import { firstSpringRetry, firstSpringWithdrawal, qiEntryMaxInjury, qiRoutes, qiSites } from './content';
import { qiEntryMedicineHerbs, qiEntryRouteError } from './entry';
import { passageHerbs } from './passage';

function firstSpringNext(s: State) {
  const site = qiSites[0];
  if (s.injury > qiEntryMaxInjury)
    return `先到「洞府修行」养伤，伤势降到 ${qiEntryMaxInjury} 或更低才能入谷。`;
  if (!s.journey.main) return '先到「功法」装配一门主修功法，再进谷。';
  if (s.stones < site.fee)
    return `还差灵石${site.fee - s.stones}。先到「洞府修行」劳作筹盘缠。`;

  const alternatives = (['sword', 'array'] as const).filter(route => !qiEntryRouteError(s, route));
  const medicineReady = !qiEntryRouteError(s, 'medicine');
  if (!medicineReady && !alternatives.length)
    return `可先到「洞府修行」采药，补齐药理护身还差的 ${qiEntryMedicineHerbs - s.herbs} 株灵草。`;

  const routes = medicineReady ? ['medicine' as const, ...alternatives] : alternatives;
  const names = routes.map(route => `「${qiRoutes[route].name}」`).join('或');
  const enter = `可回到「${site.name}」选择入谷方式。可用${names}。`;
  const entryHerbs = alternatives.length ? 0 : qiEntryMedicineHerbs;
  const crossing = `给逆流处的「草药护脉」另留 ${passageHerbs} 株灵草。`;
  if (s.herbs < entryHerbs + passageHerbs)
    return `${enter}想用草药过逆流，可到「洞府修行」采药，${crossing}`;
  return `${enter}想用草药过逆流，可${crossing}`;
}

/** Read only an explicit return from the current expedition, never infer one from injury. */
export function qiReturnFeedback(s:State){
 const q=s.qiJourney,site=qiSites[q.gates];
 if(s.realm!==0||s.status!=='alive'||q.node||q.duel||q.essence||!site)return null;
 const trialLoss=q.last.endsWith(springReturn.loss)||q.last.endsWith(oldSpringReturn.loss);
 if(trialLoss||q.last===springReturn.withdraw||q.last===oldSpringReturn.withdraw){
  const guidance='再试需一月。想循水取草，可重新辨水；想投药引，可带两株灵草。';
  return {kind:trialLoss?'loss' as const:'withdraw' as const,speaker:'许照岚',title:trialLoss?'从药泉败退':'收势退出药泉',
   speechTurns:[trialLoss?'“伤口让我看看。歇过这一阵再下水也来得及。”':'“前面的路你已经走通了。再下水时，留意脚边的水往哪边流。”',guidance],guidance};
 }
 let kind:'loss'|'withdraw'|undefined;
 let firstSpring=false;
 for(const entry of s.log){
  const text=entry.text;
  // A newer departure or completion supersedes every older return.
  if(qiSites.some(candidate=>text===candidate.intro)||text.includes('瓶颈已开')||text.includes(`取得${site.material}`))break;
  if(q.gates===0&&text===firstSpringWithdrawal){kind='withdraw';firstSpring=true;break;}
  if(text==='撤回山下。已用补给不返还，已炼化的成果保留；准备后可再来。'){kind='withdraw';break;}
  if(text.endsWith('败退，伤势 +1。静养后可筹备重试；修为与已炼化成果保留。')){
   const opening=text.split('。',1)[0]?.split('，').at(-1);
   if(site.enemies.some(enemy=>opening?.startsWith(`${enemy.name}气势`))){kind='loss';firstSpring=q.gates===0;}
   break;
  }
 }
 if(!kind)return null;
 const speaker=q.gates===1?'裴铸':'许照岚';
 const recovery=kind==='loss'?(s.injury?`“回来就好。眼下伤势${s.injury}，先静养或用回春散；这次没带回主材，修为和已经炼化的根基还在。”`:'“伤已经平复了。这次没带回主材，也没白走从前的路。把行装点清，再决定何时进山。”'):
  firstSpring?'“你走石径回来的？伤势没加重，行前练好的本领还在。缺什么，就在山下补齐再走。”':'“肯在险处收势，是给自己留下一次再来的机会。这趟没有新增伤势；已经用掉的补给要重新备。”';
 const herbs=q.route==='medicine'?4:0;
 const shortages=[s.stones<site.fee?`还差灵石${site.fee-s.stones}`:'',herbs&&s.herbs<herbs?`还差灵草${herbs-s.herbs}`:''].filter(Boolean);
 const cost=`再进${site.name}耗时一月、灵石${site.fee}${firstSpring ? `。若选「药理护身」需灵草 ${qiEntryMedicineHerbs}` : herbs?'；沿药理护身还需灵草4':''}。`;
 const missingStones=Math.max(0,site.fee-s.stones),missingHerbs=Math.max(0,herbs-s.herbs);
 const purchaseGap=missingHerbs?Math.max(0,site.fee+8-s.stones):0;
 const supplyHint=missingHerbs
  ? purchaseGap ? `可自行采药；若买一份灵草4需8灵石，连同入山费用还差灵石${purchaseGap}，可劳作筹齐。` : '可自行采药，或在坊市花8灵石买灵草4；现有灵石够购药并再次入山。'
  : missingStones ? '可先劳作筹齐入山费用。' : '';
 const next=firstSpring ? firstSpringNext(s) : shortages.length
  ? `${shortages.join('、')}。${supplyHint}` : '本次入山所需已备齐；可以再看功法与行装，也可以现在出发。';
 const guidance=`${cost}${firstSpring ? firstSpringRetry : ''}${next}`;
 return {kind,speaker,title:kind==='loss'?`从${site.name}败退`:'主动撤回山下',speechTurns:[recovery,`“${guidance}回春散能养伤，不能在交锋中补回气势。”`],guidance};
}
