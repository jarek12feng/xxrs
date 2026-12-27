import type { State } from "../world";
import { adultAgeMonths } from "../hero-age";
import type { Move } from "../combat";
import { activityInterruption, sceneOwner } from "../scene-activity";
import { artifactReady } from "../equipment/control";
import { endLife } from "../mortality";
import { companionPresent } from "../friend-journey/presence";
import { ended, married, unbound } from "../ties/record";
import { branches, nextPage, qinLife, type Page } from "./history";
import { qinFight, type Fight } from "./fight";
import { qinFacts, type QinFact } from "./facts";

export type QinAction = { kind:"qin"; choice:QinFact; moves?:Move[] };
export const remembers=(s:State,key:string)=>!!s.proofChronicle?.entries.some(e=>e.fact===key);

export function together(s:State) {
  return s.social.met && s.foundationJourney.bond==="covenant" && !s.ties?.loss &&
    !ended(s) && !married(s) && !unbound(s) && companionPresent(s);
}

export function furnacePlan(s:State) {
  if(s.realm===3) return {text:"分念托人，隔空取印",ward:false};
  const main=s.journey.main;
  if(main==="blade" && s.journey.equipped==="sword") return {text:"剑分两路，截印断锁",ward:false};
  if(main==="spring" && s.journey.equipped==="vial") return {text:"药气护脉，腾手擒人",ward:false};
  if(main==="breath" && s.treasures.artifacts.some(id=>artifactReady(s,id)))
    return {text:"借灵宝镇火，循息追人",ward:false};
  if(s.workshop.ward) return {text:"喂她护脉丹，再追炉印",ward:true};
}

export function qinOffer(s:State) {
  if(s.version<158 || s.social.gender!=="male" || !s.realm || s.status!=="alive" ||
     s.pending || s.social.scene || s.shortLoops.work || s.ascension || s.rift?.phase==="active" ||
     s.nascentJourney.ending.snapshot || s.nascentJourney.ending.outcome!=="none" ||
     (s.realm===1 && s.foundationJourney.location!=="home")) return;
  const entries=s.proofChronicle?.entries??[];
  let page=nextPage(entries,s.month,s.realm);
  if(!page || sceneOwner(s) || activityInterruption(s)) return;
  const tea=page==="tea" || (page==="truth" && remembers(s,"qinSunset") && !remembers(s,"qinTea"));
  if(tea && together(s))page="tea";
  else if(page==="tea")return;
  const life=qinLife(entries,s.month);
  const equal=life.stage==="元婴";
  const ownBlade=remembers(s,"bloodEdge");
  const choices:QinFact[]=branches[page].filter(choice=>{
    if(choice==="qinBoth")return !!furnacePlan(s);
    if(choice==="qinSunset") return s.age>=adultAgeMonths;
    if(choice==="qinFar") return remembers(s,"qinSunset");
    if(choice==="qinRefuse") return ownBlade;
    if(page==="grudge" && choice!=="qinGrudge")return equal;
    return true;
  });
  const fight:Fight|undefined=page==="blades" || page==="shadow" || (page==="grudge" && equal) ? page : undefined;
  return {page:page as Page,choices,fight,life};
}
export type Offer = NonNullable<ReturnType<typeof qinOffer>>;
const defeats = new Set<QinFact>(["qinLost","qinCover","qinFall"]);
export function qinError(s:State,a:QinAction){
  const offer=qinOffer(s);
  if(!offer || !offer.choices.includes(a.choice))return "此刻没有这场约。";
  if(offer.fight && a.choice!=="qinGrudge"){
    if(!a.moves || qinFight(s,offer.fight,a.moves)?.outcome!==(defeats.has(a.choice)?"loss":"win"))
      return "刀势未分胜负。";
  } else if(a.moves!==undefined)return "此处无需交手。";
  if((a.choice==="qinOre" || a.choice==="qinMend" || a.choice==="qinGift") && s.workshop.iron>=1e9)
    return "玄铁已满。";
  return "";
}

export function qinResult(s:State,key:QinFact) {
  if(key==="qinBoth")return "炉印落入掌中。她抓住你的手，跳出了火圈。「你疯了？方才那一道火，连你的手也要烧掉！」";
  if(key==="qinSave" && remembers(s,"bloodEdge"))return "她死死扣着你的手腕。「前些日子，我还拿刀指着你。你怎么敢把手伸给我？」";
  if(key==="qinFar")return together(s) ? "「替我向苏道友问好。」她一脚踏上听雪，往北去了。"
    : "她将第二只酒盏倒扣在石上，踏刀往北去了。";
  if(key==="qinAlly" && remembers(s,"qinScar"))return "她用左手刻下一道剑印。「有事传书。右手是废了，左手可还好好的。」";
  return qinFacts[key][2];
}
export function settleQin(s:State,a:QinAction) {
  const key=a.choice;
  let change="";
  if(key==="qinBoth" && furnacePlan(s)?.ward){s.workshop.ward--;change="护脉丹 −1。";}
  if(key==="qinOre" || key==="qinGift" || key==="qinMend"){s.workshop.iron++;change="玄铁料 +1。";}
  if(key==="qinLost" || key==="qinCover"){
    const hurt=Math.min(1,6-s.injury);
    if(hurt>0){s.injury++;change="伤势 +1。";}
  }
  if(key==="qinFall"){endLife(s,"listeningSnow");return;}
  const text=qinFacts[key][1].replace("{name}","你")+qinResult(s,key)+change;
  s.log.unshift({month:s.month,kind:"story",text});
  s.log=s.log.slice(0,180);
}
