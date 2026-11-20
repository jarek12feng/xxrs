import {
  applyEquipmentChange,
  equipmentChangeError,
  tempers,
} from "../equipment";
import type { State } from "../world";

export const bridgePatterns = {
  forgeKeen: { id: "sword", temper: "keen" },
  forgeArray: { id: "sword", temper: "array" },
  forgeShell: { id: "vial", temper: "shell" },
  forgeFlow: { id: "vial", temper: "flow" },
} as const;
export type ForgePattern = keyof typeof bridgePatterns;
export const isForgePattern = (kind: string): kind is ForgePattern =>
  Object.hasOwn(bridgePatterns, kind);
export function bridgePatternCopy(kind: ForgePattern) {
  const p = bridgePatterns[kind];
  const mark =
    p.id === "sword" ? tempers.sword[p.temper] : tempers.vial[p.temper];
  return {
    label: `给${p.id === "sword" ? "灵剑" : "灵瓶"}刻${mark.name}`,
    detail: `覆盖此器旧纹。${mark.hint}借台改纹不耗玄铁。`,
  };
}
export function bridgePatternError(s: State, kind: ForgePattern) {
  const f = s.nascentJourney.furnace;
  if (f.outcome === "none" || f.bridgeBroken)
    return "须先分定余火，并保住通向外台的炉桥。";
  return equipmentChangeError(s, { kind: "temper", ...bridgePatterns[kind] });
}
export function temperOnBridge(s: State, kind: ForgePattern) {
  const change = { kind: "temper", ...bridgePatterns[kind] } as const;
  const { error } = applyEquipmentChange(s, change);
  if (error) throw new Error(error);
  return `你走过悬桥，借外台的阴模${bridgePatternCopy(kind).label}。器物收回手里，炉台留下来，下次仍可换纹。`;
}
export function salvageBlade(s: State) {
  const rank = s.journey.relics.sword;
  if (rank >= 2) {
    if (s.workshop.iron >= 1e9) return "玄铁已经装满，剑坯沉入云海。";
    s.workshop.iron++;
    return "灵剑已是二阶，你收回坯中可用的玄铁料一份。";
  }
  const { error } = applyEquipmentChange(s, {
    kind: rank ? "refine" : "acquire",
    id: "sword",
  });
  if (error) throw new Error(error);
  return rank
    ? "坯中剑骨并入原剑，灵剑升到二阶。"
    : "你从坠落的桥骨中挑起烧红的剑坯，淬成一阶灵剑，收入行囊。";
}
