import { herbBundle } from "../economy/prices";
import { canGather } from "../techniques";
import type { State } from '../world';
import { oldSpringReturn, springReturn } from './valley-trial';
import { firstSpringWithdrawal, qiEntryMaxInjury, qiRoutes, qiSites, surveyStones } from './content';
import { springBankArrival, springRetryText, qiEntryMedicineHerbs, qiEntryRouteError } from './entry';
import { passageHerbs } from './passage';
import { springSurvey } from './spring-survey';

export interface SpringRetry {
  title: string;
  hint: string;
  guidance: string;
  activity?: 'work' | 'gather';
}

function firstSpringNext(s: State): Omit<SpringRetry, 'title'> {
  const site = qiSites[0];
  if (s.injury > qiEntryMaxInjury) return {
    hint: `伤势降到 ${qiEntryMaxInjury} 或更低才能入谷。`,
    guidance: `先到「洞府修行」养伤，伤势降到 ${qiEntryMaxInjury} 或更低才能入谷。`,
  };
  if (!s.journey.main) {
    const hint = '先到「功法」装配一门主修功法，再进谷。';
    return { hint, guidance: hint };
  }
  if (s.stones < site.fee) return {
    hint: `入谷还差灵石 ${site.fee - s.stones}。`,
    guidance: `还差灵石${site.fee - s.stones}。先到「洞府修行」劳作筹盘缠。`,
    activity: 'work',
  };

  const gather = canGather(s);
  const supplies = gather ? '到「洞府修行」采药' : `到坊市摊位用 ${herbBundle.cost.stones} 灵石买 ${herbBundle.reward.herbs} 株灵草`;
  const alternatives = (['sword', 'array'] as const).filter(route => !qiEntryRouteError(s, route));
  const medicineReady = !qiEntryRouteError(s, 'medicine');
  if (!medicineReady && !alternatives.length) return {
    hint: `药理护身还差 ${qiEntryMedicineHerbs - s.herbs} 株灵草。`,
    guidance: `可先${supplies}，补齐药理护身还差的 ${qiEntryMedicineHerbs - s.herbs} 株灵草。`,
    activity: gather ? 'gather' : undefined,
  };

  const routes = medicineReady ? ['medicine' as const, ...alternatives] : alternatives;
  const names = routes.map(route => `「${qiRoutes[route].name}」`).join('或');
  const enter = `可回到「${site.name}」选择入谷方式。可用${names}。`;
  const entryHerbs = alternatives.length ? 0 : qiEntryMedicineHerbs;
  const crossing = `给逆流处的「草药护脉」另留 ${passageHerbs} 株灵草。`;
  const short = s.herbs < entryHerbs + passageHerbs;
  return {
    hint: `可用${names}。${short ? `若想用草药过逆流，可另备 ${passageHerbs} 株。` : ''}`,
    guidance: `${enter}想用草药过逆流，可${short ? supplies + '，' : ''}${crossing}`,
    activity: short && gather ? 'gather' : undefined,
  };
}

/** Read only an explicit return from the current expedition, never infer one from injury. */
export function qiReturnFeedback(s:State){
 const q=s.qiJourney,site=qiSites[q.gates];
 if(s.realm!==0||s.status!=='alive'||q.node||q.duel||q.essence||!site)return null;
 const trialLoss=q.last.endsWith(springReturn.loss)||q.last.endsWith(oldSpringReturn.loss);
 if(trialLoss||q.last===springReturn.withdraw||q.last===oldSpringReturn.withdraw){
  const guidance='再试需一月。想循水取草，可重新辨水；想投药引，可带两株灵草。';
  return {kind:trialLoss?'loss' as const:'withdraw' as const,speaker:'许照岚',title:trialLoss?'从药泉败退':'收势退出药泉',
   speechTurns:[trialLoss
    ? (s.injury ? '回来就好。把篓放下，伤口让我看看。' : '伤处还疼么？来，先喝口水。')
    : '回来就好，先把药篓放下。回头若还想去，沿岸听听那道回水。'],guidance};
 }
 let kind:'loss'|'withdraw'|undefined;
 let firstSpring=false;
 let opponent: string | undefined;
 for(const entry of s.log){
  const text=entry.text;
  // A newer departure or completion supersedes every older return.
  if(text === springBankArrival || qiSites.some(candidate=>text===candidate.intro)||text.includes('瓶颈已开')||text.includes(`取得${site.material}`))break;
  if(q.gates===0&&text===firstSpringWithdrawal){kind='withdraw';firstSpring=true;break;}
  if(text==='撤回山下。已用补给不返还，已炼化的成果保留；准备后可再来。'){kind='withdraw';break;}
  if(text.endsWith('败退，伤势 +1。静养后可筹备重试；修为与已炼化成果保留。')){
   const opening=text.split('。',1)[0]?.split('，').at(-1);
   opponent = site.enemies.find(enemy=>opening?.startsWith(`${enemy.name}气势`))?.name;
   if(opponent){kind='loss';firstSpring=q.gates===0;}
   break;
  }
 }
 if(!kind)return null;
 const speaker=q.gates===1?'裴铸':'许照岚';
 const recovery = speaker === '裴铸'
  ? (kind === 'loss'
    ? (s.injury ? '先别使劲。把护腕松开，手还疼么？凳子在你脚边。' : '伤可好透了？来，空手攥个拳我瞧瞧。')
    : '器先平放，别急着拆，烫手！来炉边喝盏茶，等它凉透。')
  : (kind === 'loss'
    ? (s.injury ? '哎，别弯腰！我来接篓子。伤在哪儿了，给我瞧瞧？' : '走这几步还疼不疼？歇会儿吧，泉水我给你留着呢。')
    : '你走石径回来的？再坐一会儿吧，水还温着。');
 const herbs=q.route==='medicine'?4:0;
 const shortages=[s.stones<site.fee?`还差灵石${site.fee-s.stones}`:'',herbs&&s.herbs<herbs?`还差灵草${herbs-s.herbs}`:''].filter(Boolean);
 const cost=`再进${site.name}耗时一月、灵石${site.fee}${firstSpring ? `。若选「药理护身」需灵草 ${qiEntryMedicineHerbs}` : herbs?'；沿药理护身还需灵草4':''}。`;
 const missingStones=Math.max(0,site.fee-s.stones),missingHerbs=Math.max(0,herbs-s.herbs);
 const purchaseGap=missingHerbs?Math.max(0,site.fee+8-s.stones):0;
 const survey=(missingStones || purchaseGap) && springSurvey(s);
 const funding=survey && s.herbs >= survey.herbs
  ? `可去「山下委托」找郁青踏勘补图，得灵石 ${surveyStones}，不耗月，仅此一次。`
  : '可先劳作筹齐费用。';
 const supplyHint=missingHerbs
  ? purchaseGap ? `可自行采药；若买一份灵草4需8灵石，连同入山费用还差灵石${purchaseGap}。${funding}` : '可自行采药，或在坊市花8灵石买灵草4；现有灵石够购药并再次入山。'
  : missingStones ? funding : '';
 const spring = firstSpring ? {
   title: `${opponent ? `败于${opponent}` : '主动撤回 · 未添伤势'} · 当前伤势 ${s.injury}`,
   ...firstSpringNext(s),
 } : undefined;
 const next=spring ? spring.guidance : shortages.length
  ? `${shortages.join('、')}。${supplyHint}` : '本次入山所需已备齐；可以再看功法与行装，也可以现在出发。';
 const outcome = kind === 'loss' ? `当前伤势 ${s.injury}。本次未取得${site.material}，修为与已炼化成果保留。`
  : '撤回未新增伤势，已用补给不返还。';
 const guidance=`${outcome}${cost}${firstSpring ? springRetryText(s) : ''}${next}回春散用于养伤，交锋中不能补回气势。`;
 return {kind,speaker,title:kind==='loss'?`从${site.name}败退`:'主动撤回山下',speechTurns:[recovery],guidance,spring};
}
