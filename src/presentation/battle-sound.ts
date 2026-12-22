import type { Intent, State } from "../world";
import type { SoundCue } from "../sound-cues";
import { mainTraining, techniqueCombatProfile } from "../techniques";
import type { CombatArt } from "../combat";
import { rescueContext } from "../opening-combat/rules";
import { qiArtContext } from "../qi-journey/rules";
import { qiNarrativeArtContext } from "../qi-journey/narrative";
import { expeditionArtContext } from "../expedition/combat";
import { arenaArtContext } from "../social";
import { foundationArtContext } from "../foundation-journey/combat-arts";
import { seaArtContext } from "../outer-sea/rules";
import { conclaveResponse } from "../conclave/rules";
import { artifactExchange } from "../artifact-growth/rules";

const instruments: Partial<Record<CombatArt, SoundCue>> = {
  sealAnchor: "seal-press", tideCut: "tide-blade", bellWard: "bell-ward",
  mirrorRay: "mirror-ray", vialStream: "vial-stream", windSnare: "wind-cord",
};

function reflects(s: State, intent: Intent) {
  switch (intent.type) {
    case "adventure": return rescueContext(s)?.tell === "discern";
    case "qiJourney": return (s.qiJourney.narrative.duel ? qiNarrativeArtContext(s) : qiArtContext(s))?.tell === "discern";
    case "expedition": return expeditionArtContext(s)?.tell === "discern";
    case "arenaTurn": return arenaArtContext(s)?.tell === "discern";
    case "foundationJourney": return foundationArtContext(s)?.tell === "discern";
    case "outerSea": return seaArtContext(s)?.tell === "discern";
    case "conclave": return conclaveResponse(s) === "discern";
    default: return false;
  }
}

/** Project the sound from the same pre-impact tell and equipment as the accepted move. */
export function artifactCastSound(s: State, intent: Intent): SoundCue | undefined {
  if (intent.type === "artifactGrowth" && intent.action.kind === "move" && s.itemGrowth.golden.duel?.kind === "proof")
    return artifactExchange(s, intent.action.move)?.breaking ? "tide-blade" : undefined;
  // Main casts occur on chapter actions as well as top-level duel intents.
  const action = "action" in intent ? intent.action : undefined;
  const skill = "art" in intent ? intent.art :
    action && typeof action === "object" && "art" in action ? action.art : undefined;
  if (skill === "springBind" || skill === "swordRush" || skill === "qiWave") {
    const { main, mainActive } = techniqueCombatProfile(s);
    if (mainActive && mainTraining(s)) {
      if (main === "spring" && skill === "springBind") return "vine-return";
      if (main === "blade" && skill === "swordRush") return "edge-flight";
      if (main === "breath" && skill === "qiWave") return "mirror-breath";
    }
  }
  const art = "art" in intent ? intent.art :
    (intent.type === "outerSea" || intent.type === "foundationJourney" || intent.type === "conclave") &&
    intent.action.kind === "move" ? intent.action.art : undefined;
  if (art === "pearlReflect") return reflects(s, intent) ? "pearl-reflect" : "pearl-ward";
  return art && instruments[art];
}
