import type { State } from '../world';
import { friendPresence } from './presence';
export function friendVisitQuote(s:State):string {
  if(s.realm!==2 || s.outerSea.location!=='ferry' || s.conclave.location!=='away' || s.lizhao.location!=='away')return '先循航路回到外海古渡';
  if(friendPresence(s)!=='resting')return '她此刻不在古渡休养，沿留下的信路等候近况';
  if(s.friendJourney.visitedAt!==null)return '已经当面问候过，可以再看测记';
  return '';
}
export function visitFriend(s:State):void {
  s.friendJourney.visitedAt=s.month;
  for(const f of s.friendJourney.facts){
    if(f.learnedAt===null)f.learnedAt=s.month;
    if(f.confirmedAt===null)f.confirmedAt=s.month;
  }
}
export function friendVisitText(s:State):string {
  return s.friendJourney.suppliedAt!==null
    ? '苏婉宁把用剩的草绳套上卷筒，又展平晒干的几张测记。她将实测的浅滩落点点给你看，尺上还沾着细沙。'
    : '苏婉宁用完好的那只手把图推到石台边。两张纸的边角已经泡软，未测完的那一段空着。她把测尺压在可供药船查看的那一页。';
}
export function friendSiteText(s:State):string {
  switch(friendPresence(s)){
    case 'preparing':return '堤边放着重新结好的测潮绳。驿使说，她正在备齐行装，动身前可循旧信路联系。';
    case 'away':return '堤边只留着晾绳的木架。守渡人说，她已经随药船去了侧堤外的浅滩，这会儿不在古渡。';
    case 'resting':return s.friendJourney.visitedAt!==null?friendVisitText(s):'苏婉宁站在避风的石台旁，两块石头压着卷边的测记。';
    case 'departed':return s.friendJourney.visitedAt!==null
      ? '她已收了测潮绳，沿药路回去静修。渡工翻出船上能用的那一页，摊开就是她指给你看的浅滩。回信仍可托旧驿路捎去。'
      : '石台已空。渡工从簿里抽出她留下的去向：已沿药路回去静修，信照旧送。';
    default:return '旧记号仍在，暂没有能确认她当前位置的新消息。沿原来的信路联系即可，不必冒然追赶。';
  }
}
