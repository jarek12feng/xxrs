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
export function splitLabel(s:KnockSnapshot, choice:TrialChoice) {
  if(choice==="splitRush") return s.breach?.tool==="edge" ? "横剑撑穿门心" : "迎着门心硬闯";
  const beat=choice==="splitSeam" ? "缝口初张时" : "云唇将合时";
  const tool=s.breach?.tool;
  return beat+(tool==="flow" ? "倾瓶引流" : tool==="edge" ? "压剑入隙" : s.main==="blade" ? "放出剑意" : s.main==="spring" ? "送出生息" : s.main==="breath" ? "吐息穿云" : "踏入薄缝");
}
