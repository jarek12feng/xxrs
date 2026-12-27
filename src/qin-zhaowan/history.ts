import { adultAgeMonths } from "../hero-age";
import type { State } from "../world";
import type { ChronicleEntry } from "../proof-chronicle/state";
import { lifeAt, lives } from "../timeline/cultivators";
import { isQin, type QinFact } from "./facts";

export const branches = {
  forge: ["qinOre","qinLesson"],
  question: ["qinWords","qinSang","qinReturn","qinLie","qinDraw"],
  blades: ["qinStop","qinKilled","qinLost"],
  testimony: ["qinRead"],
  search: ["qinSeek"],
  echo: ["qinEcho"],
  fire: ["qinSave","qinBoth","qinScar","qinLeave"],
  shadow: ["qinPaid","qinCover"],
  repair: ["qinMend","qinPart"],
  parcel: ["qinGift"],
  sunset: ["qinSunset","qinFriends","qinPart"],
  tea: ["qinTea"],
  truth: ["qinAdmit","qinRefuse"],
  farewell: ["qinFar","qinAlly"],
  grudge: ["qinGrudge","qinSpare","qinSlay","qinFall"],
  late: ["qinLate"],
} as const satisfies Record<string, readonly QinFact[]>;
export type Page = keyof typeof branches;
const closed = new Set<QinFact>(["qinKilled","qinLeave","qinPart","qinFar","qinAlly","qinGrudge","qinSpare","qinSlay","qinFall","qinLate","qinEcho"]);
type Entry = Pick<ChronicleEntry,"fact"|"month">;

export function qinLife(entries: readonly Entry[], month:number) {
  const scar = entries.find(e=>e.fact==="qinScar");
  const death = entries.find(e=>e.fact==="qinKilled" || e.fact==="qinSlay");
  return lifeAt(scar && scar.month < lives.qin.steps[2]![0]*12 ? lives.qinScar : lives.qin,
    month, death && {month:death.month,cause:"殒于刀下"});
}

// Replay a prefix, not today's relationships, when checking a historical save.
export function nextPage(entries: readonly Entry[], month:number, realm:number): Page | undefined {
  const last=entries.slice().reverse().find(e=>isQin(e.fact));
  const blood=entries.find(e=>["bloodEdge","bloodInk","bloodHand"].includes(e.fact));
  const has=(fact: Entry["fact"])=>entries.some(e=>e.fact===fact);
  if (!realm || (last && closed.has(last.fact as QinFact))) return;
  if (!blood) return !last && realm===1 && month<lives.xiao.end ? "forge" : undefined;
  if (realm<2 || month < blood.month + 3) return;
  const life=qinLife(entries,month);
  if (life.gone) return last ? "late" : undefined;
  const gap=month-(last?.month ?? 0);
  const vault=has("cutInk") || has("judgeInk") || has("inkGrave");
  switch(last?.fact){
    case undefined: case "qinOre": case "qinLesson":
      if (blood.month >= lives.xiao.end) return "echo";
      return blood.fact==="bloodEdge" ? "question" : blood.fact==="bloodInk" ? "testimony" : "search";
    case "qinWords": case "qinSang": case "qinReturn": case "qinLie": case "qinDraw":
      return "blades";
    case "qinStop": case "qinLost": case "qinRead": case "qinSeek":
      return gap>=2 ? "fire" : undefined;
    case "qinSave": case "qinBoth": return gap>=3 ? "shadow" : undefined;
    case "qinPaid": case "qinCover": return gap>=2 ? "repair" : undefined;
    case "qinMend": return gap>=2 ? "parcel" : undefined;
    case "qinGift": return gap>=1 ? "sunset" : undefined;
    case "qinScar": case "qinFriends": case "qinSunset": case "qinTea":
      if (realm!==3) return;
      if (vault) return "truth";
      return last.fact==="qinSunset" ? "tea" : undefined;
    case "qinRefuse": return "grudge";
    case "qinAdmit": return has("qinLie") ? "grudge" : "farewell";
  }
}

export function qinLead(s:State,key:QinFact, elapsed=0) {
  const later=(months:number,what:string)=>elapsed<months ? (months-elapsed)+"个月后，"+what : what;
  switch(key){
    case "qinOre": case "qinLesson":return "金丹后，可去古渡查探伪帖。";
    case "qinStop":case "qinLost":case "qinRead":case "qinSeek":return later(2,"循印上的火纹去地火炉。");
    case "qinSave":case "qinBoth":return later(3,"去水边查探残阵。");
    case "qinPaid":case "qinCover":return later(2,"炉铺开门，可找她看一看兵器。");
    case "qinMend":return later(2,"留意炉铺寄来的木匣。");
    case "qinGift":return later(1,"可去崖边见她。");
    case "qinScar":case "qinFriends":case "qinSunset":case "qinTea":
      return s.proofChronicle?.entries.some(e=>["cutInk","judgeInk","inkGrave"].includes(e.fact))?"":"待元婴期听松山的母印一案了结，再同她说起古渡。";
    default:return "";
  }
}

export function validQin(s:State,entries:ChronicleEntry[]) {
  for(const [i,e] of entries.entries()){
    if(!isQin(e.fact)) continue;
    if(s.version<158 || s.social.gender!=="male" || e.realm<1) return false;
    const before=entries.slice(0,i);
    const page=nextPage(before,e.month,e.realm);
    if (!page || (!(branches[page] as readonly QinFact[]).includes(e.fact) &&
        !(page==="truth" && e.fact==="qinTea" && before.some(t=>t.fact==="qinSunset")))) return false;
    if(e.fact==="qinTea" && ((s.foundationJourney.bond!=="covenant" && !(s.ties?.decided!==undefined && s.ties.decided>=e.month && ["release","apart"].includes(s.ties.choice??""))) || !s.social.met || s.social.metMonth===null || e.month<s.social.metMonth ||
        s.ties?.loss && s.ties.loss.at<e.month))return false;
    if(e.fact==="qinSunset" && s.age-s.month+e.month<adultAgeMonths)return false;
    if(e.fact==="qinFar" && !before.some(t=>t.fact==="qinSunset"))return false;
    if(e.fact==="qinFall" && (s.status!=="dead" || s.death?.cause!=="listeningSnow" || s.month!==e.month)) return false;
    if(["qinSlay","qinSpare","qinFall"].includes(e.fact) && qinLife(before,e.month).stage!=="元婴")return false;
    if(e.fact==="qinRefuse" && !before.some(t=>t.fact==="bloodEdge"))return false;
  }
  return true;
}
