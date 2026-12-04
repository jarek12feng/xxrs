import { reunionAvailable } from "../golden-reunion";
import type { State } from "../world";
import type { JourneyPlace, NascentJourney } from "./state";

export interface SuChart {
  waitSince?:number;
  earlyMouth?:"inner"|"outer";
  origin:"public"|"private"|"sound";
  station:"sounding"|"entered"|"salvaged"|"copied";
  grounded:boolean;
  role:"bank"|"escort"|"crew"|null;
  handoff:"none"|"missed"|"ready";
}

export const suSites = {
  inspectSuStation:["ferry"],suPostInner:["ferry"],suPostOuter:["ferry"],suSavePilot:["ferry"],suCopyBearing:["ferry"],
  launchSuPilot:["ferry"],escortSuPilot:["ferry"],crewSuPilot:["ferry"],suRefloat:["ferry","trialBank"],
  meetSuPilot:["trialBank"],suHighLamp:["trialBank"],suTeachOne:["trialBank"],suTeachTwo:["trialBank"],suRetryWatch:["trialBank"],
} satisfies Record<string,JourneyPlace[]>;
export type SuMove = keyof typeof suSites;
export const isSuMove = (k:string):k is SuMove=>Object.hasOwn(suSites,k);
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
  return l.pact==="none" || (l.pact==="map" ? c.handoff!=="ready" : c.handoff==="ready");
}

export function suError(s:State,k:SuMove) {
  const j=s.nascentJourney, e=j.ending, l=e.legacy, c=l.chart;
  if (s.status!=="alive" || e.outcome!=="none" || e.snapshot || l.pact!=="none" || !atSuWater(s)) return "她的船此刻不在这段潮路。";
  if (k==="inspectSuStation") return !j.boat.landed || j.voyage.pair!=="none" && !j.voyage.nearRead ? "与本班空舟同测，须先看启航岸的水尺。" :
    l.pilot!=="none" || c ? "驿口已经勘过。" : "";
  // A v76/77 captain who had already set off can still finish her recorded voyage.
  if (!c) return l.pilot==="sailed" && k==="meetSuPilot" ? "" : "到古渡旧驿前比对两岸的水痕。";
  if (k==="suRefloat") return c.grounded && (l.pilot==="sailed" ? j.location==="trialBank" : j.location==="ferry") ? "" : "眼前无人搁在浅滩。";
  if (c.grounded) return "舟底搁浅，要等下一轮大潮才能续测。";
  if (k==="suPostInner" || k==="suPostOuter") return c.station==="sounding" ? "" : "错层水门已经镇住。";
  if (k==="suSavePilot" || k==="suCopyBearing") return c.station==="entered" ? "" : "先找到仍与旧驿相通的水口。";
  if (k==="launchSuPilot" || k==="escortSuPilot" || k==="crewSuPilot") {
    if (!j.voyage.nearRead) return "两岸启航尺有了实测，再与她相约试航。";
    if (l.pilot!=="none" || !["salvaged","copied"].includes(c.station)) return "她还要把旧驿的归向校好再开舟。";
    return k==="crewSuPilot" && c.station!=="salvaged" ? "渡工还在守自己的药驳，未随你们走过这条航线。" : "";
  }
  if (k==="meetSuPilot" || k==="suHighLamp") return l.pilot==="sailed" && j.voyage.farRead ? "" : "她须亲自放舟，你也须量过接舟岸的尺。";
  if (k==="suRetryWatch") return c.handoff==="missed" ? "" : "药船还在正班，不必等下次潮。";
  return l.pilot==="returned" && c.handoff==="none" ? "" : "须亲见她回航，再让学徒试掌一班。";
}
const ridge = (j:NascentJourney)=>j.voyage.bank==="ridge";
export const innerMouth=(j:NascentJourney)=>j.ending.legacy.chart?.earlyMouth ? j.ending.legacy.chart.earlyMouth==="inner" : ridge(j);
export function suReading(s:State,k:SuMove):string {
  const j=s.nascentJourney;
  const near=innerMouth(j) ? "旧门外口漂满顺流芦花，内眼吐出来的却是驿灯用过的黑油。" : "旧门内眼堵着枯叶，外口翻起一丝驿灯烧过的黑油。";
  const far=ridge(j) ? "青嶂尺湿一格。高处正照着山壁的倒影，俯到水线才看得见她舟尾的白绳。" : "药乡水落零格。低处的光全陷进芦墙的倒影，抬眼能越过芦梢看见她的白帆。";
  const hand=ridge(j) ? "学徒在试候渡潮。第一声后绳尾已松，第二声时回涡又把空舟推回礁边。" : "学徒在试候渡潮。第一声后船尾仍被芦根绊住，第二声时绳尾才从水里浮起来。";
  if (k==="suPostInner" || k==="suPostOuter") return near;
  if (k==="meetSuPilot" || k==="suHighLamp") return far;
  if (k==="suTeachOne" || k==="suTeachTwo") return hand;
  return "";
}

export function suStationReading(s: State): string {
  const l = s.nascentJourney.ending.legacy;
  const c = l.chart;
  if (!c) return "";
  if (c.grounded && l.pilot === "none") return "测舟搁浅，泥滩上还留着擦过船底的印子。" +
    (suMonths(s, "suRefloat") ? "须等下一轮大潮。" : "新潮已到，可以解浅重试。");
  if (c.station === "entered") return "水门已稳。苏婉宁一手按住沉驿逆尺，一手握着药驳抛来的绳。药驳还卡在横梁后。";
  if (c.station === "salvaged") return "药驳先出了横梁，获救的渡工跟她练过停篙。沉驿逆尺的拓记指向云外天炉。";
  if (c.station === "copied") return "沉驿逆尺先拓了下来，药驳随后由慢水送出。拓片上的旧窗正对着云外天炉。";
  return "";
}

export function suWatchReading(s: State): string {
  const c = s.nascentJourney.ending.legacy.chart;
  if (c?.handoff === "ready") return "轮值簿记着学徒独自接回药船的那一班。苏婉宁已把引舟、停篙的班次交给他。";
  if (c?.handoff === "missed") return "药船刮过浅礁，苏婉宁接回了这一班。" +
    (suMonths(s, "suRetryWatch") ? "要补舷板，再等一轮潮。" : "新一轮潮已到，学徒可以重新试掌。");
  return "";
}

export function suReturnReading(s: State): string {
  const j = s.nascentJourney;
  const l = j.ending.legacy;
  if (l.pilot === "sailed" && l.chart?.grounded) return "接舟的灯落进了倒影，测舟搁在浅湾。苏婉宁及时收舵，船上的人都平安。" +
    (suMonths(s, "suRefloat") ? "等大潮再接船。" : "新潮已到，可先解浅再接船。");
  const memory = suMemory(j);
  return memory ? "苏婉宁独自认水靠岸，已在归程图上署名。" + memory : "";
}

export function suCopy(s:State,k:SuMove):[string,string] {
  const c=s.nascentJourney.ending.legacy.chart;
  switch(k) {
    case "inspectSuStation":return ["随苏婉宁勘沉江旧驿", "沿系绳到驿口，先看两扇水门。"];
    case "suPostInner":return ["镇住内眼",""];
    case "suPostOuter":return ["镇住外口",""];
    case "suSavePilot":return ["把水门撑到药驳过去","她先把活人带出来，自己过后再下驿学法。渡工能留下随她练船。"];
    case "suCopyBearing":return ["替她守住刻尺的光","她先拓全逆潮方位，渡工留在药驳上候慢水，稍后由原渡接走。"];
    case "launchSuPilot":return ["在岸上守她的出发标","她在船头掌舵，你留在旧驿替她守着出发的一线灯。"];
    case "escortSuPilot":return ["护她船外的两道浪","你只护舟侧回压，决定取哪一道水、何时转舵，由她自己掌握。"];
    case "crewSuPilot":return ["交班给练过船的渡工","旧驿一同出来的渡工已认得她的手势。这程由他们随船。"];
    case "meetSuPilot":return [c ? "沿水线放低接舟灯" : "看她沿暗尺独自返航",""];
    case "suHighLamp":return ["把接舟灯举到高处",""];
    case "suRefloat":return [suMonths(s,k) ? "候大潮解浅" : "趁新潮解浅", ""];
    case "suRetryWatch":return [suMonths(s,k) ? "补舷候班" : "在补好的药船上重开一班", ""];
    case "suTeachOne":return ["让学徒听一响松缆",""];
    case "suTeachTwo":return ["让学徒等两响松缆",""];
  }
}
export function suMonths(s:State,k:SuMove) {
  const since=s.nascentJourney.ending.legacy.chart?.waitSince ?? s.month;
  return (k==="suRefloat" || k==="suRetryWatch") && s.month===since ? 1 : 0;
}
export function resolveSu(s:State,k:SuMove) {
  const j=s.nascentJourney,l=j.ending.legacy;
  if(k==="inspectSuStation") {
    const source=s.goldenStory.reunion.sharing ?? (s.foundationJourney.heroine.map==="public" ? "public" : "sound");
    l.chart={...(!j.voyage.nearRead ? {earlyMouth:s.month%2===0 ? "inner" as const : "outer" as const} : {}),origin:source,station:"sounding",grounded:false,role:null,handoff:"none"};
    const origin={private:"她摊开侧堤私留的底图，原笔下有一滴旧灯油。",public:"看公图的老渡工领你们到被芦丛盖住的旧桩。",sound:"无人认得旧桩，你们一尺一尺从现岸量回水下。"}[source];
    return origin+"苏婉宁捻开水边一圈黑渍：“驿里照夜的油瓮还沉在梁下。得找出从驿里往外吐水的那一眼。”她把古渡药驿的收信格写在拓纸角上：“哪天各走一程，图往这里寄，我在这儿取。”你把药驿的字样抄进自己的舟簿。";
  }
  const c=l.chart;
  if(!c) {l.pilot="returned";return "苏婉宁沿旧测记独掌回舟，把归线添在暗尺背后。";}
  if(k==="suPostInner" || k==="suPostOuter") {
    if ((k==="suPostInner")!==innerMouth(j)) {c.grounded=true;c.waitSince=s.month;return "错层水门露出一地干泥。她抢在倒悬的石梁前收舵，测舟坐滩；须候一月大潮再下水。";}
    c.station="entered";return "你镇住涌出灯油的水门。苏婉宁沿测绳沉到旧驿，一手按住残尺，一手接住困在横梁后的药驳抛来的绳。";
  }
  if(k==="suSavePilot" || k==="suCopyBearing") {
    c.station=k==="suSavePilot"?"salvaged":"copied";
    return (k==="suSavePilot"?"她先送药驳出水门，又潜回门后拓出尺背的归法。获救渡工跟她一同把舟转过三道暗弯，学会了她的停篙手势。":"她把沉驿逆尺拓到袖里，再领慢水把药驳推出梁外。拓片上两道水门相叠，最后一段回潮仍要她自己开舟试。")+"她把归尺迎着天光立起。水下旧窗恰好框住云外天炉，回星墟的方位落在你们手中的拓纸上。";
  }
  if (k==="suRefloat") {c.grounded=false;delete c.waitSince;return "潮已涨过上回的吃水刻痕，船底重新浮起。她沿白绳把你喊到上次触底的吃水刻线前，重新找回水路。";}
  if (k==="launchSuPilot" || k==="escortSuPilot" || k==="crewSuPilot") {
    c.role=k==="launchSuPilot"?"bank":k==="escortSuPilot"?"escort":"crew";l.pilot="sailed";
    return suCopy(s,k)[1]+"苏婉宁把测尺横放在膝边，自己解去最后一扣舟缆。";
  }
  if(k==="meetSuPilot" || k==="suHighLamp") {
    if ((k==="meetSuPilot")!==ridge(j)) {c.grounded=true;c.waitSince=s.month;return "接舟灯落在倒影里。她辨出两盏灯相对不动，截住船头，没有把一船人带上假岸。测舟搁进浅湾，要候一月才能再接。";}
    l.pilot="returned";
    return "灯影错开了。苏婉宁独自把船横过尾潮，沿旧驿尺背的归线靠岸。缆绳系稳，她朝你笑了：“回来了。方才最后那一转，我还真捏了把汗。”";
  }
  if (k==="suRetryWatch") {c.handoff="none";delete c.waitSince;return "缝好舷板的药船又进了湾。她搭住船帮，让学徒重新试掌一班。";}
  if ((k==="suTeachOne")!==ridge(j)) {c.handoff="missed";c.waitSince=s.month;return "学徒一解缆，船尾便刮过浅礁。苏婉宁接回药船，下一个月还得亲自守岗。等药船修好，学徒才能再试。";}
  c.handoff="ready";
  return "船尾脱开浅礁。苏婉宁站在岸上，看学徒收索、认岸、接完一班。她把轮值簿递给他：“这班接得真稳。簿子收好，往后你来记。”";
}
export function suMemory(j:NascentJourney) {
  const l=j.ending.legacy,c=l.chart;
  if (!c || l.pilot!=="returned") return "";
  const origin={public:"老渡工从公图上认出的旧桩",private:"她侧堤底图上那滴旧灯油",sound:"两人从现岸重测的水下旧桩"}[c.origin];
  const station=c.station==="salvaged"?"药驳渡工学过的停篙手势":"从旧驿梁下拓回的逆尺";
  const support={bank:"你守的出发标",escort:"你替她护住的双浪",crew:"随她独航的那班渡工"}[c.role!];
  return origin+"、"+station+"和"+support+"，都画进了她署名的归程图。"+(ridge(j)?"青嶂一格水线旁夹着接舟人放低的灯。":"药乡零格水线旁，灯画在芦梢以上。");
}
