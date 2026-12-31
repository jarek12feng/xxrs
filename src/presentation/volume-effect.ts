import type { State } from "../world";
import type { SoundCue } from "../sound-cues";
import { inSecond } from "../second-volume/state";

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
  if (early && before.qiJourney.volume?.scene === "river" && volume.scene === "wave")
    return { cue: "blade-ring" as const, channel, gain: .55 };
  if (action.startsWith("insight-"))
    return { cue: "map-brush" as const, channel, gain: 0.3 };
  const battle = after.high?.duel ?? after.second?.duel;
  const final = (before.high?.duel ?? before.second?.duel) && !battle;
  const cue = final ? volume.cue : (accent ?? volume.cue);
  if (early)
    return { cue, channel, gain: cue === "apothecary-bell" ? 0.52 : 0.75 };
  if (cue === "cloth-lift" || cue === "minor-settle") return;
  if (reduced && action === "auto" && battle) {
    if (battle.turn % 3 !== 1) return;
    return { cue, channel, gain: 0.36 };
  }
  const impact = cue === "guard" || cue === "strike" || cue === "discern";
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
