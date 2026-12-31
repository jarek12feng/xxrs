import { reunionAvailable } from "../golden-reunion";
import { bereaved, privateEscort, formalSuExchange, publicChartsOnly } from "../ties/record";
import { oathBroken, suGrief } from "./war/record";
import type { State } from "../world";
import type { NascentJourney } from "./state";
export { suSites } from "./legacy-sites";

export interface SuChart {
  waitSince?:number;
  earlyMouth?:"inner"|"outer";
  origin:"public"|"private"|"sound";
  station:"sounding"|"entered"|"salvaged"|"copied";
  grounded:boolean;
  role:"bank"|"escort"|"crew"|null;
  handoff:"none"|"missed"|"ready";
}
// At the old station and in the closing letters, a public handoff stays public.
export const suPublicExchange = formalSuExchange;
export const atSuWater = (s:State) => reunionAvailable(s) && s.foundationJourney.whereabouts!=="missing";

export function validSuChart(j:NascentJourney,world?:State) {
  const l=j.ending.legacy, c=l.chart;
  if (c===undefined) return true;
  if (!c || !["public","private","sound"].includes(c.origin) || !["sounding","entered","salvaged","copied"].includes(c.station)
    || typeof c.grounded!=="boolean" || ![null,"bank","escort","crew"].includes(c.role) || !["none","missed","ready"].includes(c.handoff)
    || !j.boat.landed || (c.earlyMouth!==undefined && c.earlyMouth!=="inner" && c.earlyMouth!=="outer")
    || (!c.earlyMouth || l.pilot!=="none") && !j.voyage.nearRead || (c.role!==null)!==(l.pilot!=="none")) return false;
  if (c.waitSince!==undefined && (!Number.isSafeInteger(c.waitSince) || c.waitSince<0 || world && c.waitSince>world.month || !c.grounded && c.handoff!=="missed")) return false;
  if (c.role!==null && c.station!=="salvaged" && c.station!=="copied" || c.role==="crew" && c.station!=="salvaged") return false;
  if (l.pilot==="returned" && !j.voyage.farRead || c.grounded && !(c.station==="sounding" || l.pilot==="sailed")) return false;
  if (c.handoff!=="none" && l.pilot!=="returned") return false;
  if(world && publicChartsOnly(world))return l.pact==="none" || l.pact==="map";
  return l.pact==="none" || (l.pact==="map" ? c.handoff!=="ready" : c.handoff==="ready");
}

export function stationGreeting(s: State) {
  if (suGrief(s)) return oathBroken(s)
    ? "把尺交给渡工吧。那天阵光一起，我连喊了你两声。你还想听我喊第三声么？"
    : "他那盏领船灯，我收回去了。旧驿还有一处阵眼，你若肯镇，就在渡工的簿上落名。";
  const fourth=s.nascentJourney.fourth;
  if(fourth?.tide){
    if(!privateEscort(s))return fourth.tie==="beloved"?"家里给你留着灯。可你先把护航牌交给渡工吧，这趟船我自己带。":"第四舟的缆还挂在岸边。今日劳你守岸，别上船。";
    if(fourth.end&&fourth.tie==="former")return "贺崇去试北岸的水了。你托起末舟的地方，我留了道白标。瞧见了么？";
    if(fourth.tie==="beloved")return "你在桥头回身那一下，我在船上都看见了。今日还是我掌舵，岸上交给你。";
  }
  if (!bereaved(s) && formalSuExchange(s)) return "道友，请替渡房镇住回水的那一眼。我去量尺，量完将图交给值守的船工。";
  if (!bereaved(s)) return "你瞧，两扇水门都在冒泡，哪边才是回水呢？替我镇住一扇，我下去看尺。";
  const end = s.nascentJourney.ruan?.end;
  const loss = s.ties!.loss!;
  const hearing=s.nascentJourney.hearing;
  if (loss.cause==="betray" && hearing?.decision) return hearing.served
    ? "船债已经销了。你那封信，渡工自会原样送回去。"
    : "两宗的裁书我已收到了。先去看看那条破帆船吧。";
  if (hearing?.su && hearing.decision && loss.cause==="pact") return "我拿回家书了。两宗既已销案，我没别的话说。往后咱们还是分开走吧。";
  if (end === "admit") return "阮芷带来的供词，我见过了。堂上的话，留到开堂再说。水尺交给渡工。";
  if (end === "ally" && loss.cause === "pact") return "阮芷把新谱给我看了。她愿替你守桥，是她的事。请在岸上等渡工。";
  if (end === "ally" && loss.cause === "storm") return "阮芷昨夜来过，在他灵前演了一遍你们补的半招。今日水急，劳你在岸上守标。";
  if (privateEscort(s)) return "上回你送的那一船人，都到驿了。今日我下去看尺，岸上仍托给你。";
  return "今日只测水。你在岸上镇住水门，测完把尺交给渡工。";
}
const ridge = (j:NascentJourney)=>j.voyage.bank==="ridge";
export function suMemory(j:NascentJourney) {
  const l=j.ending.legacy,c=l.chart;
  if (!c || l.pilot!=="returned") return "";
  const origin={public:"老渡工从公图上认出的旧桩",private:"她侧堤底图上那滴旧灯油",sound:"两人从现岸重测的水下旧桩"}[c.origin];
  const station=c.station==="salvaged"?"两位阵师学过的定魂诀":"从旧驿梁下拓回的逆尺";
  const support={bank:"你守的出发标",escort:"你以分念镇住的双阵",crew:"两位阵师守住的外阵"}[c.role!];
  return origin+"、"+station+"和"+support+"，都画进了她署名的归程图。"+(ridge(j)?"青嶂一格水线旁夹着接舟人放低的灯。":"药乡零格水线旁，灯画在芦梢以上。");
}
