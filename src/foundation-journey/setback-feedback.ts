import { recordedRescueLine, rescueReturn, type RescueLine } from "./rescue-line";
import { recordedFoundationRound } from "./battle-record";
import type { State } from '../world';
import { challenges } from './content';
import { monthlyWorkIncome } from '../preparation-rates';
import type { BattleId } from './state';
import { snowHands } from './snow-reunion';
/** Recover a recorded battle segment only; missing old history never invents a defeat. */
export function foundationSetback(s: State) {
 const q=s.foundationJourney;
 if(q.duel || s.secretPact.site!=='away' || !['snow','frontier'].includes(q.location))return;
 const ids:BattleId[]=q.location==='snow'?['snow','deer']:['frontier','rescue'];
 let outcome:'loss'|'withdraw'|undefined;
 let line: RescueLine = 'slack';
 for(const entry of s.log){
  if(entry.text.includes('行前一月、灵石 −')){
   const id=ids.find(id=>entry.text.startsWith(challenges[id].purpose+' 行前一月、') ||
     (id === 'snow' && entry.text.startsWith('雪从两道门间卷来，主门后的阵石已被压碎，西门绳槽却仍完整。季衡握住旧闸杆')));
   if(id){
    if(!outcome || q.won.includes(id))return;
    const snow=q.location==='snow', cost=id==='frontier'&&q.growth.routes.frontier.choice==='careful'?0:challenges[id].cost;
    const funds=Math.max(0,cost-s.stones);
    const speaker=snow?snowHands(s).healer:id==='frontier'&&q.rescue<2?'陶泊':'程砚';
    const returned = id === 'rescue' ? rescueReturn(s, line) : undefined;
    const scene=id==='deer'
     ? speaker+'在缓坡边压稳归绳，鹿群重新占住雪脊，寒髓还没有取出。'+(q.sides.snow.step===3?'旧门已有的决定与记录仍保留，采髓失手没有抹去那一程。':'护寒整备与选过的采髓路线仍然有效。')
     : id==='snow'?speaker+'守在避风石旁，将回程的绳头重新压稳。旧门的残阵试炼还未完成，旧记录仍放在干燥处。'
     : id==='frontier'?`${speaker}将外缘的断绳重新系稳，踏罡彪仍守着裂谷落点。`+(q.rescue===2?'第一批补给尚未穿过外阵，已经核实的信号仍在图上。':'归元阵髓尚未取到，先前标记的外缘路线仍可辨认。')
     :returned?.scene ?? '';
    const speech=id==='deer'
     ? outcome==='withdraw'?'在鹿群前收住脚是对的，没添伤。看清脚下的实地再进，寒髓还在雪脊下面。':s.injury>0?'先把伤养好。鹿群正面的寒壳还在；再进时看看它们把哪处落脚点让出来。':'气息顺了。鹿群还占着雪脊，辨清它们让出的实地，再换招试试。'
     : id==='snow'?outcome==='withdraw'?'这回退得及时，没有添伤。绳头还在你手里，备好下一趟的盘缠再试。':s.injury>0?'先坐下，把气喘匀。旧门还在，伤没养好，不必抢着再进风口。':'气息已经顺了。上回在哪道阵口失了脚，记住那里，再选怎么走。'
     : id==='frontier'?outcome==='withdraw'?'收住脚是对的，外缘还没站稳，别急着跨过裂谷。先找踏罡彪借力的支点。':s.injury>0?'先在外侧养伤。踏罡彪还占着落点，别急着拿身子去撞；看看它从哪块岩壁借力。':'伤好了，外缘的路标也还在。先辨清踏罡彪借力的支点，再找落脚的空隙。'
     :returned?.speech ?? '';
    return {
     battle:id, outcome, speaker, rescueLine:returned ? line : undefined,
     title:outcome==='loss'?(s.injury>0?'退路还在，先养好伤':'退路还在，可以再作准备'):'已按退路撤回',
     scene, speech,
     recovery:[s.injury>0?`当前伤势 ${s.injury}；免费静养 ${s.injury} 月可养清。`:'当前没有伤势，无需为这次回看再疗伤。',funds>0?`再入需灵石 ${cost}，现有 ${s.stones}；劳作一月可得 ${monthlyWorkIncome(s)} 灵石。`:`盘缠已够本场灵石 ${cost}，可以调整功法后重试。`,s.herbs===0?'行囊已无灵草，长春不能耗草回春；可购草补给，也可凭换招应战。':''].filter(Boolean).join(' '),
     kept:'已用月份和补给不退；这次未领取胜奖。已得传承、线索与已完成的小关保留。',
    };
   }
   outcome=undefined;
   line='slack';
  } else if(!outcome && entry.text.includes('本场败退，伤势 +2') && recordedFoundationRound(entry.text))outcome='loss';
  else if(!outcome && entry.text.startsWith('你按原定退路撤回，没有新增伤势'))outcome='withdraw';
  // A missed tell can prefix the round even when the rope sequence succeeded.
  if(outcome && line!=='answered' && recordedFoundationRound(entry.text)){
   const found=recordedRescueLine(entry.text);
   if(found!=='slack')line=found;
  }
 }
}
