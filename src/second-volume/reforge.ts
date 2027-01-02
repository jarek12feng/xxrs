import type { State } from "../world";

// The mine delivers its ore directly to the forge. An ore already carried
// can be used instead, without creating a third deposit in a legacy save.
export function reforge(s: State, item: "vial" | "sword") {
  const i = s.itemGrowth,
    f = s.second!.flags;
  if (i.ore) i.ore--;
  else if (i.packedOre) i.packedOre--;
  else i.collected++;
  f.alloy = true;
  delete f.ore;
  delete f.free;
  i.reforged[item] = true;
  s.journey.relics[item] = 2;
  s.journey.equipped = item;
}
