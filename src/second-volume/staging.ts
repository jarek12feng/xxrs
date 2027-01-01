// An inspected object can suggest a gesture, never a completed outcome.
export function fieldGesture(scene: string, picked: string) {
  if (picked.startsWith("road-")) {
    if (["road-pearFirst", "road-pearThunder", "road-chiRiver", "road-chiAlone", "road-boySound"].includes(picked))
      return "meditate";
    if (["road-courtHold", "road-courtLift", "road-chiPair", "road-boyAskBlade"].includes(picked))
      return "guard";
    return "settle";
  }
  if (scene === "inherit") {
    if (picked === "blade" || picked === "spring" || picked === "breath") return picked;
    return "settle";
  }
  if (scene === "stele" && picked === "raceMap") return "settle";
  if (scene === "oldBlade" && picked === "handSword" ||
      scene === "pact" && picked === "yield" || scene === "question" && picked)
    return "guard";
  if (scene === "onePlace" || scene === "brew" || scene === "heart" && picked === "break" ||
      (scene === "keys" || scene === "middle") && picked === "grow")
    return "meditate";
  if (scene === "twoPlaces" || scene === "echoSky") return "guard";
  if (scene === "trial" || scene === "emerge" || scene === "windLetter" && picked === "openLetter")
    return "awaken";
  return "idle";
}

type Round = { source: string; turn: number; hp: number; effect: string };
export function exchangeMotion(old: Round | null | undefined, now: Round | null, missed: boolean) {
  if (!old || !now?.effect || old.source !== now.source || now.turn !== old.turn + 1) return "";
  return missed ? now.hp < old.hp ? "recoil" : "miss" : now.effect;
}
