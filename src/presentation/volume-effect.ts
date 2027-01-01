import type { State } from "../world";
import type { SoundCue } from "../sound-cues";
import { inSecond } from "../second-volume/state";

// Short paper and cloth attacks stand out against the exposed strings.
const detailGain: Partial<Record<SoundCue, number>> = {
  "manuscript-fold": .37, "heir-page": .35, "linen-knot": .34,
  "lamp-align": .42, "jade-chime": .46, "blade-ring": .49,
  "edge-flight": .48, "vine-return": .44, "mirror-breath": .44,
};

// Resolve only a committed action. Identical command names recur in other places.
function fieldSound(before: State, action: string, cue: SoundCue): SoundCue | undefined {
  if (cue === "routine-cultivate" && !before.high && before.second?.scene === "inherit") {
    if (action === "blade") return "edge-flight";
    if (action === "spring") return "vine-return";
    if (action === "breath") return "mirror-breath";
  }
  if (cue !== "minor-settle") return;
  const h = before.high;
  if (h?.trip || h?.raid || h?.council?.visit) return;
  if (h) {
    switch (h.scene) {
      case "question":
        if (action === "proof") return "manuscript-fold";
        if (action === "copyInk") return "map-brush";
        if (action === "blade") return "blade-ring";
        break;
      case "stele":
        if (action === "readWithSu") return "map-brush";
        if (action === "trace") return "jade-chime";
        break;
      case "oldBlade":
        if (action === "handSword") return before.qiJourney.volume?.flags.beltKnot ? "linen-knot" : "blade-ring";
        break;
      case "windLetter": if (action === "openLetter") return "heir-page"; break;
      case "crossing": if (action === "lendLamp") return "lamp-align"; break;
    }
  } else if (!before.second) {
    const scene = before.qiJourney.volume?.scene;
    if (scene === "cave" && (action === "share" || action === "let")) return "linen-knot";
    if (scene === "rope" && (action === "take" || action === "guard")) return "manuscript-fold";
    if (scene === "sluice" && (action === "flow" || action === "study")) return "stone-echo";
    if (scene === "notes" && action === "copy") return "map-brush";
    if (scene === "letter" && action === "yes") return "linen-knot";
    if (scene === "stream" && action === "fern") return "leaf-crush";
  }
}

// In reduced motion automatic turns can be only 180 ms apart. Leave room for
// the attack to decay. The committed result always gets its own sound.
export function volumeEffect(
  before: State,
  after: State,
  action: string,
  accent: SoundCue | undefined,
  reduced: boolean,
) {
  const volume = after.qiJourney.volume;
  if (!volume) return;
  const early = !inSecond(after) && !after.high;
  const channel = early ? "first-volume" : "second-volume";
  if (early && before.qiJourney.volume?.scene === "duel" && volume.scene !== "duel" && action === "run")
    return { cue: "stone-echo" as const, channel, gain: .44 };
  if (early && before.qiJourney.volume?.scene === "river" && volume.scene === "wave")
    return { cue: "blade-ring" as const, channel, gain: .55 };
  if (action.startsWith("insight-"))
    return { cue: "map-brush" as const, channel, gain: 0.3 };
  const battle = after.high?.duel ?? after.second?.duel;
  const final = (before.high?.duel ?? before.second?.duel) && !battle;
  const cue = final ? volume.cue : (accent ?? volume.cue);
  if (!accent && !final && !battle) {
    const detail = fieldSound(before, action, cue);
    if (detail) return {cue:detail, channel, gain:detailGain[detail] ?? .54};
  }
  if (cue === "cloth-lift") return {cue,channel,gain:action.startsWith("road-orch") ? .22 : .48};
  if (cue === "minor-settle") return early ? {cue,channel,gain:.42} : undefined;
  // First-volume auto keeps a full beat even with reduced motion.
  if (reduced && action === "auto" && battle) {
    if (battle.turn % 3 !== 1) return;
    return {cue,channel,gain:.36};
  }
  if (cue === "guard") return {cue, channel, gain:.68};
  if (early)
    return { cue, channel, gain: cue === "apothecary-bell" ? .52 : volume.scene === "duel" ? .56 : .7 };
  const impact = cue === "strike" || cue === "discern";
  return {
    cue,
    channel,
    gain: impact
      ? 0.56
      : cue === "sword-passing"
        ? 0.12
        : cue === "water-drop"
          ? 0.22
          : 0.44,
  };
}
