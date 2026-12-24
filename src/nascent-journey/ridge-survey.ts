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

const liftDetail="本体镇住来水，分念替代受损的梭心。认准回流处，可当场接通阵脉。";
const rowCopy:Record<RidgeMove,[string,string]> = {
  learnBackwater:["走近漫水的旧桥","地脉在桥下分成三股。谁在水底布了回流阵？"],
  probeRidgeSpan:["以神念探两桩之间","神念沉入河床，沿两桩之间寻找阵纹。"],
  castRidgeFloats:["并放两枚系线木浮","取一白一红两根细麻线。一枚投主流，另一枚贴北桩背水面放手。"],
  alignRidgeRule:["转旧尺，照平新水痕","尺上三道旧墨都还在。把尺口放到眼下的湿印高度，从岸上重看三桩。"],
  driveRidgeSpan:["沿旧桥面直过","祭出灵梭，循水面倒映的桥影直贯南岸。"],
  driveRidgeMiddle:["北桩入水，中桩背后转弯","灵梭从北桩入水，到中桩后折向南岸阵眼。"],
  driveRidgeSouth:["北桩入水，绕过南桩才转弯","灵梭越过中桩，绕南桩背面回扣到阵眼。"],
  mendRidgeAxle:["温养梭心","以婴元炼合裂纹，再祭灵梭。"],
  liftRidgeMiddle:["元婴入梭 · 中桩回转",liftDetail],
  liftRidgeSouth:["元婴入梭 · 南桩回转",liftDetail],
};
const ridgeLift = (k:string) => k==="liftRidgeMiddle" || k==="liftRidgeSouth";
export function ridgeAppeal(s:State) {
  const c=s.nascentJourney.voyage.ridgeSurvey;
  if (!c || c.axleAt===null) return "";
  if (c.axleAt!==s.month) return "梭心的裂纹已弥合，可重新祭炼。";
  return c.sounded
    ? "梭中尚容一缕分念。中桩、南桩，在哪儿回转？"
    : "先探桥影下的阵脉，便可以分念代替梭心。";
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
  if (!j.pass.cleared && !j.pilgrimage.pass) return "先平息山口雪罡。";
  const c=j.voyage.ridgeSurvey;
  if (k==="learnBackwater") return c ? "你已到过旧桥脚。" : "";
  if (!c) return "先走近青嶂漫水的旧桥。";
  if (c.crossed) return "三桩阵脉已通，回水纹已烙入识海。";
  if (ridgeLift(k)) return c.axleAt===null ? "梭心完好，无须分念。" :
    !c.sounded ? "先探明桥影下的阵脉，方可以分念代梭心。" : "";
  if (k==="mendRidgeAxle") return c.axleAt===null ? "梭心完好。" : "";
  if (k==="probeRidgeSpan") return c.sounded ? "已探过两根桩之间的河床。" : "";
  if (k==="castRidgeFloats") return c.floated ? "两根试水麻线均已留在桩边。" : "";
  if (k==="alignRidgeRule") return c.aligned ? "旧渡尺已经平贴今日水痕。" : "";
  return c.axleAt!==null ? "梭心受损，可温养，也可先探明阵脉再以分念入梭。" : "";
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
    return "两桩间只有深泥，桥影下的阵纹在正中断作两截。贴水白痕是水打在木背上留下的。";
  if (k==="castRidgeFloats" && c.floated) return c.turn==="middle" ?
    "白线绷直往下游走；红线贴住北桩背，在中桩后兜了半圈，末端搭在南岸的阵纹里。" :
    "白线绷直往下游走；红线擦过中桩，没有回头，到南桩后才弯回南岸阵眼下。";
  if (k==="alignRidgeRule" && c.aligned) return c.turn==="middle" ?
    "转平渡尺，南桩旧刻已干，中桩背面的新白痕还在泌水。尺口压住新痕，另一头正指向南岸阵眼。" :
    "转平渡尺，中桩旧刻已经发乌，南桩背面新痕泛白带水。尺口压住新痕，南岸阵眼正落在回折的尺背线上。";
  return "";
}
export function ridgeSurveyCopy(s:State,k:RidgeMove):[string,string] {
  if (k==="mendRidgeAxle" && !ridgeMonths(s,k)) return ["重聚梭心","梭心已温养一月，可当场聚合。"];
  return rowCopy[k];
}
export function ridgeField(j:NascentJourney):string {
  const c=j.voyage.ridgeSurvey;
  if (!c) return "旧桥只剩三根残桩。你试着放出神念，竟同时从三处听见自己的心跳。";
  if (c.crossed) return "三桩灵光相连。你闭上双眼，回水纹依然烙在识海，指向古渡。";
  if (c.axleAt!==null) return "灵梭已收回。可温养梭心，也可探明阵脉后分念入梭。";
  return "三座残墩上，旧桩的白痕没在江面下半寸。北岸阵纹逆流而上，南岸浮起两点灵光。水色最浅的一线几乎是直的。";
}

export function ridgeAxleMark(s: State) {
  const axleAt=s.nascentJourney.voyage.ridgeSurvey?.axleAt;
  if(axleAt==null) return "";
  const failure=s.log.find(entry=>entry.month===axleAt && entry.text.includes('你收回灵梭，梭心已裂。'));
  return failure?.text.split('你收回灵梭')[0] ?? '灵梭浮在掌中，梭心裂开一线。';
}

export function resolveRidgeSurvey(s:State,k:RidgeMove):string {
  const j=s.nascentJourney, t=j.voyage;
  if (k==="learnBackwater") {
    t.ridgeSurvey={turn:s.month%2===0?"middle":"south",sounded:false,floated:false,aligned:false,axleAt:null,crossed:false};
    const road=s.adventure.road;
    const provenance=yuKeepsRuler(s)?"郁青抹去尺旁一道褪色的墨：「那回我把退潮当成涨水了，今日你自己再量一次。」":road.map ? "尺尾烙着药队的印，你在郁青给的图角上见过同一枚。掌尺人请你自己比一比新痕。" : "掌尺人把尺柄递过来，只说这是药铺留下的量水家什。";
    return ridgeField(j)+"桥边挂着一把改过三次墨线的旧渡尺。"+provenance+"你祭出灵梭，梭尖指向北桩。";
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
    return "你在掌心炼合梭心。梭尾的刻痕一寸寸亮起。";
  }
  if (ridgeLift(k)) {
    if ((k==="liftRidgeMiddle")!==(c.turn==="middle")) {
      return (c.turn==="middle" ? "南桩背后只余翻沙。方才经过中桩，梭身却轻了一瞬。"
        : "中桩背后，横水仍在推挤梭身。几片浮叶直往南去。")+
        "你一收掌，分念携灵梭退回原岸。";
    }
    c.axleAt=null;
    c.crossed=true;
    t.backwater=true;
    return "你一掌按低满河白浪，元婴分出一念，填入梭心。"+oldRoadGesture(s)+
      "灵梭贴着"+(c.turn==="middle"?"中桩":"南桩")+"转入回水。你撤掌，白浪复起。分念裹着一道回水纹归窍，梭心也随之愈合。往后在古渡可凭此辨认暗流。";
  }
  if (k==="driveRidgeSpan" || (k==="driveRidgeMiddle")!==(c.turn==="middle")) {
    c.axleAt=s.month;
    return (k==="driveRidgeSpan" ? "桥影底下的阵纹早已断裂，梭尖一头扎进深泥。" : k==="driveRidgeMiddle"
      ? "你在中桩背后转向，急水撞上梭身。贴桩的浮叶继续往南漂。"
      : "你越过中桩才找回头水。浮叶早在中桩背后折回，越到南桩外，急水越猛。")+
      "你收回灵梭，梭心已裂。可温养一月，或以神念探明阵脉，分念入梭。";
  }
  c.crossed=true;
  t.backwater=true;
  const bend=c.turn==="middle" ? "中桩背" : "南桩背";
  return "灵梭从北桩的短白痕入水，顺着"+bend+"回折，没入南岸阵眼。三桩同时一震，回水纹烙入识海。往后在古渡可凭此辨认暗流。";
}
