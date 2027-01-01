import type { Vessel } from "../economy/holdings";
import { artifactIds, artifactReady } from "../equipment/control";
import type { State } from "../world";

// Acquisition and attunement are historical facts. A bequest ends control
// of that specific treasure without erasing the journey that produced it.
export function canBestow(s: State, tool: string): tool is Vessel {
  const k = artifactIds.find(id => id === tool);
  const v = s.high, a = s.estate;
  return !!(k && v && artifactReady(s, k) &&
    a?.history?.station !== k && a?.history?.vessel !== k && a?.soul !== k &&
    (v.spentTool !== k || v.marks.includes("toolFixed")) &&
    (!v.homeward?.relic || (v.homeward.relic === k &&
      Array.isArray(s.treasures?.artifacts) && !s.treasures.artifacts.includes(k))));
}
