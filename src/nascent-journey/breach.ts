import { mainTraining } from "../techniques";
import type { State } from "../world";
import { knockReference } from "./ending-combat";
import type { EndingState, KnockSnapshot, Operation, TrialChoice } from "./ending-state";
import { mooringTool } from "./sky-mooring";

export interface BreachRig {
  tool: "flow" | "edge" | "vial" | "sword" | "bare";
  tied: boolean;
  training: number;
}
export type SplitChoice = "splitSeam" | "splitBrace" | "splitRush";
export function splitChoice(choice:string):choice is SplitChoice {
  return choice==="splitSeam" || choice==="splitBrace" || choice==="splitRush";
}
export function breachRig(s:State):BreachRig {
  const tool=mooringTool(s);
  return {tool:tool==="vial" ? "flow" : tool==="sword" ? "edge" : s.journey.equipped ?? "bare",tied:s.nascentJourney.ending.testedLine,training:mainTraining(s)};
}
export function usesReturn(s:KnockSnapshot) {
  return s.breach?.tool!=="edge" && (s.breach?.tool==="flow" || s.main==="spring" || s.main==="breath");
}
export function canLeaveSeamMark(s:KnockSnapshot) {
  return !!s.breach && !s.breach.tied && s.breach.training===2 && s.foundation>=knockReference.foundation;
}
export function splitOperation(s:KnockSnapshot, choice:SplitChoice):Operation|null {
  if (choice==="splitRush") return s.breach?.tool==="edge" && s.foundation>=knockReference.foundation ? 75 : null;
  if (choice !== (usesReturn(s) ? "splitBrace" : "splitSeam")) return null;
  return canLeaveSeamMark(s) ? 100 : 75;
}
export function hasSeamMark(e:EndingState) {
  return !!e.snapshot?.breach && e.rounds[0]?.operation===100;
}
export function splitRecovery(s:KnockSnapshot) {
  return s.breach?.tool==="flow" ? 75 : 50;
}
export function splitTell(s:KnockSnapshot) {
  const tool=s.breach!.tool;
  if(tool==="edge") return "薄缝初张，剑锋两边的云丝同时绷直。后一股逆浪刚到，刃背已经贴住石壁。门心另有一层硬壳，剑脊正抵着它。";
  if(tool==="flow") return "缝口初张，流转纹上的一圈水全被吸了出去。待云唇回合，第一滴水才沿瓶腹逆着风爬回来。";
  if(s.main==="spring") return "缝口初张时，长春诀的生息被卷出掌心。逆浪回身，一缕青气才贴着掌纹往回走。";
  if(s.main==="breath") return "云唇初张时，吐出的气全散在门外。等云唇快合，一口余息忽然撞回胸口。";
  if(s.main==="blade") return tool==="vial" ? "近处瓶沿的一滴水忽然裂作两半，剑意与云缝同在这一刻绷直。等水滴落，云唇已合。" : "薄缝初张，两道云丝同时绷直，剑意正落在缝上。后一息刃风荡回来，缝已合拢。";
  return "云唇初张，薄处透出对岸的天光。一息之后，碎云卷回去，光也灭了。";
}
export function splitLabel(s:KnockSnapshot, choice:TrialChoice) {
  if(choice==="splitRush") return s.breach?.tool==="edge" ? "横剑撑穿门心" : "迎着门心硬闯";
  const beat=choice==="splitSeam" ? "缝口初张时" : "云唇将合时";
  const tool=s.breach?.tool;
  return beat+(tool==="flow" ? "倾瓶引流" : tool==="edge" ? "压剑入隙" : s.main==="blade" ? "放出剑意" : s.main==="spring" ? "送出生息" : s.main==="breath" ? "吐息穿云" : "踏入薄缝");
}
export function splitMisstep(s:KnockSnapshot, choice:SplitChoice) {
  if(choice==="splitRush") return s.breach?.tool==="edge"
    ? "剑脊抵住门心硬壳，反震却把持剑的手推离石壁。缝边还够得着。"
    : "门心一亮便合紧，正面送去的力撞在整片云壁上。缝边还够得着。";
  if(choice==="splitBrace") return "你等到云唇回卷才出手。两道绷直的云丝已松开，刚才透光的薄缝合上了。";
  if(s.breach?.tool==="flow") return "你在缝口初张时倾瓶，瓶腹的水被吸向门外。第一滴回水尚未贴回流转纹。";
  return s.main==="spring" ? "缝口一张，你便送出生息。青气被卷出掌纹，逆浪还没有回头。"
    : "缝口一张，你便吐气。那一息全散在门外，胸口还没有接到回流。";
}
export function splitReceipt(s:KnockSnapshot, choice:SplitChoice, op:Operation) {
  if(op===0) return "你护着本体挤过门槛，来时的缝在身后封死。";
  if(splitOperation(s,choice)===null) return s.breach?.tool==="flow" ? "流转纹兜住拍回的碎浪。你扶正灵瓶，随最后一股水挤过缝口，没来得及留标。" : "你收回探出去的一掌，让逆浪把本体推过窄缝。身后已没有落手的地方。";
  if(choice==="splitRush") return "元婴稳住反震，你将真元压成一线，沿剑脊贯穿门心。收剑时碎石填满了缝，身后没有留标。";
  if(op===100) return "你已跨过云唇，另一手仍按在旧岸。两股力在掌间相接，门石上留下一道能从天外摸回来的印。";
  return s.breach?.tied ? "一手守着副绳，另一手引本体穿过云唇。绳稳稳牵着人间。" : "本体踏稳，掌力随即收尽。身后的云缝缓缓闭合。";
}
