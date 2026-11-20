import { hasSeamMark, splitChoice, splitOperation } from "./breach";
import { knockReference } from "./ending-combat";
import type { EndingState, KnockSnapshot, Operation, TrialChoice, TrialRound } from "./ending-state";

export type GuardChoice = "guardPress" | "guardRecall" | "guardDraught";
export type GuardRescue = "mark" | "line" | "medicine";

export function isGuardChoice(choice:string):choice is GuardChoice {
  return choice==="guardRecall" || choice==="guardPress" || choice==="guardDraught";
}

export function pulseInBody(s:KnockSnapshot, opening:TrialRound) {
  if (opening.choice==="splitRush" || s.breach?.tool==="flow") return true;
  return splitChoice(opening.choice) && splitOperation(s,opening.choice)===null;
}

export function guardOperation(s:KnockSnapshot, opening:TrialRound, choice:GuardChoice):Operation|null {
  if (choice==="guardDraught") return s.medicine>0 ? 100 : null;
  if (pulseInBody(s,opening)) {
    if (choice!=="guardPress") return null;
    return s.foundation>=knockReference.foundation ? 100 : 75;
  }
  if (choice!=="guardRecall") return null;
  return s.ward ? 100 : 75;
}

export function guardAnchor(e:EndingState):"mark"|"line"|undefined {
  if (hasSeamMark(e)) return "mark";
  if (e.testedLine) return "line";
}

export function spentGuardAnchor(e:EndingState) {
  const aid=e.rounds[1]?.guardRescue;
  return aid==="line" || aid==="mark";
}

export function validGuardRound(e:EndingState, r:TrialRound, expected:Operation|null) {
  if (expected!==null) return r.operation===expected && r.guardRescue===undefined;
  if (r.choice==="guardDraught") return false;
  if (r.operation===0) return r.guardRescue===undefined;
  if (r.guardRescue==="medicine") return r.operation===100 && e.snapshot!.medicine>0;
  return r.operation===75 && r.guardRescue!==undefined && r.guardRescue===guardAnchor(e);
}

export function guardTell(s:KnockSnapshot, opening:TrialRound) {
  if (!pulseInBody(s,opening))
    return "靴底的砂纹纹丝不动。你抬手，石上的影子已经抬起，云外那一层却慢了半拍，还拖着一截细光。";
  const start=s.breach?.tool==="flow" ? "刚才卷回瓶中的那股水猛地撞上腕骨。" : "门唇从身后合拢，撞得你膝下一沉。";
  return start+"你抬手，重影与五指严丝合缝；脚底的石粉却随着每一次脉跳往外崩。";
}

export const guardLabels:Record<GuardChoice,string> = {
  guardRecall:"收回云外的婴影",
  guardPress:"按住震动的本脉",
  guardDraught:"服一枚养神丹",
};

export function guardReceipt(round:TrialRound) {
  switch(round.guardRescue) {
    case "medicine": return "你咬开养神丹，药气贯通婴身。胸口的余震渐渐平息。";
    case "mark": return "门石上的五指印一一熄灭，最后一丝掌力送回丹田。元婴稳住，旧岸的印已经用尽。";
    case "line": return "你把副绳从旧岸抽回，绕腕一匝，带偏的气息循绳归身。岸桩上只剩一个空结。";
  }
  if (round.operation===0) return "你把震力引进经脉，带着门伤稳住元婴。";
  if (round.choice==="guardDraught") return "一枚养神丹在舌底化开。两道影子合在脚边，石粉也静了。";
  return round.choice==="guardRecall" ? "云外的五指终于跟上你的手，迟了半拍的婴影合在眉心。" : "你按住跳动的本脉，第二圈石粉落回原处。手背上的婴影始终跟着你。";
}

export function guardMisstep(choice:TrialChoice) {
  return choice==="guardRecall" ? "影子原本就贴着你，收念后脚下又崩开一道砂圈。" : "石粉静了，云外那只手却还悬着，迟迟没有落回你的袖口。";
}
