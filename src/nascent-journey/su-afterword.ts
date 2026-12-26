import { afterSites } from "./legacy-sites";
export { afterSites } from "./legacy-sites";
import { choseToTeach } from "./ending-resolution";
import type { State } from "../world";
import { atSuWater, suPublicExchange } from "./su-return";
import type { NascentJourney } from "./state";

export type SuAfter = "watch" | "missed" | "moored";
type Voyage = "later" | "survey" | "fleet" | "school" | "chart";
export type AfterMove = keyof typeof afterSites;
export const isAfterMove=(k:string):k is AfterMove=>Object.hasOwn(afterSites,k);
function voyage(j:NascentJourney):Voyage|undefined {
  const {outcome,legacy:l}=j.ending;
  if (!l.chart || !["salvaged","copied"].includes(l.chart.station)) return;
  if (outcome==="stay" && l.pilot==="returned") return l.chart.handoff==="ready" ? "survey" : "chart";
  if (outcome==="ascend" && l.landed && l.pact==="later" && l.pilot==="returned") return "later";
  if (outcome==="teach" && l.recipient!=="none") return l.pilot==="returned" ? "fleet" : "school";
}
const scenes = {
  later:{focus:"天外候舟石",title:"第一班异岸来舟",tell:"接连几个潮期都没见船。今晨雾里露出半面白帆，是苏婉宁的测舟，还没靠岸。",finish:"苏婉宁把测舟贴到石边，伸手来接你：“我在雾里就看见你的灯了。等久了吧？上来，坐我旁边。”她撑舟绕过候舟石，指给你看她来时走的那道水。"},
  survey:{focus:"古渡双灯",title:"接独航勘界师回渡",tell:"药驿的双灯已换过一次灯芯。学徒在公图上签了班，苏婉宁带自己的私图独自入隙远测，约在这班水回来。",finish:"她解下浸透的私图。山那一侧原画着死路，如今添了一条她亲自走回的线。学徒在公图旁盖下自己的接班印。她邀你明春去量剩下的一段。"},
  chart:{focus:"药驿旧图案",title:"勘界师交公图",tell:"苏婉宁留在药驿教最后一班新人。公图已被翻破封皮，她把阵图交给学徒，请你在岸边看他第一次独自合阵。",finish:"学徒独自合拢水门。她请他在公图上署名，把两人曾量过的水线留在底下。最难的那段仍封在私图里，她约你明春同去。"},
  fleet:{focus:"返界船队的领航灯",title:"接首支返界船队",tell:"焦边的行功次序已交到收卷人手上。苏婉宁用亲航全图重走坠回的险段，领来第一支返界船队。头船把未装订的校本吊在篙尾。",finish:"末舟也过了。她将全队实见的回水覆在你的失手批注上，两人各署一行名。首支返界船队把校本带回古渡，后来的掌舵人可以翻到坠回的那一页。"},
  school:{focus:"测潮学舍的试水尺",title:"在学舍翻开第二卷",tell:"半图的尽头还留着白。苏婉宁把舟系回古渡，在岸边开了测潮学舍。十年后，弟子把一只样舟放进院里的双渠，要重演当年坠回的潮。",finish:"样舟沿着水痕转进标线。她摊开焦边半图，请量尺的弟子在第二卷上署名：“他走到了这里，才给你们留了往下画的地方。”"},
} as const;
function voyagePage(j:NascentJourney, route: Voyage) {
  if (choseToTeach(j.ending)) {
    if (route === "fleet") return { ...scenes.fleet,
      tell: "手稿刚交到收卷人手上。苏婉宁沿亲航全图找到了你返界时的泊点，领来的头船把未装订的校本吊在篙尾。",
      finish: "末舟也过了。她把全队实见的回水画在门背归索那页的空处，两人各署一行名。船队把校本带回古渡。",
    };
    if (route === "school") return { ...scenes.school,
      tell: "苏婉宁在古渡开了测潮学舍。十年后，弟子把样舟放进双渠，照你留下的归索图试着自行返航。",
      finish: "样舟绕过暗礁，循着归索回到岸边。苏婉宁把笔递给量尺的弟子。「他画的是过门那一程。你们今日怎么回来的，画在第二卷上。」",
    };
  }
  return scenes[route];
}
export function afterPage(j:NascentJourney) {
  const route=voyage(j);
  if (!route) return;
  const page = voyagePage(j, route);
  const feud=j.war?.feud;
  if (feud==="honor" || feud==="ambush") {
    const handoff=feud==="honor"
      ? "她向你还了一礼，提着那盏旧领船灯，独自走下石阶。"
      : "渡工把两份簿子分开送还。你回到栈桥时，苏婉宁的船已经开远了。";
    if(route==="fleet")return {...page,
      tell:"苏婉宁领首支返界船队来校图。头船高高挑着一卷白纸，末舟还在雾里。",
      finish:"末舟过了。学徒把你们各自量的回水画在同一册公图里。"+handoff};
    if(route==="school")return {...page,finish:"样舟转进标线，苏婉宁把第二卷交给了量尺的弟子。"+handoff};
    return {...page,finish:"最后一班船靠了岸。学徒在公图上描全了险段。"+handoff};
  }
  return page;
}
export function validSuAfter(j:NascentJourney) {
  const a=j.ending.legacy.suAfter;
  return a===undefined || (!!voyage(j) && ["watch","missed","moored"].includes(a) &&
    (j.ending.outcome==="stay" || !j.ending.legacy.witnessed || a==="moored"));
}
export function afterError(s:State,k:AfterMove) {
  const j=s.nascentJourney, l=j.ending.legacy;
  if (s.status!=="alive" || !atSuWater(s) || !voyage(j) || j.location!==(j.ending.outcome==="stay" ? "ferry":"gate") || j.travel) return "此处没有约好的测舟。";
  if (j.ending.outcome==="ascend" && l.gift!=="none") return "回舟信匣已经启航。";
  if (k==="suReadReturn") return l.suAfter===undefined ? "" : "已认过这班水。";
  if (k==="suRelight") return l.suAfter==="missed" ? "" : "灯位还没有错开。";
  return l.suAfter==="watch" ? "" : "先看实水与灯影。";
}
export function afterCopy(s:State,k:AfterMove):[string,string] {
  const page=afterPage(s.nascentJourney)!;
  if (k==="suReadReturn") return [page.title,page.tell];
  if (k==="suRelight") return ["重新取位，看下一轮实水","保留刚才量错的痕迹，重新测一次。"];
  const route=voyage(s.nascentJourney);
  if (route==="school") return [k==="suCatchLow" ? "照旧图抄下水深" : "让弟子遮灯重测",""];
  if (route==="fleet") return [k==="suCatchLow" ? "依头舟的吃水解后缆" : "量过末舟的尾浪再解缆",""];
  return [k==="suCatchLow" ? "把引灯贴水放低" : "将引灯举过高标",""];
}
export function afterReading(s: State) {
  const j = s.nascentJourney;
  const a=j.ending.legacy.suAfter, page=afterPage(j);
  if (!page) return "";
  const route=voyage(j);
  if (a==="moored") {
    if (suPublicExchange(s) && j.war?.feud !== "honor" && j.war?.feud !== "ambush") {
      if (route === "survey" || route === "chart") return "测舟靠岸，学徒在公图上盖下接班印。苏婉宁把水尺交给渡工。你在下一班的名册上看见了学徒的名字。";
      if (route === "later") return "测舟泊在候舟石旁。苏婉宁把来路的水深写进渡簿，隔着船舷向你一揖。";
    }
    return page.finish;
  }
  if (route==="school" && a==="watch") return "拓纸的折痕正好吞掉了一格。样舟贴着水尺走时，灯影把两道刻痕叠在一起；弟子刚用衣袖遮住一盏，湿线便显出高低。";
  if (route==="fleet" && a==="watch") return "头舟的篙只沉三尺，最后一船却压着两套绞盘，横梁几乎擦着倒浪。船尾的白绳迟迟没有露出水面。";
  if (route==="school" && a==="missed") return "弟子照着旧数报水深，样舟擦在尺底的石坎上。她把旧图推回，让弟子自己重开一轮。";
  if (route==="fleet" && a==="missed") return "轻舟过了，重舟的篙却顶在浪里。苏婉宁挥旗令末舟复泊，留下它刚才压出的那道湿痕。";
  if (a==="missed") return "你一动灯，两点光便一起摇。掌舟人没有进汊，舟尾的水纹仍停在远处。";
  if (a==="watch") return j.voyage.bank==="ridge"
    ? "上方两点白光始终等距；贴水的那条绳却随水纹抖了一下。旧图的青嶂水签上，墨线也伏在最低一格。"
    : "低灯落在水里也亮成一对。一片白帆刚从高标背后露出，旧图药乡水签上仍留着举灯越过芦梢的记号。";
  return page.tell;
}
export function resolveAfter(s:State,k:AfterMove) {
  const j=s.nascentJourney, l=j.ending.legacy;
  if(k==="suReadReturn" || k==="suRelight") l.suAfter="watch";
  else {
    const route=voyage(j);
    const low=route!=="school" && route!=="fleet" && j.voyage.bank==="ridge";
    l.suAfter=(k==="suCatchLow")===low ? "moored" : "missed";
  }
  return afterReading(s);
}
