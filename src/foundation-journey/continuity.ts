import type { State } from '../world';
/** Recall only the first actually completed shared route, not whichever place was visited last. */
export function sharedRouteRecall(s: State): string {
  const q=s.foundationJourney,h=q.heroine;
  if(s.social.gender!=='male' || h.route==='none')return '';
  if(!q.growth.routes[h.route].choice)return '';
  const careful=q.growth.routes[h.route].choice==='careful';
  return h.route==='estate'
    ? careful?'苏婉宁把药庄保根时留下的窄路标点接进新图，仍避开药工的井口。':'苏婉宁在药庄减产的药床旁留出禁采标记，没有把取药后的空地画成新通路。'
    : h.route==='snow'
      ? careful?'苏婉宁沿用雪线缓坡试过的绳距，在图上逐段标出背粮人也能踩稳的落点。':'苏婉宁保留雪线风口的避风记号，特别注明抢行的路不能直接交给背粮药工。'
      : careful?'苏婉宁沿用古道修复支点后的双向标记，重新试过归绳能否来回受力。':'苏婉宁把古道单向裂隙画成止步缺口，接应另循备用路，没有反悔先前已经验过的外缘。';
}
export function pactHomecoming(s: State): string {
  const p = s.secretPact;
  if (p.stage !== "resolved") return "";
  if (p.aggressor === "player")
    return "提到照玄，最先想起来的还是叶照往后退的那一步。你伸手去拿简时，三人的话还没说定。" +
      (p.settled ? "后来你与贺崇止了争。叶照没再约你同行。" : "这笔旧怨，你们还没了结。");
  if (p.aggressor === "rival")
    return "你记得贺崇横剑拦在玉简前，是叶照把那一刻的事记了下来。" +
      (p.settled ? "如今双方已答应不再追索。" : "谁先拔的剑，有人作证；这件事还悬着。");
  if (p.outcome === "yield") return "照玄那笔分账，你还记得贺崇左手签下的名字。玉简给了他，二百四十枚灵石当面点清，谁也没碰剑。";
  if (p.outcome === "exchange") return "想起照玄石台，你记得三人商定分取后才动手，各自应下的事都算数。";
  return "照玄的那枚简，你没伸手。比起那卷法门，你记得更牢的是转身出内门时，迎面灌进来的一阵风。";
}

export function homeCouncil(s: State): string {
  const p=s.secretPact;
  return (s.journey.branch==='none'
    ? '听松以合作道友的身份请你交接归山见闻，名册没有添上你的宗籍。'
    : '温蘅收下行路记录，让新弟子接过日常护药名册，请你以亲历指点他们。')+
    (p.story.identity==='accept'?'你记得自己答应的是方便时接应，没有许下放弃远行的任职。':p.story.identity==='decline'?'师长仍记得你婉拒固定职责，没有再以任用留你。':'师长询问你是否愿意承担护药合作；你可以另行商议，也可以继续远行。')+
    '掌门陆怀真在归山交接时正式见你：“听松有完整凝丹传承，凝婴资料却还残缺。后面的路，需要你亲自去问。”他让你先核对凝丹主药、丹药与静室的准备；内比争取与合作药圃取药是两条路，不要求两边都做。';
}
