import { activeCombatScale } from "../combat";
import { controlCapacity, maxControlCapacity, spiritReadiness } from "../spirit";
import { equipmentCatalog, type EquipmentId } from "./catalog";
import type { EquipmentContext } from "./context";
export const controlCosts: Record<EquipmentId, number> = {
  sword: 2,
  vial: 2,
  bell: 2,
  cord: 2,
  mirror: 4,
  tideBlade: 10,
  tideSeal: 8,
  spiritPearl: 6,
};
export const artifactIds = ["tideSeal", "spiritPearl", "tideBlade"] as const;

// Permanent sense governs new deployments. Trauma cannot eject an equipped artifact.
export const artifactSense = { tideSeal: 12, spiritPearl: 18, tideBlade: 24 } as const;

// Replace only the artifact selection. Main and auxiliary tools still occupy capacity.
export function artifactPairs(s: EquipmentContext) {
  const { used, capacity } = equipmentControl(s);
  const reserved = used - s.treasures.artifacts.reduce((sum, id) => sum + controlCosts[id], 0);
  return artifactIds.flatMap((a, index) => artifactIds.slice(index + 1).map(b => {
    const required = reserved + controlCosts[a] + controlCosts[b];
    return {
      name: equipmentCatalog[a].name + "、" + equipmentCatalog[b].name,
      required,
      shortfall: Math.max(0, required - capacity),
      excess: Math.max(0, required - maxControlCapacity),
    };
  }));
}
export function equipmentControl(s: EquipmentContext) {
  const ids: EquipmentId[] = [
    ...(s.journey.equipped ? [s.journey.equipped] : []),
    ...s.treasures.equipped,
    ...s.treasures.artifacts,
  ];
  const capacity = controlCapacity(s.sense);
  const used = ids.reduce((total, id) => total + controlCosts[id], 0);
  return {
    ids,
    capacity,
    used,
    remaining: capacity - used,
    focused: ids.length === 1 && spiritReadiness(s).effectiveSense >= 18,
    error:
      used > capacity
        ? `御器需神识容量 ${used}，当前 ${capacity}，还差 ${used - capacity}。可收回其他器物或修炼神识。`
        : "",
  };
}
export function artifactReady(
  s: EquipmentContext,
  id: "tideSeal" | "spiritPearl" | "tideBlade",
) {
  return (
    s.realm >= 2 &&
    !!(id === "tideBlade" ? s.itemGrowth?.golden?.blade === "attuned" : id === "tideSeal"
      ? s.outerSea?.seal && s.outerSea.attuned
      : (s.conclave?.depth ?? 0) >= 1 && s.conclave?.attuned)
  );
}
export function focusedControlDescription(s: EquipmentContext) {
  const unit = activeCombatScale(s);
  return `专御：伤害 +${2 * unit}、护体 +${unit}`;
}
export function controlDescription(s: EquipmentContext) {
  const c = equipmentControl(s);
  return `御器 ${c.used}/${c.capacity} · ${c.ids.map((id) => equipmentCatalog[id].name).join("、") || "未出战器物"}${c.focused ? ` · ${focusedControlDescription(s)}` : ""}`;
}
