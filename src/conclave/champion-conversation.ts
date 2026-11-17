import type {State} from '../core';
import {conclaveEdition} from './calendar';
import {tournamentFoe} from './tournament';
import {rivalImages} from '../golden-scene/presentation';
import {characterArt,heroArt} from '../presentation/art';
import type {OccasionChoice} from '../presentation/occasion';
export function championConversation(s:State){
 const edition=s.conclave.tournament?.championEdition;
 if(edition==null||s.status!=='alive'||s.pending||s.realm!==2||s.conclave.location!=='court'||s.conclave.duel)return null;
 const meeting=conclaveEdition(s,edition);
 if(!meeting||s.month<meeting.openAt||s.month>=meeting.closeAt)return null;
 const foe=tournamentFoe(edition,2);
 const reflection:Record<string,string>={
  '顾沧遥':'我的守势还是有漏处。这一场你赢得明白。回去把堤上的事办完，我再慢慢琢磨。',
  '纪闻霜':'霜影终究遮不住每一道剑路。这一场，是你胜了。我要找的法门，还得接着找。',
  '程砚舟':'阵一落定，我便以为足够周全，倒忘了阵中还有人。你今日这一场，让我看见了疏漏。',
  '叶问苓':'潮势蓄得再足，也须看清落点。这一场我认输，往后校图时也得记着这个道理。',
 };
 const courtesy:Record<string,readonly [string,string]>={
  '顾沧遥':['不必客气。方才那处空隙，我回去还得再练。','借你吉言。我先回堤上，余下的事不能一直搁着。'],
  '纪闻霜':['你的剑路，我记下了。下回再见，未必还是今日的胜负。','承你吉言。我要找的法门还没寻到，就不在此久留了。'],
  '程砚舟':['多谢你肯谈这一场。阵里那处疏漏，我还想再推一遍。','借你吉言。我得趁还记得清，把方才的阵势画下来。'],
  '叶问苓':['客气了。你那一下落得准，我还得好好想想。','承你吉言。潮图还等着校，下回有空，再与你说。'],
 };
 return {title:`诸宗大比 · 赛后相谈`,background:'/art/conclave/court-empty-v1.webp',speaker:foe.name,partner:rivalImages[foe.index],hero:characterArt(heroArt(s.social.gender,s.realm)),opening:reflection[foe.name]!,choices:[
  {id:'respect',label:'拱手回礼，谢过切磋',speech:courtesy[foe.name]![0]},
  {id:'reflect',label:'谈起方才的交锋',speech:reflection[foe.name]!},
  {id:'farewell',label:'祝对方此行顺遂',speech:courtesy[foe.name]![1]},
 ] satisfies OccasionChoice[]};
}
