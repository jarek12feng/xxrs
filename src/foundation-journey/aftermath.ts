import { estateChangedHands, inheritedHandover, nextEstate } from "./estate-shift";
import { homeCouncil, pactHomecoming, sharedRouteRecall } from "./continuity";
import { surveyTerms } from "../companion-voice";
import { combatText } from "../combat/index";
import { combatUnit } from "../combat/index";
import type { State } from "../world";
import type { Side } from "./state";
import { snowHandedOver, snowPouchAge } from "./snow-reunion";
export const aftermathScenes: Record<
  Side,
  Record<string, { label: string; scene: string; result: string }>
> = {
  estate: {
    heir: {
      label: "陪许芦验收第一批药材 · 领取灵石 8",
      scene:
        "药庄门口多了块小木牌。许芦正逐筐验药，阙明棠没有坐在上首，挽着袖子等他报数。“依你的意思，催得最紧的几家都付清了。劳你再替我验一回药，可好？”",
      result:
        "你拣出两株混入的旧根，阙明棠当场换了新药。许芦拿着工钱先往家里走；阙明棠结清你的验药报酬，灵石 +8。",
    },
    shared: {
      label: "与药工试种分圃 · 收取灵草 4",
      scene:
        "旧药圃分出几块试种地，木签写着育苗者的名字。许芦的苗长得最快，却抢了旁边的水。阙明棠蹲在渠边，等两人把分水时辰说定，才请你帮忙移苗。",
      result:
        "你帮两人移开挤在一起的苗根。傍晚收水时，他们各自摘下新叶，请你收下这一季试种的谢礼，灵草 +4。",
    },
    split: {
      label: "送最后一箱药到新药站 · 领取回春散 1",
      scene:
        "旧字号的匾已卸下。阙明棠把最后一箱药推到门前，许芦在新药站等着。“这条路我闭着眼也走得完。怎么偏偏最后一箱，抬都抬不起来了呀？”她笑了一下，问你愿不愿同行这一程。",
      result:
        "你把药箱送到新站。许芦已挂起自己的小灯，阙明棠没有替他排明日的活。临走，他塞来一瓶新配的回春散，回春散 +1。",
    },
  },
  snow: {
    public: {
      label: "与季衡重走见证路线 · 习得辨痕应援",
      scene:
        "新碑前只有两束野花。季衡带着几名新弟子来，每过一处旧阵痕便停下，让他们先说自己的判断，再讲那年自己错在何处。轮到西门时，他把引路灯交给你。",
      result:
        "你带弟子辨清西门两次落闸留下的痕迹。季衡将这段辨痕法抄给你：雪线采髓换入辨影时，伤害+3、承伤−2；古道接应前两合使用辨影时，伤害额外 +3。",
    },
    protect: {
      label: "陪温蘅走一段接应路 · 留下备用引绳",
      scene:
        "温蘅在山下等来一辆无名药车。车内的人没有下车，只从帘后伸出手，把旧日引绳交给她。温蘅收好，问你能否陪她走到西门；今日不谈姓名。",
      result:
        "你与温蘅将备用引绳藏在避风石后，试过两端都能受力。雪线采髓时沿用系法，前两合承伤−3；古道接应首合承伤 −3。",
    },
    repair: {
      label: "和弟子试架新留引 · 练成稳守破障",
      scene:
        "西门终于挂上新留引。一个弟子试着放绳，手抖得厉害；季衡没有接过去，只把自己的手放在下方。你站到风口，为他们试第一阵风雪。",
      result:
        "你稳住绳头，再借回弹击开冻住的门轴。新弟子照着做了一遍。雪线采髓中，守势后的反击额外伤害+4；古道接应中额外伤害 +3。",
    },
  },
  inn: {
    leave: {
      label: "添一碗面，听老人讲近况 · 伤势 −1",
      scene:
        "驿门的新路标被雨洗得发亮，旧灯还在亭内。阿团伏在灯下，抬眼看你，并没有起身。老人已往锅里添了一把面。",
      result:
        "你吃完面，把碗洗净放回窗边。老人说阿团近来很少淋雨了。伤势 −1。",
    },
    roof: {
      label: "给新来的旅人指路 · 伤势 −1",
      scene:
        "修好的屋檐下多了两双湿鞋，两个赶路人正借火烤衣。老人把最后一块干地方留给你，阿团却先钻了进去。",
      result:
        "你把来路的浅滩画给旅人看。他们分你一碗热汤，说下次带些干柴。伤势 −1。",
    },
  },
};
export function aftermathScene(s: State, side: Side) {
  const scene = aftermathScenes[side][s.foundationJourney.sides[side].outcome];
  if (side === "inn" && scene && !s.injury)
    return { ...scene, label: scene.label.replace("伤势 −1", "无伤亦可歇脚") };
  // Snow receipts quote battle bonuses; estate receipts quote resources, which
  // must keep their original amounts.
  if (scene && side === "estate" && estateChangedHands(s)) {
    return { ...scene, ...inheritedHandover(s.foundationJourney.sides.estate.outcome),
      label: scene.label.replace("许芦", nextEstate.worker) };
  }
  if (side !== "snow" || !scene) return scene;
  const later = snowHandedOver(s);
  const outcome = s.foundationJourney.sides.snow.outcome;
  let { label, result } = scene;
  let description = scene.scene;
  if (later) {
    label = label.replace("温蘅","掌药人").replace("季衡","守门弟子");
    result = result.replace("温蘅","掌药人").replace("季衡","守门弟子");
    description = outcome === "protect" ? "掌药人抱着药队捎来的旧绳，在避风石边等你。"
      : outcome === "public" ? "守门弟子领着几个孩子在新碑前认字。"
      : "守门弟子扶住绳头，等师弟到风口接应。";
  }
  if (outcome === "protect" && snowPouchAge(s) !== undefined) {
    label = later ? "照青线药囊留一道长环 · 系好备用引绳" : "陪温蘅照囊口留一道长环 · 系好备用引绳";
    result = "你照着青线药囊留了一道长环，戴着厚手套也能抓紧。" + result;
  }
  return { label, scene:description, result: combatText(result, combatUnit(s.realm)) };
}
export function revisit(s: State, side: Side) {
  const q = s.foundationJourney;
  q.aftermath[side] = true;
  q.last = aftermathScene(s, side)!.result;
  if (side === "inn" && !s.injury) q.last = q.last.replace("伤势 −1", "你本无伤，身上渐渐暖和起来");
  if (side === "estate") {
    if (q.sides.estate.outcome === "heir") s.stones += 8;
    if (q.sides.estate.outcome === "shared") s.herbs += 4;
    if (q.sides.estate.outcome === "split") s.growth.medicines.healing++;
  }
  if (side === "inn") s.injury = Math.max(0, s.injury - 1);
}
export function homecoming(s: State) {
  const q = s.foundationJourney;
  return {
    title: "长风归山 · 筑基篇终",
    circulation: "你独自走完归流阵。" + ({
      mentor: "程砚卷起护阵旗。你伸手去接，他却取下旗脚的一截细绳，叫你握着。绳梢一动不动，腕底的灵息已经走完一周。他这才松手。",
      medicine: "岑霁教过你，药力退得最快时，莫急着追。阵里最后一道急流过腕，你也等了半息。等它回到掌心，脉息仍稳。",
      practice: "你在古道练了三个月，起初每逢逆流都要停步。出阵时，脚下的碎石滚了几级，你一步跨过，体内的周天连一息都没断。",
      none: "阵里的风歇了。你低头解开腕上的绑带，指节松开，那股暖流仍循着经脉往前走。",
    })[q.growth.steady],
    inheritance: q.inheritance === "spring"
      ? "你以长春续脉接住回流，掌心枯叶重新舒开。"
      : q.inheritance === "blade"
        ? "剑上余光收而不散，锋芒终于随你的呼吸停下。"
        : "纷乱阵纹在你眼中各归其位，吐息之间再无滞涩。",
    recollections: [
      q.target === "companion" && q.rescue === 4
        ? s.social.gender === "male"
          ? surveyTerms(s) === "familiar"
            ? "苏婉宁在桌上摊开新图，指着尚未画完的一角。你替她压住被风掀起的纸。"
            : "苏婉宁递来一卷公图。古道那一页，两道退路都标得清清楚楚。"
          : "尹照川把备用阵盘留在门外，进屋时两手空空。他问你茶放在哪里，这回没有急着回去值夜。"
        : q.rescue === 4 ? "闻岑托人送来一根磨得发亮的绳扣。他已带小队换了条稳妥些的路，信末画着一只歪歪扭扭的小船。" : "古道落脚处有人在整理行装，陶泊撑起船篙，向归山的你挥了挥手。",
      q.board.wins.length === 5
        ? "山门榜前有人认出本届魁首，侧身为你让路。"
        : "青岳宗山门仍有新弟子在练剑，你从他们身旁走过，想起自己初来时的脚步。",
      pactHomecoming(s),
      ...(!["away", "missing", "shelter"].includes(q.whereabouts) ? [sharedRouteRecall(s)] : []),
    ].filter(Boolean),
    council: homeCouncil(s),
    closing: "你将行囊放回窗下。山中暮钟响起，明日再续修行。",
  };
}

export function chapterEnding(s: State) {
  const scene = homecoming(s);
  return [scene.title, scene.circulation, scene.inheritance, ...scene.recollections, scene.council, scene.closing];
}
