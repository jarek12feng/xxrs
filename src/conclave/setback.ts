import type {State} from '../world';
import {rivals,wardens} from './content';
import {conclaveCalendar} from './calendar';
import {conclaveQuote} from './rules';
type Kind='contest'|'tournament'|'vault';
const loss='你败退离场，伤势 +2。此前入境胜绩、秘境所历与未用尽的行装仍在；';
const withdrawn='你循来路撤回，不新增伤势；已有胜绩、秘境所历与行装仍在。';
function opening(text:string):Kind|undefined{
 if(/^第\d+届大比第\d+轮，/.test(text))return 'tournament';
 if(rivals.some(r=>text.startsWith(`${r.name}与你交锋。`)))return 'contest';
 if(wardens.some(r=>text.startsWith(`${r.name}与你交锋。`))||text.startsWith('定神珠映出深处阵纹')||text.startsWith('三宗验过会谷胜绩，打开潮门'))return 'vault';
}
function completed(text:string){return text.startsWith('顾沧遥收印认负')||text.startsWith('纪闻霜收剑。两场胜绩')||text.startsWith('你拆开程砚舟的阵势')||text.startsWith('你取得定神珠，修为')||text.startsWith('照神阵枢平息')||text.startsWith('三轮全胜，你夺得')||/收势认负。第\d+届已胜/.test(text);}
/** Saved log evidence only: injuries and ranks alone never manufacture a past defeat. */
export function conclaveSetback(s:State){
 const c=s.conclave;
 if(s.realm!==2||s.status!=='alive'||c.duel||c.location==='vault')return null;
 let kind:Kind|undefined,outcome:'loss'|'withdraw'='loss',record='';
 for(let i=0;i<s.log.length;i++){
  const text=s.log[i]!.text;
  if(opening(text)||completed(text))break;
  const lost=text.startsWith(loss)||text.startsWith('本届大比败退，须等下届再报名。'+loss);
  const withdrew=text===withdrawn||text==='你已退出本届大比，须等下届再报名。'+withdrawn||text==='你主动退出本届大比，不添伤势；下届可再报名，已有入境资格保留。'||text==='你主动退出本届大比，不添伤势；下届可再报名，已有入境胜绩与资格进度保留。';
  if(!lost&&!withdrew)continue;
  outcome=lost?'loss':'withdraw';record=text;
  if(text.includes('本届大比'))kind='tournament';
  else for(let j=i+1;j<s.log.length;j++){
   const older=s.log[j]!.text;if(completed(older))break;
   kind=opening(older);if(kind)break;
  }
  break;
 }
 if(!kind)return null;
 const recovery=s.injury>1?`当前伤势${s.injury}，先在歇脚处静养或用回春散，养至1或以下再交锋。`:s.injury?`当前伤势${s.injury}，已符合交锋的伤势要求，也可继续静养。`:'当前没有伤势，可以重新点验行装。';
 let kept=`入境胜绩${Math.min(c.wins,2)}/2、已探秘境${c.depth}/2仍在${c.depth&&c.attuned?'；定神珠及温养成果也保留':''}。`;
 let title='',guidance='',gu='',ye='';
 if(kind==='contest'){
  const remaining=Math.max(0,c.retryAt-s.month);
  title=outcome==='loss'?'入境考核失利':'主动撤下考核台';
  guidance=remaining?`还需调息${remaining}月，可在歇脚处候至可再登台。`:'调息期限已过，可回斗法台继续入境考核。';
  if(outcome==='withdraw'&&!remaining)guidance='主动收势没有新增调息期限；备好后可回斗法台。';
  kept+='此前所得报酬保留，本场未获胜赏。再试无需额外演练。';
  gu=outcome==='loss'?'看你下台时，我想起自己头回在堤口叫浪掀翻，也是一声不吭。来，坐我这儿。':'我倒喜欢你收手那一下。守堤也得有人肯先喊一声退。';
  ye=outcome==='loss'?'台边看得清些。你记得哪一招最难接？说给我听，我拿石子摆给你看。':'方才顾道友还盯着台心，我已经看见你望台阶了。那时你在想什么？';
 }else if(kind==='tournament'){
  const cal=conclaveCalendar(s),wait=cal.waitMeeting;
  title=`第${c.tournament.edition}届大比${outcome==='loss'?'败退':'退赛'}`;
  guidance=!cal.registrationError?'新的会期已经开放，可重新报名。':wait?`原届不能重报；下一可报名会期还需${Math.max(0,wait.openAt-s.month)}月，候会照常消耗寿元。`:'本届不能重新报名。';
  const retry=Math.max(0,c.retryAt-s.month);
  if(c.wins<2)guidance+=retry?`入境考核另需调息${retry}月，之后可续已有胜绩。`:'常设入境考核仍可继续，不必等下一届争冠。';
  else guidance+='两胜入境资格已经取得，可继续归潮之行。';
  kept+=`第${c.tournament.edition}届已胜${c.tournament.wins}轮，未获魁首奖。`;
  gu=outcome==='loss'?'台上的事，谁站上去谁才晓得。你要是还惦记着那一合，我陪你拆拆。':'他们还伸长了脖子等你上台呢。我给你留了个清静位子，过来坐。';
  ye=outcome==='loss'?'散场时我听见好几个人争论你的招式。各人站的方位不同，我想先听你自己说。':'台下人声太杂，我的图摊不开。你既然退了席，肯陪我去廊下看看么？';
 }else{
  title=outcome==='loss'?'归潮秘境败退':'主动撤出归潮';
  const months=conclaveQuote(s,{kind:'enter'}).months;
  guidance=c.supplies?`未用尽的行装仍在，不用重新备装。从入口再进，路程${months}月，直接挑战尚未通过的一层；没有半年候期。`:'请在归潮入口查看当前行装报价，再决定出发。';
  kept+='未通过的这一层没有发奖。';
  gu=outcome==='loss'?'隔着潮门，我也搭不上手。见你回来，这口气才算吐出来。':'我在堤上最怕清点人手时少了一个。看见你从潮门出来，我就安心了。';
  ye=outcome==='loss'?'我在门外只听得见潮声。里头哪一处最险？你指给我，我好把这张图校准。':'你决定折返的地方，在图上指给我看看？后来走这条水路的人也该知道。';
 }
 return {kind,outcome,record,title,recovery,kept,guidance,gu,ye};
}
