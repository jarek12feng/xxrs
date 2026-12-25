import type { State } from "../world";
import type { EquipmentId } from "./catalog";
import { oldRoad, roadInfo } from "../retreat-rift/old-roads";
import { practicedTools, victoryArtText } from "./victory-arts";

export function fieldHistory(s: State, id: EquipmentId) {
  return s.victoryArts
    ?.filter((v) => v.tool === id)
    .map((v) => {
      const road = oldRoad(s, v.tool);
      const active =
        v.main === s.journey.main &&
        s.treasures.artifacts.includes(v.tool) &&
        practicedTools(s)?.includes(v.tool);
      return (
        victoryArtText(v) +
        (active ? " · 可首合引动" : " · 待换回此搭配") +
        (road ? " · 异象首重破阵后可探「" + roadInfo(road).name + "」" : "")
      );
    });
}
