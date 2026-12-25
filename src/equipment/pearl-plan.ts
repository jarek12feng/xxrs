import type { State } from "../world";
import { controlCapacity, senseLimit } from "../spirit/profile";
import { loadoutComparison } from "../feedback/loadout-preview";
import { artifactSense, controlCosts, equipmentControl, artifactReady } from "./control";
import { equipmentCatalog } from "./catalog";

const deploy = { kind:"deploy", id:"spiritPearl" } as const;

// Derive each leg again after a stop. No saved queue or implicit unequip.
export function pearlPlan(s: State) {
  if (!artifactReady(s, "spiritPearl") || s.treasures.artifacts.includes("spiritPearl")) return;
  const c = equipmentControl(s);
  const needed = c.used + controlCosts.spiritPearl;
  const minimum = artifactSense.spiritPearl;
  if (s.sense >= minimum && needed <= c.capacity) return;
  const limit = senseLimit(s.realm, s.spirit);
  let goal = Math.max(s.sense, minimum);
  while (goal < limit && controlCapacity(goal) < needed) goal++;
  const months = controlCapacity(goal) >= needed ? goal - s.sense : null;
  const leg = Math.min(12, months ?? 0, Math.max(0, s.limit - s.age - 1));
  const options = c.ids.flatMap(id => {
    if (c.remaining + controlCosts[id] < controlCosts.spiritPearl) return [];
    const result = loadoutComparison(s, deploy, id);
    return result.error ? [] : [{ id, name:equipmentCatalog[id].name, turns:result.turns }];
  });
  return { goal, months, leg, options };
}
