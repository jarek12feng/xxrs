import type { Move } from "../../combat";
import { combatTools } from "../../equipment";
import type { EquipmentId } from "../../equipment/catalog";
import { equippedRelicRank, type EquipmentContext } from "../../equipment/context";
import { itemArt } from "../../presentation/art";

/** A normal move may show its equipped implement without replaying its active art. */
export function battleImplement(equipment: EquipmentContext | undefined, move: Move | undefined, discerned = false): EquipmentId | undefined {
  if (!equipment || !move) return;
  const tools = combatTools(equipment);
  if (move === "strike") return (["sword", "tideBlade", "cord"] as const).find(tool => tools.includes(tool));
  if (move === "guard") return (["tideSeal", "bell", "vial"] as const).find(tool => tools.includes(tool));
  if (discerned) return (["spiritPearl", "mirror"] as const).find(tool => tools.includes(tool));
}

export function battleImplementImage(tool: EquipmentId, equipment?: EquipmentContext) {
  if (tool !== "sword" && tool !== "vial") return itemArt(tool);
  if (equipment?.journey.equipped !== tool) return itemArt(tool);
  if (equipment.itemGrowth?.reforged[tool]) return itemArt(`reforged-${tool}`);
  return itemArt(tool, equippedRelicRank(equipment));
}
