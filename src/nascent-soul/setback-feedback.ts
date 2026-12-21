import type { State } from '../world';
import { nascentQuote } from './rules';
import { materialStock, materialPrice, materialNames } from '../economy/realm';
import { formatStones } from '../economy';
import { lizhaoQuote } from '../lizhao/rules';
import { nascentRetryTiming } from './recovery-guidance';
const monthly='此番行事耗时一月，寿元随之流逝。';
/** Exact duration is shown only when the complete monthly log segment survives. */
function spentMonths(s:State, failure:number):number|null {
 let months=0,begin=false;
 for(let i=failure+1;i<s.log.length;i++){
  const text=s.log[i]!.text;
  if(text===monthly){months++;continue;}
  if(!begin && (/^你(?:展开护体(?:承雷)?|迎着雷隙破开雷脉|迎雷出手|凝神辨势(?:，将雷流导向空台)?)：/.test(text) || text.startsWith('身神相合，未稳的婴形')))continue;
  if(!begin && /^(化丹归元|守识凝形|内外相合)：丹元余/.test(text))continue;
  if(!begin && text.startsWith('化婴丹已服下。')){begin=true;continue;}
  return begin&&months>0?months:null;
 }
 return null;
}

export function nascentRetryRoute(s: State) {
 const { pills } = s.nascentSoul;
 const { restMonths, minimum, error } = nascentRetryTiming(s);
 const medicine = pills ? `已有化婴丹${pills}枚。` : '';
 if (error) return `${medicine}${error}`;
 const rest = restMonths ? `先在「灵地与护持」免费静养${restMonths}月，直至伤愈。` : '';
 if (!pills) return `${rest}到「丹炉与药匣」查看补炼所需。备齐新丹后，余寿仍须至少${minimum}月才可叩关。`;
 const recovered = { ...s, month: s.month + restMonths, age: s.age + restMonths, injury: 0 };
 const blocked = nascentQuote(recovered, { kind: 'begin' }).error;
 return `${rest}${medicine}${blocked || '可在「灵地与护持」重新叩关。'}`;
}

export function nascentSetbackFeedback(s:State){
 const n=s.nascentSoul;
 if(s.status!=='alive'||s.realm!==2||n.attempt||n.thunder.battle)return null;
 let failure=-1;
 let kind: 'channeling' | 'withdraw' | 'thunderTimeout' | 'lifeWard' = 'channeling';
 for(let i=0;i<s.log.length;i++){
  const text=s.log[i]!.text;
  if(text.startsWith('化婴丹已服下。')||text.startsWith('身神相合，未稳的婴形'))return null;
  if(text.startsWith('身神未能相合，本次凝婴中止。')){failure=i;break;}
  if(text.startsWith('寿契燃尽，')){failure=i;kind='lifeWard';break;}
  if(text.startsWith('你散去雷台上的护体真元，沿石阶退回静室')){failure=i;kind='withdraw';break;}
  if(/^第[123]重「[^」]+」十二合未能化去，你趁气势尚存散功退回静室。/.test(text)){failure=i;kind='thunderTimeout';break;}
 }
 if(failure<0)return null;
 const months=spentMonths(s,failure),brew=nascentQuote(s,{kind:'brew',method:s.study>=4?'self':'commission',fire:'steady'}),materialCount=brew.materialCount??0,missing=Math.max(0,materialCount-materialStock(s,2));
 const preparation=[`金丹修为 ${s.outerSea.cultivation} 保留`,n.trialWon?'六印考验已过':'',n.thunder.practiced?'试雷记录仍在':'',n.land!=='none'?'灵地已备':'',n.protection!=='none'?'护持已备':''].filter(Boolean).join(' · ');
 const retryError = nascentRetryTiming(s).error;
 const recovery=retryError || (s.injury?`当前伤势${s.injury}；可免费静养，每月减伤1。`:'伤势已平复；不必为上次失稳继续养伤。');
 const supply:string[]=[];
 if(retryError) supply.push(n.pills ? `药匣现有化婴丹${n.pills}枚。` : '药匣暂无化婴丹。');
 else if(n.pills) supply.push(`药匣现有化婴丹${n.pills}枚；重试仍会服用一枚，不退回上次用丹。`);
 else {
  supply.push('药匣暂无化婴丹，须重新备丹；普通灵草不能替代凝露灵草。');
  if(!n.marrow){const q=nascentQuote(s,{kind:'renewMarrow'});supply.push(`主药缺1份：沿已开归潮药床轮采，${q.months}月、灵石${formatStones(q.stones)}。`);}
  else supply.push(`归潮主药现有${n.marrow}份。`);
  if(!s.lizhao.reagent){const q=lizhaoQuote(s,{kind:'resupply'});supply.push(`辅药缺1份：回离照港循已开药路轮取，${q.months}月、灵石${formatStones(q.stones)}、普通灵草${q.herbs}；往返另计。`);}
  else supply.push(`离照辅药现有${s.lizhao.reagent}份。`);
  supply.push(`${materialNames[2]}现有${materialStock(s,2)}，本炉需${materialCount}${missing?`，缺${missing}份，可采药或在炉房购买（每份灵石${formatStones(materialPrice(2))}）`:''}。`);
  supply.push(`${s.study>=4?'稳火自炼':'委托炼丹'}需${brew.months}月、灵石${formatStones(brew.stones)}，消耗主药与辅药各1；当前灵石${formatStones(s.stones)}。`);
 }
 const title = kind === 'lifeWard' ? '寿契燃尽，保命退关' : kind === 'withdraw' ? '退劫归静室' : kind === 'thunderTimeout' ? '雷势未散，伤退静室' : n.pills ? '新丹已备，再看行功配合' : s.injury ? '此番失稳，先安定气息' : '气息已稳，重新备丹';
 const history = kind === 'channeling'
  ? `上次行功服用的化婴丹不返还；${months!==null?`该次已耗${months}个月，`:'该次已耗年月不返还，'}未结婴。`
  : `本次服用的化婴丹已耗${months!==null?`，行功耗时${months}个月`:'，已用年月不返还'}。`;
 const exchange=s.log[failure+1]?.text ?? '';
 const cause=kind==='channeling' ? exchange.match(/^(?:化丹归元|守识凝形|内外相合)：丹元余\d+，心神余\d+，稳定余\d+。(.+)/)?.[1]
  : kind==='thunderTimeout' ? exchange.match(/^(.+?)削去雷势/)?.[1]?.replace(/^你[^：]+：/, '').trim() : undefined;
 return {title,months,history,cause,preparation,recovery,supply};
}
export type NascentSetback = NonNullable<ReturnType<typeof nascentSetbackFeedback>>;
