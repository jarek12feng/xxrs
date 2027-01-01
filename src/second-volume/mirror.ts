import type { State } from "../world";

// The sealed casket can be examined by hand. Holding the sluice open needs a deployed mirror.
export function appraiseWithMirror(s: State) {
  return s.journey.main !== "spring" && s.second?.mirror === "me" && s.treasures.owned.mirror > 0;
}

export function holdsMirror(s: State) {
  return s.second?.mirror === "me" && s.treasures.equipped.includes("mirror");
}

export function mirrorBearer(s: State, speaker = "") {
  const v = s.second;
  if (!v || s.high) return;
  const d = v.duel;
  if (v.scene === "ring") {
    if (v.mirror === "ye" && (d ? d.foe === "ye" : speaker === "叶照")) return "ye";
    if (v.mirror === "su" && (d ? d.foe === "su" : speaker === "苏婉宁")) return "su";
  }
  if (v.mirror !== "me") return;
  if (d) {
    if (d.turn === 0 && ["trial", "gateflow", "moon"].includes(d.foe)) return "water";
    if (holdsMirror(s) && d.effect === "discern") return "me";
  } else if (v.scene === "cliff" && s.foundationJourney.cliff?.entry === "amendSeal" && holdsMirror(s)) {
    return "water";
  }
}

export function mirrorReading(s: State) {
  const d = s.second?.duel;
  if (!d) return "";
  switch (mirrorBearer(s)) {
    case "su":
      return d.turn < 3 ? "照隙镜映出双月，前三合她少受伤，你多承伤。" : "双月合一，镜中余光已散。";
    case "ye":
      return "照隙镜藏住钉影，听定潮钉落地的先后。";
    case "water":
      return "照隙镜照见水下暗流，首合增伤、减轻承伤。";
    case "me":
      return "照隙镜须辨对来招才增伤。";
    default:
      return "";
  }
}
