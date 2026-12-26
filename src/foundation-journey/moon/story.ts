import type { State } from "../../world";
import type { MessageDraft } from "../../correspondence/sources";
import {
  bankFor,
  grateful,
  late,
  poolChapter,
  rivalMonths,
  type MoonMove,
  type Prize,
} from "./record";
import { surveyTerms } from "../../companion-voice";
import { adultAgeMonths } from "../../hero-age";
export const names: Record<Prize, string> = {
  edge: "照月锋",
  bloom: "白莲息",
  echo: "对影式",
};
function byChart(s: State) {
  return s.age < adultAgeMonths || surveyTerms(s) !== "familiar" || s.social.answers.pledge === "friends";
}
export const arts: Record<Prize, string> = {
  edge: "首合守势，次合反击，伤害 +90。",
  bloom: "首合辨影，次合守势，承伤最多减 90。",
  echo: "首合守势，次合辨影，伤害 +40、承伤最多减 40。",
};
export const use = "长风归流、凝丹药圃及金丹近海傀儡可用。此处为筑基威力。";
export const labels: Record<MoonMove, string> = {
  reply: "敲两下石壁，回她的信",
  mirror: "拂净铜镜",
  lamp: "细看灯穗",
  measure: "照出实路",
  disc: "踏镜边石",
  flame: "踏灯下石",
  dive: "探水中月",
  edge: "收镜心 · 照月锋",
  bloom: "留一瓣 · 白莲息",
  echo: "拓下镜痕 · 对影式",
};
export function rivalNews(s: State, before?: State) {
  const out: MessageDraft[] = [];
  if (
    !before ||
    before.life !== s.life ||
    s.status !== "alive" ||
    s.realm !== 1 ||
    s.social.gender !== "male"
  )
    return out;
  const q = s.foundationJourney,
    m = q.moon;
  function post(
    id: string,
    sender: string,
    title: string,
    body: string,
    received = s.month,
  ) {
    out.push({
      id: "moon-pool:" + id,
      kind: id === "invite" ? "invitation" : "news",
      sender,
      title,
      body,
      received,
      reliability: "personal",
      destination: "story",
      expires: null,
    });
  }
  if (
    q.reunion &&
    !before.foundationJourney.reunion &&
    q.heroine.meeting !== "none"
  )
    post(
      "rank",
      "叶照",
      "澄渊宗换了领船人",
      "宗里试潮，贺崇最后一个下水，第一个把铜牌送回来。今日护潮房把领船的印交给了他。他借走的第一张图，正是你们量过水的那一带。",
    );
  if (!poolChapter(s)) return out;
  if (before.foundationJourney.rescue !== 4 && !q.won.includes("culmination"))
    post(
      "invite",
      "苏婉宁",
      byChart(s) ? "古道石阶下的水门" : "我在月亮下面等你",
      "我去捡落水的路标，捞到一瓣白莲。花根在水中，天上却没有月亮。古道石阶边有道窄缝，我留了绳。你来就敲两下，我从这头接。贺崇的船在外滩，等我开水门才进得来。",
    );
  if (!m || before.foundationJourney.won.includes("culmination")) return out;
  if (q.won.includes("culmination") && !m.prize) {
    post(
      "close",
      "苏婉宁",
      "最后一趟船",
      m.wonAt === undefined && !late(m, s.month)
        ? "归流阵一合，我们这头的石缝封住了。贺崇的船还在外头，水门是我们开的，如今只有他的船能进潭。"
        : late(m, s.month)
          ? "镜心早归了贺崇。石缝合拢前，我看见最后一瓣白莲沉进了水里。"
          : "镜心还在原处。石缝合拢前，我看见白莲的根须缠住了它。",
    );
  }
  const crossed = (offset: number) =>
    before.month < m.sent + offset && s.month >= m.sent + offset;
  if (m.wonAt === undefined && crossed(3))
    post(
      "race",
      "陶泊",
      "头船已过三弯",
      "贺崇用新得的照水盘分开了雾。澄渊宗三条船跟在他后头。再过三个月就到镜台，我在浅滩捡到一只鞋，他连鞋都没回头捡。",
      m.sent + 3,
    );
  if (m.wonAt === undefined && crossed(rivalMonths))
    post(
      "late",
      "苏婉宁",
      "镜心已被取走",
      "贺崇先到了。他拿了镜心，试了一招，岸上数十盏灯齐齐断了芯。我在水下摸到另一道刻痕，摸着它往回走时，手里又多了一瓣白莲。",
      m.sent + rivalMonths,
    );
  if (m.prize && !before.foundationJourney.moon?.prize)
    post(
      "after",
      "苏婉宁",
      "拓在背面的一式",
      aftermath(s) + " " + arts[m.prize] + use,
    );
  return out;
}
export function invitation(s: State) {
  const c = s.foundationJourney.cliff;
  return (
    (byChart(s)
      ? "石缝外的引路绳绷紧了。"
      : c?.token === "thread"
      ? "腕上的细绳动了两下。"
      : c?.token === "print"
        ? "折好的纸船上，压着你们合刻的小印。"
        : "两枚白石从石缝里滚出来。") +
    "苏婉宁探出半个身子。"
  );
}
export function aftermath(s: State) {
  const q = s.foundationJourney,
    m = q.moon!;
  const line =
    m.prize === "bloom"
      ? "一瓣白莲在你们指间慢慢化开。" +
        (late(m, s.month)
          ? "对岸的镜光从水下扫过，余下的莲瓣沉入泥中。"
          : "根须合拢，将镜心裹进潭底。")
      : m.prize === "edge"
        ? "你引镜光划开薄雾。贺崇隔水摘下腰牌，往船头一拍。「回宗！下回我也走水下，看谁先到！」"
        : "你趁镜光未散，按下拓纸。贺崇回头看见你手里的半面镜痕。「记得挺快。下次再见，我换只手。」";
  return (
    line +
    (byChart(s)
      ? "苏婉宁递回路图。「下回我先走，你殿后。」"
      : m.pulled
        ? "苏婉宁抚过掌心的绳痕。「拉住你那一下，我连怎么换气都忘了。」"
        : "苏婉宁把两个人的湿鞋并排搁在灯下。「这回总该认了吧？我摸黑也比你认得路。」")
  );
}
export function observation(s: State, a: MoonMove) {
  const hot = bankFor(s) === "flame";
  switch (a) {
    case "reply":
      return "石缝里回了两声轻响。苏婉宁从对岸放下一条绳。远处船铃一响，贺崇也听见了。";
    case "mirror":
      return "镜沿残字还在。摸过那行凸起的字，指尖沾了点灯油。「一响为石，两响为水。」";
    case "lamp":
      return hot
        ? "灯穗上有两颗石珠。各掷一颗，镜边响过两声，灯下只有一响。"
        : "灯穗上有两颗石珠。各掷一颗，灯下响过两声，镜边只有一响。";
    case "measure":
      return (
        (s.foundationJourney.moon?.measured === "mirror"
          ? "照隙镜里，一线水光从石头底下穿过。"
          : "你把一缕神识送到水下，探到半截断柱。") +
        (hot ? "灯下是实地。" : "镜边是实地。")
      );
    case "disc":
    case "flame":
      return a === bankFor(s)
        ? "石阶没有动。你和苏婉宁一前一后落在虺背上，抢到先手。"
        : "脚底一空，鳞片擦着靴底掠过。苏婉宁伏在石上，先把绳套抛了下来。";
    case "dive":
      return (byChart(s) ? "苏婉宁指了指花根。" : "苏婉宁忽然按住你的手。") +
        "「别摘花。捧水。」你掬起水，白莲竟在掌中开了。花瓣上密密一圈吐纳的小人。";
    case "edge":
    case "bloom":
    case "echo":
      return aftermath(s);
  }
}
export function raceLine(s: State) {
  const m = s.foundationJourney.moon;
  if (!m)
    return "回信才开水门。第六个月贺崇取走镜心。出战耗一月，归流试炼获胜后封潭。";
  if (m.wonAt !== undefined)
    return late(m, s.month)
      ? grateful(s)
        ? "贺崇收起镜心，石阶上还留着第二道光。"
        : "贺崇拿走了镜心。要上船拓下镜痕，须替船队补药。"
      : "贺崇的船还在雾里。取莲息，花根便会裹住镜心。";
  const t = rivalMonths - (s.month - m.sent);
  return t <= 0
    ? "贺崇已取走镜心。苏婉宁指着水下，那里还有花香。"
    : t === 1
      ? "头船已到。再过一月镜心易手，本次出战已赶不及。"
      : "贺崇还有 " + t + " 个月到。出战耗一月，须先击退灵虺才能保住镜心。";
}
