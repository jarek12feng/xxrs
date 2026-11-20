import type { State } from "../world";
import { applyEquipmentChange } from "../equipment";
import { settleResources } from "../economy";
import { resolveVoyage, type VoyageMove } from "./voyage-rules";

export type ValleyTool = "divideSpring" | "cutFruit";
export function valleyTool(s: State): ValleyTool | undefined {
  const v = s.nascentJourney.valley;
  if (s.nascentJourney.location !== "valley" || !v.surveyed || v.lured) return;
  if (s.journey.equipped === "sword") return "cutFruit";
  if (s.journey.equipped === "vial" && s.workshop.temper.vial === "flow" && (!v.rill || !v.held || v.startled)) return "divideSpring";
}

export function useValleyTool(s: State, kind: ValleyTool) {
  const v = s.nascentJourney.valley;
  v.held = true;
  v.startled = false;
  if (kind === "divideSpring") {
    v.rill = true;
    return "你把瓶口贴在泉眼，流转纹引开急水。守兽低头饮水，根须在另一股清流里舒展开；碎石涧已没入水下，高石梁露出了背。";
  }
  v.lured = true;
  return "你一剑削断垂向泉外的果梗。守兽追着落枝跃上坡去。" + settlePassage(s,"pickRipe");
}

export function settlePassage(s: State, kind: VoyageMove) {
  const j = s.nascentJourney;
  const note = resolveVoyage(j, kind);
  if (kind === "pickRipe") return note + (settleResources(s, {}, {healing:1}).error ?
    "药囊已满。" : "熟药碾成一服回春散，已收入药囊。");
  if (j.voyage.pair !== "forgeRoot" || !j.voyage.fused || (kind !== "workCurrent" && kind !== "divertVein")) return note;
  const id = s.journey.equipped;
  if (id && s.journey.relics[id] === 1 && !applyEquipmentChange(s,{kind:"refine",id}).error)
    return note + "舟侧那枚器胎吃足了两岸潮力。你趁热将它合入" + (id === "sword" ? "灵剑" : "灵瓶") + "，主器升至二阶。";
  return note + (settleResources(s, {}, {iron:1}).error ? "玄铁料已满，器胎留在渡口。" : "你从舟侧取下淬成的器胎，收得玄铁料一份。");
}
