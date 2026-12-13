import { mainCombatArt, type CombatArt } from "../../combat/arts";
import type { EquipmentContext } from "../../equipment/context";
import { mainTraining, techniqueCombatProfile, type TechniqueEffectsContext } from "../../techniques";

// Some fields only supply an equipment view. Never deduce training from a weapon or a move alone.
export type BattleLoadout = EquipmentContext | (EquipmentContext & TechniqueEffectsContext);

export function castTraining(loadout: BattleLoadout | undefined, art: CombatArt | undefined, recovered: boolean) {
  if (!loadout || !("growth" in loadout)) return;
  const { main, mainActive } = techniqueCombatProfile(loadout);
  if (!mainActive || (main !== "blade" && main !== "spring" && main !== "breath")) return;
  if (art !== mainCombatArt[main] && !(main === "spring" && recovered && !art)) return;
  const rank = mainTraining(loadout);
  if (rank === 1 || rank === 2) return { main, rank, label: rank === 1 ? "熟练" : "通达" };
}
