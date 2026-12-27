import type { CombatArt } from "../../combat";
import { manualCast, type MainForm } from "../../combat/manual-arts";
import type { TechniqueCast } from "../../combat/technique-move";
import { techniqueCombatProfile } from "../../techniques";
import { maleHeroOutfit, type CharacterId } from "../../presentation/art";
import type { BattleLoadout } from "./cultivation-echo";

export type HeroForm = MainForm;

export function heroCast(effect: string, art?: CombatArt, loadout?: BattleLoadout) {
  const profile = loadout && "growth" in loadout ? techniqueCombatProfile(loadout) : undefined;
  return manualCast(profile?.mainActive ? profile.main : null, effect, art);
}
export function heroSheets(actor: CharacterId) {
  const outfit = maleHeroOutfit(actor);
  if (!outfit) return;
  const path = "/art/hero-life/" + outfit;
  return {
    blade: path + "-blade.webp",
    spring: path + "-spring.webp",
    breath: path + "-breath.webp",
  };
}

// Active arts own their motion. A tool or an untrained stance must not cast
// a main technique implicitly. Basic exchanges use its physical gesture only.
export function heroForm(
  effect: string,
  art?: CombatArt,
  loadout?: BattleLoadout,
): HeroForm | undefined {
  if (art === "backlash" || art === "releaseEdge" || art === "offerBlood") return "blade";
  return gestureForm(heroCast(effect, art, loadout));
}

export function gestureForm(cast?: TechniqueCast): HeroForm | undefined {
  if (cast?.gesture === "thrust") return "blade";
  if (cast?.gesture === "gather") return "spring";
  if (cast?.gesture === "release") return "breath";
}
