import type { State } from '../world';
import { suAgendaEncounter } from './agenda';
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
  if (s.friendJourney.carried === "lamp") return "苏婉宁举灯照向纸背，两张残纹合成一朵莲。";
  if (s.friendJourney.carried === "seal") return "苏婉宁把镇渊印按在纸边，指甲沿一条细线轻轻划过潮口。";
  return s.friendJourney.suppliedAt!==null
    ? '苏婉宁把测潮绳绕回卷筒，拿尺比了比图上最窄的一格。几粒细沙从尺缝里落了下来。'
    : '苏婉宁单手把图推到石台边。两张纸的边角留着水痕，石桩外那一段空着。她用测尺压住了拓下阵纹的那一页。';
}
/** The first survey has ended, but another trip may already be underway. */
export function sideDikeNote(s: State): { label: string; text: string; map?: boolean } {
  switch (suAgendaEncounter(s)) {
    case 'waiting':
      return { label: '往潮隙口的字条', text: '测潮绳下压着一张小笺。「我带尺到潮隙口候潮去了。沿堤走，过了石阶就能看见我。婉宁」' };
    case 'away':
      return { label: '渡工代留的字条', text: '渡工在纸角添了一行。「苏道友已入廊，沿近壁往里量。副图夹搁在潮隙口，人还没回来。」' };
    case 'returned':
      return { label: '从潮隙口捎来的便笺', text: '一串水脚印从石台边拐过去。渡工朝潮隙口一指。「苏道友回来了，正拿尺校近壁那几笔。你往那边找她。」' };
  }
  if (s.suAgenda?.result)
    return { label: '渡工留下的抄图去向', text: '镇纸下换了张小条，落款是当值的渡工。「苏道友留下的那页，已抄到古渡图台上了。要看进退的水线，去那儿翻。」' };
  if (s.suAgenda)
    return { label: '压在测潮绳下的潮讯', text: '测潮绳底下压着新潮讯，退潮那几日被朱笔圈了出来。旁边是苏婉宁的字。「开潮那日，到古渡潮隙口对尺。」' };
  if (s.friendJourney.visitedAt !== null)
    return { label: '石台上留着当面看过的浅滩测页', map: true, text: '她已收了测潮绳，沿药路回去静修。掌尺人翻出拓有阵纹的那一页，摊开就是她指给你看的浅滩。回信仍可托旧驿路捎去。' };
  return { label: '石台上的去向字条', text: '石台已空。渡工从簿里抽出她留下的去向：已沿药路回去静修，信照旧送。' };
}
export function friendSiteText(s:State):string {
  switch(friendPresence(s)){
    case 'preparing':return '堤边放着重新结好的测潮绳。驿使说，她正在备齐行装，动身前可循旧信路联系。';
    case 'away':return '堤边只留着晾绳的木架。守渡人说，她已经独自去了侧堤外的浅滩，这会儿不在古渡。';
    case 'resting':return s.friendJourney.visitedAt!==null?friendVisitText(s):'苏婉宁站在避风的石台旁，两块石头压着卷边的测记。';
    case 'departed':return sideDikeNote(s).text;
    default:return '旧记号还在。驿使摇了摇头，近来没有她的信。';
  }
}
