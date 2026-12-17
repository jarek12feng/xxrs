import { loadoutPreview } from "../feedback/loadout-preview";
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
  // Keep the new blade in reach even when several older items need to be put away.
  if (s.itemGrowth.golden.blade === "attuned")
    ids.sort((a, b) => Number(b === "tideBlade") - Number(a === "tideBlade"));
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
        const quote = treasureQuote(s, action);
        return {
          name: getEquipment(item).name,
          cost: controlCosts[item],
          active,
          action,
          quote,
          preview: !quote.error && item === "tideBlade"
            ? loadoutPreview(s, { kind: action.kind, id: item }) : "",
        };
      }),
  };
}
