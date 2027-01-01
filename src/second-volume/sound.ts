import { luPresent } from "../timeline/cultivators";
import type { State } from "../world";
import type { MusicCue } from "../local-music";
import { inSecond } from "./state";
import { cliffDebt, parting } from "../foundation-journey/tide-cliff/record";

export function secondMusic(s: State): MusicCue | undefined {
  if (!inSecond(s)) return;
  const { scene, flags: f, duel, place, round } = s.second!;
  const t = s.secretPact,
    cue = s.qiJourney.volume!.cue;
  if (duel) {
    if (duel.foe === "he")
      return duel.source === "steal" ? "heavens-close" : "iron-pass";
    if (scene === "ring") return round === 2 ? "last-banner" : "trade-moves";
    if (scene === "flow") return "sky-weight";
    if (scene === "cliff" || scene === "pool" || scene === "fire")
      return "iron-pass";
    return "crossing-blades";
  }
  if (scene === "escape" || (scene === "inn" && !t.settled)) {
    if (f.duel) return "trade-moves";
    if (t.aggressor === "player") return "mist-lamp";
    if (t.aggressor === "rival") return "iron-pass";
    if (t.outcome === "yield" || t.outcome === "exchange") return "shared-tea";
  }
  if (scene === "award" || (scene === "medicine" && place === 1))
    return place === 1
      ? "top-of-the-roll"
      : place === 4 && f.join
        ? "lost-tide"
        : "terrace-call";
  if (cue === "failure") return "parting";
  switch (scene) {
    case "cartRoad":
      return "cart-bells";
    case "ravine":
      return s.qiJourney.volume!.flags.cut ? "empty-yard" : "mist-station";
    case "fourth":
      return s.qiJourney.volume!.flags.betray ? "one-brush" : "trade-moves";
    case "herbBed":
      return s.qiJourney.volume!.flags.yanDead ? "parting" : "herb-lamplight";
    case "westGate":
      return "last-manuscript";
    case "stake":
      return "sealed-depths";
    case "father":
    case "tea":
      return !luPresent(s)
        ? "parting"
        : s.qiJourney.volume!.flags.chiDebt
          ? "empty-yard"
          : "winter-tea";
    case "needle":
      return "last-manuscript";
    case "verdict":
      return "mist-lamp";
    case "oldForge":
      return "mystery";
    case "shoreMap":
      return f.cut || parting(s) ? "one-brush" : "two-brushes";
    case "spring":
      return "grand-mountains";
    case "peak":
    case "oath":
      return "grand-realm";
    case "ferry":
      return "survey";
    case "well":
    case "trial":
      return "grand-ruins";
    case "division":
      return "mist-lamp";
    case "pact":
      return f.snatch ? "sealed-depths" : "mist-lamp";
    case "inherit":
      return f.snatch ? "one-brush" : "grand-ruins";
    case "seal":
    case "fire":
    case "cliff":
    case "split":
      return "sealed-depths";
    case "forge":
    case "commission":
      return f.spent ? "empty-yard" : "frontier";
    case "market":
      return "trade-moves";
    case "roads":
    case "frontier":
    case "estate":
      return "grand-mountains";
    case "snow":
    case "ore":
      return f.passWitness
        ? "shared-tea"
        : f.passLost
          ? "lost-tide"
          : "hollow-stone";
    case "chart":
    case "invite":
      return f.snatch ? "one-brush" : "long-reunion";
    case "outer":
    case "escape":
      return "sunken";
    case "inn":
      return "shared-tea";
    case "threshold":
    case "moon":
      return "grand-ruins";
    case "letter":
    case "heart":
      return cliffDebt(s) || parting(s) || f.snatch ? "parting" : "two-brushes";
    case "pool":
      return s.month - s.foundationJourney.moon!.sent >= 3
        ? "sealed-depths"
        : "sunken";
    case "gift":
      return f.late ? "one-brush" : "return";
    case "meet":
      return "grand-assembly";
    case "ring":
      return round === 2 ? "last-banner" : "trade-moves";
    case "medicine":
    case "garden":
      return "herb-lamplight";
    case "ceremony":
      return "cinema-vow";
    case "core":
      return s.goldenCore.pills ? "grand-gate" : "herb-lamplight";
    case "stable":
      return "home";
    case "flow":
    case "ascend":
      return "grand-gate";
    case "crown":
      return "grand-golden";
    case "river":
      return "grand-flight";
  }
}
