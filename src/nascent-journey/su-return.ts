import { suSites } from "./legacy-sites";
export { suSites } from "./legacy-sites";
import { reunionAvailable } from "../golden-reunion";
import {bereaved,privateEscort,formalSuExchange,publicChartsOnly} from "../ties/record";
import { oathBroken, suGrief } from "./war/record";
import type { State } from "../world";
import type { NascentJourney } from "./state";

export interface SuChart {
  waitSince?:number;
  earlyMouth?:"inner"|"outer";
  origin:"public"|"private"|"sound";
  station:"sounding"|"entered"|"salvaged"|"copied";
  grounded:boolean;
  role:"bank"|"escort"|"crew"|null;
  handoff:"none"|"missed"|"ready";
}

export type SuMove = keyof typeof suSites;
export const isSuMove = (k:string):k is SuMove=>Object.hasOwn(suSites,k);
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

export function suError(s:State,k:SuMove) {
  const j=s.nascentJourney, e=j.ending, l=e.legacy, c=l.chart;
  if (s.status!=="alive" || e.outcome!=="none" || e.snapshot || l.pact!=="none" || !atSuWater(s)) return "她的船此刻不在这段潮路。";
  if (k==="inspectSuStation") return !j.boat.landed || j.voyage.pair!=="none" && !j.voyage.nearRead ? "与本班空舟同测，须先看启航岸的水尺。" :
    l.pilot!=="none" || c ? "驿口已经勘过。" : "";
  // A v76/77 captain who had already set off can still finish her recorded voyage.
  if (!c) return l.pilot==="sailed" && k==="meetSuPilot" ? "" : "到古渡旧驿前比对两岸的水痕。";
  if (k==="suRefloat") return c.grounded && (l.pilot==="sailed" ? j.location==="trialBank" : j.location==="ferry") ? "" : "水门并未闭合。";
  if (c.grounded) return "幻岸未散，须等下一轮大潮才能续测。";
  if (k==="suPostInner" || k==="suPostOuter") return c.station==="sounding" ? "" : "错层水门已经镇住。";
  if (k==="suSavePilot" || k==="suCopyBearing") return c.station==="entered" ? "" : "先找到仍与旧驿相通的水口。";
  if (k==="launchSuPilot" || k==="escortSuPilot" || k==="crewSuPilot") {
    if(k==="escortSuPilot"&&!privateEscort(s)&&j.war?.feud!=="honor")return "她谢绝私下合阵。可在岸上守标，或请阵师接手。";
    if (!j.voyage.nearRead) return "两岸启航尺有了实测，再与她相约试航。";
    if (l.pilot!=="none" || !["salvaged","copied"].includes(c.station)) return "她还要把旧驿的归向校好再开舟。";
    return k==="crewSuPilot" && c.station!=="salvaged" ? "阵师未学定魂诀，不能代守阵眼。" : "";
  }
  if (k==="meetSuPilot" || k==="suHighLamp") return l.pilot==="sailed" && j.voyage.farRead ? "" : "她须亲自放舟，你也须量过接舟岸的尺。";
  if (k==="suRetryWatch") return c.handoff==="missed" ? "" : "阵眼尚稳，不必等下次潮。";
  return l.pilot==="returned" && c.handoff==="none" ? "" : "须亲见她回航，再让学徒试掌一班。";
}
const ridge = (j:NascentJourney)=>j.voyage.bank==="ridge";
export const innerMouth=(j:NascentJourney)=>j.ending.legacy.chart?.earlyMouth ? j.ending.legacy.chart.earlyMouth==="inner" : ridge(j);
export function suReading(s:State,k:SuMove):string {
  const j=s.nascentJourney;
  const near=innerMouth(j) ? "旧门外口漂满顺流芦花，内眼吐出来的却是驿灯用过的黑油。" : "旧门内眼堵着枯叶，外口翻起一丝驿灯烧过的黑油。";
  const far=ridge(j) ? "青嶂尺湿一格。高处正照着山壁的倒影，俯到水线才看得见她舟尾的白绳。" : "药乡水落零格。低处的光全陷进芦墙的倒影，抬眼能越过芦梢看见她的白帆。";
  const hand=ridge(j) ? "学徒正试着合阵。第一响，阵眼已露，第二响时，天炉倒影又将它遮住。" : "学徒正试着合阵。第一响只有倒影，第二响时阵眼才露出来。";
  const gift=s.goldenStory.reunion.given;
  if (k==="suPostInner" || k==="suPostOuter") return near + (gift==="seal" ? "镇渊印正亮，认错水门也可立即重试。" : "");
  if (k==="meetSuPilot" || k==="suHighLamp") return far + (gift==="lamp" ? "照虚灯透出双点微光，举错灯也能破幻。" : "");
  if (k==="suTeachOne" || k==="suTeachTwo") return hand + (gift==="seal" ? "她祭起镇渊印，失手可再试。" : "");
  return "";
}

export function suStationReading(s: State): string {
  const l = s.nascentJourney.ending.legacy;
  const c = l.chart;
  if (!c) return "";
  if (c.grounded && l.pilot === "none") return "水门重叠，神识暂时无法探入。" +
    (suMonths(s, "suRefloat") ? "须等下一轮大潮。" : "新潮已到，可以再探。");
  if (c.station === "entered") return "水门已稳。苏婉宁左掌按住沉驿逆尺，右手掐诀。梁下两道神魂仍困在阵中。";
  if (c.station === "salvaged") return "两道生魂已归体。获救的阵师跟她学了定魂诀。沉驿逆尺的拓记指向云外天炉。";
  if (c.station === "copied") return "沉驿逆尺先拓了下来，阵师的神魂随后循阵返回。拓片上的旧窗正对云外天炉。";
  return "";
}

export function suWatchReading(s: State): string {
  const c = s.nascentJourney.ending.legacy.chart;
  if (c?.handoff === "ready") return "学徒独自合拢水门。他的名字已写在苏婉宁的阵图旁。";
  if (c?.handoff === "missed") return "弟子落诀偏了一拍。苏婉宁亲自封住了逆潮。" +
    (suMonths(s, "suRetryWatch") ? "再等一轮潮。" : "新一轮潮已到，学徒可以重新试掌。");
  return "";
}

export function suReturnReading(s: State): string {
  const j = s.nascentJourney;
  const l = j.ending.legacy;
  if (l.pilot === "sailed" && l.chart?.grounded) return "灯影落入幻岸，水门已经闭合。" +
    (suMonths(s, "suRefloat") ? "等大潮重开水门。" : "新潮已到，可再开水门。");
  const memory = suMemory(j);
  return memory ? "苏婉宁独自认水靠岸，已在归程图上署名。" + memory : "";
}

export function suCopy(s:State,k:SuMove):[string,string] {
  const c=s.nascentJourney.ending.legacy.chart;
  switch(k) {
    case "inspectSuStation":return suPublicExchange(s)?["循公图勘沉江旧驿","沿系绳到驿口，先看两扇水门。"]:["随苏婉宁勘沉江旧驿", "沿系绳到驿口，先看两扇水门。"];
    case "suPostInner":return ["镇住内眼",""];
    case "suPostOuter":return ["镇住外口",""];
    case "suSavePilot":return ["撑开水门 · 先引生魂","她先引两道生魂归窍，再下沉驿取法。获救阵师可替她守阵。"];
    case "suCopyBearing":return ["替她守住刻尺的光","她先拓全逆潮方位，两道生魂待潮退后由守阵人接回。"];
    case "launchSuPilot":return ["留神念为她引路","她入定神游，你在岸上留一缕神念作归标。"];
    case "escortSuPilot":return s.nascentJourney.war?.feud==="honor"
      ? ["在公簿落名，镇住外阵","你接过阵旗，独镇两处外阵。"]
      : ["分念镇住双阵","你以分念定住两重水门。循哪一道灵脉入阵，由她自己决定。"];
    case "crewSuPilot":return ["将外阵交给两位阵师","获救的阵师认得她的定魂诀。此番由他们守阵。"];
    case "meetSuPilot":return [c ? "沿水线放低引魂灯" : "看她沿暗尺独自返航",""];
    case "suHighLamp":return ["把引魂灯举到高处",""];
    case "suRefloat":return [suMonths(s,k) ? "候潮重开水门" : "趁新潮重开水门", ""];
    case "suRetryWatch":return [suMonths(s,k) ? "候潮再试" : "重启旧阵", ""];
    case "suTeachOne":return ["让学徒听一响合阵",""];
    case "suTeachTwo":return ["让学徒等两响合阵",""];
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
    if (suPublicExchange(s)) {
      const approach = source === "private" ? "渡工照着侧堤旧图找到水下的桩。" : origin;
      return approach + "苏婉宁用篙尖拨开水面的黑渍。「驿里的油瓮还在梁下。看哪一眼往外吐灯油。」渡工把公簿摊在岸边，等你记下水门的方位。";
    }
    return origin+"苏婉宁捻开水边一圈黑渍：“驿里照夜的油瓮还沉在梁下。得找出从驿里往外吐水的那一眼。”她把古渡药驿的收信格写在拓纸角上：“哪天咱俩走岔了，你就把图寄到这儿吧。我来取。”你把药驿的字样抄进自己的舟簿。";
  }
  const c=l.chart;
  if(!c) {l.pilot="returned";return "苏婉宁沿旧测记独掌回舟，把归线添在暗尺背后。";}
  if(k==="suPostInner" || k==="suPostOuter") {
    if ((k==="suPostInner")!==innerMouth(j) && s.goldenStory.reunion.given==="seal")
      return "水门猛然反扣。苏婉宁催动你送的镇渊印，反借逆潮震开石梁。可重选水门，不必候潮。";
    if ((k==="suPostInner")!==innerMouth(j)) {c.grounded=true;c.waitSince=s.month;return "错层水门将你的神识卷进石梁倒影。苏婉宁一指截断牵连，须等一月才能重探。";}
    c.station="entered";return "你镇住涌出灯油的水门。苏婉宁沉入旧驿，掌下逆尺一颤，梁后竟浮出两道离体的生魂。";
  }
  if(k==="suSavePilot" || k==="suCopyBearing") {
    c.station=k==="suSavePilot"?"salvaged":"copied";
    return (k==="suSavePilot"?"她先引生魂归窍，传两位阵师定魂诀，再潜入水门拓下逆尺。":"她把沉驿逆尺拓到袖里，守阵人趁潮退引回两道生魂。拓片上两道水门相叠，最后一段回潮仍要她自己开舟试。")+"她把归尺迎着天光立起。水下旧窗恰好框住云外天炉，回星墟的方位落在你们手中的拓纸上。";
  }
  if (k==="suRefloat") {c.grounded=false;delete c.waitSince;return "退潮带走了最后一重幻影。苏婉宁再展逆尺，两岸重新映入识海。";}
  if (k==="launchSuPilot" || k==="escortSuPilot" || k==="crewSuPilot") {
    c.role=k==="launchSuPilot"?"bank":k==="escortSuPilot"?"escort":"crew";l.pilot="sailed";
    return suCopy(s,k)[1]+"苏婉宁把测尺横放在膝边，自己解去最后一扣舟缆。";
  }
  if(k==="meetSuPilot" || k==="suHighLamp") {
    if ((k==="meetSuPilot")!==ridge(j) && s.goldenStory.reunion.given==="lamp")
      return "引魂灯落进倒影。她挑亮你送的照虚灯，双星一合，幻岸碎成水光。可重新定位，不必候潮。";
    if ((k==="meetSuPilot")!==ridge(j)) {c.grounded=true;c.waitSince=s.month;return "引魂灯落进倒影。她在幻岸合拢前撤回神识。水门已闭，须候一月重试。";}
    l.pilot="returned";
    if (suGrief(s))return oathBroken(s)
      ? "你交出引魂灯，学徒在公簿上勾去了这一班。船头的帘子始终垂着。"
      : "苏婉宁点过船上的人，隔水向你一揖。渡工收了旗，她的船便离岸了。";
    if(suPublicExchange(s))return privateEscort(s)?"她把桨交给学徒，向你还了一礼。「这一程，多谢。」":"苏婉宁靠岸后，把实测的水深交给了轮值弟子。你在公簿上看见了她的字。";
    return "灯影错开，苏婉宁的神识穿透了最后一道幻岸。她睁开眼，朝你一笑。「回来了。你猜我从水底看见了什么？整座天炉，倒着悬在咱们头顶上。」";
  }
  if (k==="suRetryWatch") {c.handoff="none";delete c.waitSince;return "水门重开，苏婉宁让弟子再试一回。";}
  if ((k==="suTeachOne")!==ridge(j) && s.goldenStory.reunion.given==="seal")
    return "弟子落诀错了一拍。苏婉宁翻转镇渊印，逆潮折回阵眼。「听清了，再来。」";
  if ((k==="suTeachOne")!==ridge(j)) {c.handoff="missed";c.waitSince=s.month;return "弟子落诀时，阵眼已偏。苏婉宁亲自封住逆潮，下月才能再试。";}
  c.handoff="ready";
  return "弟子两指一合，云外天炉的倒影恰好落入阵心。苏婉宁将阵图递给他。「稳了。来，把你的名字也写上去。」";
}
export function suMemory(j:NascentJourney) {
  const l=j.ending.legacy,c=l.chart;
  if (!c || l.pilot!=="returned") return "";
  const origin={public:"老渡工从公图上认出的旧桩",private:"她侧堤底图上那滴旧灯油",sound:"两人从现岸重测的水下旧桩"}[c.origin];
  const station=c.station==="salvaged"?"两位阵师学过的定魂诀":"从旧驿梁下拓回的逆尺";
  const support={bank:"你守的出发标",escort:"你以分念镇住的双阵",crew:"两位阵师守住的外阵"}[c.role!];
  return origin+"、"+station+"和"+support+"，都画进了她署名的归程图。"+(ridge(j)?"青嶂一格水线旁夹着接舟人放低的灯。":"药乡零格水线旁，灯画在芦梢以上。");
}
