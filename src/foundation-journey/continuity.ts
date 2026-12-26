import type { State } from '../world';
import { teachingPost } from '../recognition/mentors';
import { medicineRoute } from '../golden-core/preparation';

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
      : careful?'苏婉宁在古道修好的绳桩旁画了两支相向的箭头，来去都能借力。':'苏婉宁在古道裂隙前画了一道止步的短线，另用朱砂标出回程的石阶。';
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
  const guest = s.journey.branch === 'none';
  const keeper = teachingPost(s, 'dan').speaker;
  const handover = {
    accept: guest
      ? keeper + '翻开散修名册：“下回药队出山，我先托人问问道友顺不顺路。”'
      : keeper + '在护药册上圈出你的名字：“下回带队的日子，等你出关再定。”',
    decline: keeper + '收下路簿：“护药的人手我另有安排。先去见掌门吧。”',
    none: guest
      ? keeper + '接过路簿，领你进了客堂。'
      : keeper + '叫来两个新弟子，照着你的路簿抄下险处。',
  }[s.secretPact.story.identity];
  const g = s.goldenCore;
  const medicine = g.pills
    ? '丹已封好，入静室前再启封。'
    : g.medicine
      ? s.study >= 2
        ? '凝露芝心既已到手，亲自守炉也好，托丹师炼药也好，切莫急着用猛火。'
        : '凝露芝心既已到手，若还拿不准火候，就托丹师炼药。'
      : '凝丹主药的来处，丹经上有记载。' + medicineRoute(s);
  return handover + '掌门陆怀真把一卷丹经推到你面前：“' +
    (guest ? '道友请坐。' : '一路辛苦，坐吧。') + medicine +
    '青岳宗的凝丹法，你尽可在这里参看。说到凝婴，藏经阁里也只剩几页残篇了。”';
}
