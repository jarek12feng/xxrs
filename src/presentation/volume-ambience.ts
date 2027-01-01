import type { AmbientCue } from "../foundation-audio";
import type { State } from "../world";

// A battle, expedition or visitor can cover the location kept in the save.
// Leave the authored silence of breakthroughs and endings intact.
export function volumeAmbience(s: State): AmbientCue | null {
  const h = s.high;
  if (h) {
    if (h.duel || h.trip || h.raid || h.council?.visit) return null;
    switch (h.scene) {
      case "return": case "sea": case "blood": case "question": case "cross":
      case "ford": case "oldFerry": case "pactPort": case "pool":
        return "waterside";
      case "one": return h.marks.includes("walkedHome") ? "waterside" : "mountain-wind";
      case "moon": case "north": return "open-sea";
      case "auction": case "bid": return "market-hum";
      case "lamp": case "oldHall": case "oldCourt": case "oldBlade": return "wind-chimes";
      case "stele": case "lands": case "middle": case "peaks": case "oldHome":
      case "windLetter": case "gate": case "crossing": case "beyond":
        return "mountain-wind";
      default: return null;
    }
  }
  const v = s.second;
  if (!v || v.duel) return null;
  switch (v.scene) {
    case "ferry": case "well": case "inherit": case "trial": case "outer":
    case "pact": case "division": case "pool": case "shoreMap": case "spring":
      return "waterside";
    case "snow": return "snow-wind";
    case "market": case "cartRoad": return "market-hum";
    case "peak": case "oath": case "roads": case "frontier": case "cliff":
    case "split": case "estate": case "river": return "mountain-wind";
    case "inn": case "tea": case "garden": return "wind-chimes";
    default: return null;
  }
}
