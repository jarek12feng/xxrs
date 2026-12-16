import {yuKeepsRuler} from "./people-history";
import type { State } from "../world";
import type { NascentJourney } from "./state";

export interface RidgeSurvey {
  turn:"middle"|"south";
  sounded:boolean;
  floated:boolean;
  aligned:boolean;
  axleAt:number|null;
  crossed:boolean;
}

export const ridgeSites = {
  learnBackwater:["pass"], probeRidgeSpan:["pass"], castRidgeFloats:["pass"], alignRidgeRule:["pass"],
  driveRidgeSpan:["pass"], driveRidgeMiddle:["pass"], driveRidgeSouth:["pass"], mendRidgeAxle:["pass"],
  liftRidgeMiddle:["pass"], liftRidgeSouth:["pass"],
} as const;
export type RidgeMove = keyof typeof ridgeSites;
export const isRidgeMove = (kind:string):kind is RidgeMove => Object.hasOwn(ridgeSites,kind);

export function validRidgeSurvey(j:NascentJourney, month?:number) {
  const c=j.voyage.ridgeSurvey;
  if (c===undefined) return true;
  if (!c || !(j.pass?.cleared || j.pilgrimage?.pass) || !["middle","south"].includes(c.turn) ||
      [c.sounded,c.floated,c.aligned,c.crossed].some(value=>typeof value!=="boolean")) return false;
  if (c.axleAt!==null && (!Number.isSafeInteger(c.axleAt) || c.axleAt<0 || month!==undefined && c.axleAt>month)) return false;
  return !c.crossed || j.voyage.backwater && c.axleAt===null;
}

const liftDetail="本体挡住上游来水，分念代轴。车轮还须贴着河床走，才量得出凡车能走的路。";
const rowCopy:Record<RidgeMove,[string,string]> = {
  learnBackwater:["走近漫水的旧桥","北岸车辙拐进水里；南岸卸药棚下，两道新轮印还在往下滴水。"],
  probeRidgeSpan:["以神念探两桩之间","神念能沉到车轮以下，沿两桩间探一次承重的实处。"],
  castRidgeFloats:["并放两枚系线木浮","取一白一红两根细麻线。一枚投主流，另一枚贴北桩背水面放手。"],
  alignRidgeRule:["转旧尺，照平新水痕","尺上三道旧墨都还在。把尺口放到眼下的湿印高度，从岸上重看三桩。"],
  driveRidgeSpan:["沿旧桥面直过","卷起车帘，卸尽货物。你自己执辕，车夫在岸上看着安全绳。"],
  driveRidgeMiddle:["北桩入水，中桩背后转弯","车从北桩内侧入水，到中桩后折向南岸的轮印。"],
  driveRidgeSouth:["北桩入水，绕过南桩才转弯","把车一直送过中桩，绕南桩背面回扣到卸货棚。"],
  mendRidgeAxle:["换轴，再牵车下水","车轮已拖上岸，槽物里夹着断榫。河口木匠备好新轴才能再试。"],
  liftRidgeMiddle:["元婴托轮，在中桩回辕",liftDetail],
  liftRidgeSouth:["元婴托轮，在南桩回辕",liftDetail],
};
const ridgeLift = (k:string) => k==="liftRidgeMiddle" || k==="liftRidgeSouth";
export function ridgeAppeal(s:State) {
  const c=s.nascentJourney.voyage.ridgeSurvey;
  if (!c || c.axleAt===null) return "";
  if (c.axleAt!==s.month) return "木匠已把新轴送到岸上。";
  return c.sounded
    ? "车夫攥着断榫。「仙长，您托着轮，我来记辙。中桩、南桩，在哪儿回辕？」"
    : "车夫抱着断榫。「仙长，能探探桥影底下么？轮子要是还能着地，今儿就能把路量完。」";
}
function oldRoadGesture(s:State) {
  const r=s.adventure.road;
  if (!r.passed) return "";
  switch(r.solution) {
    case "medicine": return "当年过关，你救活了镇风草。这回，细如发丝的水草也没给压倒。";
    case "sword": return "当年你一剑开山，崖石也随之塌了。这回剑气横过整条河，残桩上连片木屑都没掉。";
    case "array": return "还是当年青嶂敲杖的节拍。你屈指轻叩三声，三墩外的白浪一齐矮了下去。";
    default: return "";
  }
}
export function ridgeError(j:NascentJourney, k:RidgeMove):string {
  if (!j.pass.cleared && !j.pilgrimage.pass) return "先让风口最后一车药安稳过关。";
  const c=j.voyage.ridgeSurvey;
  if (k==="learnBackwater") return c ? "你已到过旧桥脚。" : "";
  if (!c) return "先走近青嶂漫水的旧桥。";
  if (c.crossed) return "空车已实过，过河水线已记入湿图。";
  if (ridgeLift(k)) return c.axleAt===null ? "车轴完好，不必以念代轴。" :
    !c.sounded ? "得先探明桥影下的河床，分念才能托住两轮。" : "";
  if (k==="mendRidgeAxle") return c.axleAt===null ? "车轴完好。" : "";
  if (k==="probeRidgeSpan") return c.sounded ? "已探过两根桩之间的河床。" : "";
  if (k==="castRidgeFloats") return c.floated ? "两根试水麻线均已留在桩边。" : "";
  if (k==="alignRidgeRule") return c.aligned ? "旧渡尺已经平贴今日水痕。" : "";
  return c.axleAt!==null ? "榫已裂开，得等岸上的空车换好轴。" : "";
}
export function ridgeMoves(j:NascentJourney):RidgeMove[] {
  return (Object.keys(ridgeSites) as RidgeMove[]).filter(k=>!ridgeError(j,k));
}
export function ridgeMonths(s:State,k:RidgeMove) {
  return k==="mendRidgeAxle" && s.nascentJourney.voyage.ridgeSurvey?.axleAt===s.month ? 1 : 0;
}

export function ridgeSurveyReading(j:NascentJourney,k:RidgeMove):string {
  const c=j.voyage.ridgeSurvey;
  if (!c) return "";
  if (k==="probeRidgeSpan" && c.sounded)
    return "两桩间只有深泥，横梁早沉在轮底以下。贴水白痕是水打在木背上留下的。";
  if (k==="castRidgeFloats" && c.floated) return c.turn==="middle" ?
    "白线绷直往下游走；红线贴住北桩背，在中桩后兜了半圈，末端搭在南岸的湿车辙里。" :
    "白线绷直往下游走；红线擦过中桩，没有回头，到南桩后才弯回卸货棚下。";
  if (k==="alignRidgeRule" && c.aligned) return c.turn==="middle" ?
    "转平渡尺，南桩旧刻已干，中桩背面的新白痕还在泌水。尺口压住新痕，另一头正指向卸货棚。" :
    "转平渡尺，中桩旧刻已经发乌，南桩背面新痕泛白带水。尺口压住新痕，卸货棚正落在回折的尺背线上。";
  return "";
}
export function ridgeSurveyCopy(s:State,k:RidgeMove):[string,string] {
  if (k==="mendRidgeAxle" && !ridgeMonths(s,k)) return ["装回晾好的新车轴","离上次断榫已经过了一轮月。木匠备好的新轴搁在棚下，可当场装车。"];
  return rowCopy[k];
}
export function ridgeField(j:NascentJourney):string {
  const c=j.voyage.ridgeSurvey;
  if (!c) return "越过风口，旧河桥只剩三座墩上的残桩。远岸正卸药箱，北岸车辙却在水边朝上游拐去。";
  if (c.crossed) return "南岸多了一副卸货木架。车铃沿桩背一路摇过来，有人照着湿图给后来的空车引路。";
  if (c.axleAt!==null) return "空车架在卸货棚前，安全绳上挂着断榫。轮轴要等木匠配好，水边的试浮和旧尺仍能去看。";
  return "三座残墩上，旧桩的白痕没在江面下半寸。北岸车辙迎着水绕进来，南岸有两条刚出水的轮印；水色最浅的一线看上去几乎是直的。";
}

export function ridgeAxleMark(s: State) {
  const axleAt=s.nascentJourney.voyage.ridgeSurvey?.axleAt;
  if(axleAt==null) return "";
  const failure=s.log.find(entry=>entry.month===axleAt && entry.text.includes('空车拖回岸上，车轴的榫头已经磕断。'));
  return failure?.text.split('你拉住安全绳')[0] ?? '空车架在卸货棚前，安全绳上挂着断榫。';
}

export function resolveRidgeSurvey(s:State,k:RidgeMove):string {
  const j=s.nascentJourney, t=j.voyage;
  if (k==="learnBackwater") {
    t.ridgeSurvey={turn:s.month%2===0?"middle":"south",sounded:false,floated:false,aligned:false,axleAt:null,crossed:false};
    const road=s.adventure.road;
    const provenance=yuKeepsRuler(s)?"郁青抹去尺旁一道褪色的墨：「那回我把退潮当成涨水了，今日你自己再量一次。」":road.map ? "尺尾烙着药队的印，你在郁青给的图角上见过同一枚。掌尺人请你自己比一比新痕。" : "掌尺人把尺柄递过来，只说这是药铺留下的量水家什。";
    return ridgeField(j)+"棚下挂着一把改过三次墨线的旧渡尺。"+provenance+"岸上空车还拴着安全绳。";
  }
  const c=t.ridgeSurvey!;
  if (k==="probeRidgeSpan" || k==="castRidgeFloats" || k==="alignRidgeRule") {
    if (k==="probeRidgeSpan") c.sounded=true;
    if (k==="castRidgeFloats") c.floated=true;
    if (k==="alignRidgeRule") c.aligned=true;
    return ridgeSurveyReading(j,k);
  }
  if (k==="mendRidgeAxle") {
    c.axleAt=null;
    return "木匠将新轴穿回毂中。空车轻轻一推已能转轮，试过的水线都还在。";
  }
  if (ridgeLift(k)) {
    if ((k==="liftRidgeMiddle")!==(c.turn==="middle")) {
      return (c.turn==="middle" ? "南桩背后，轮下只有翻沙。方才过中桩时，两轮倒是同时一轻。"
        : "中桩背后，横水仍推着轮辋。几片浮叶贴着车身直往南去。")+
        "你一收掌，断轴车稳稳退回原岸。车夫擦去半道湿痕，没往图上落笔。";
    }
    c.axleAt=null;
    c.crossed=true;
    t.backwater=true;
    return "你一掌按低满河白浪，元婴落进两轮之间。"+oldRoadGesture(s)+
      "断轴车贴着"+(c.turn==="middle"?"中桩":"南桩")+"转进回水。你撤掌，白浪复起。车夫照着湿辙独自赶过第二辆车。「这条路，往后咱们自己能走！」";
  }
  if (k==="driveRidgeSpan" || (k==="driveRidgeMiddle")!==(c.turn==="middle")) {
    c.axleAt=s.month;
    return (k==="driveRidgeSpan" ? "桥影底下没有横梁，前轮直接下沉。" : k==="driveRidgeMiddle"
      ? "你在中桩背后转辕，车侧却还顶着急水。贴桩的浮叶擦过车轮，继续往南漂。"
      : "你越过中桩才找回头水。浮叶早在中桩背后折回，越到南桩外，急水已经横着打到车辕。")+
      "你拉住安全绳，空车拖回岸上，车轴的榫头已经磕断。木匠要一月另配一根。药箱和等渡的人都还在岸上。";
  }
  c.crossed=true;
  t.backwater=true;
  const bend=c.turn==="middle" ? "中桩背" : "南桩背";
  return "你牵空车从北桩的短白痕下水，顺着"+bend+"回折，朝卸货棚上岸。两道湿辙恰好接上旧轮印。你在湿图亲手连出三段水路；药夫照着又渡过一辆车。";
}
