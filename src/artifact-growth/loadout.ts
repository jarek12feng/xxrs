import type { State } from "../world";
import {
  controlCosts,
  equipmentControl,
  getEquipment,
  inspectEquipment,
  type EquipmentId,
} from "../equipment";
import { treasureQuote } from "../treasures/rules";
/** Inventory owns equipment quotes; the artifact battle hides all loadout actions. */
export function artifactLoadout(s: State) {
  const control = equipmentControl(s);
  const ids = Object.keys(controlCosts) as EquipmentId[];
  return {
    control,
    rows: (s.itemGrowth.golden.duel ? [] : ids)
      .filter((id) => inspectEquipment(s, id).rank > 0)
      .map((item) => {
        const active = control.ids.includes(item);
        const action = {
          kind: active ? ("withdraw" as const) : ("deploy" as const),
          item,
        };
        return {
          name: getEquipment(item).name,
          cost: controlCosts[item],
          active,
          action,
          quote: treasureQuote(s, action),
        };
      }),
  };
}
