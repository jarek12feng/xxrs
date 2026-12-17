import { combatArts, mainCombatArt, type CombatArt } from "../../combat";
import { techniqueCombatProfile } from "../../techniques";
import { maleHeroOutfit, type CharacterId } from "../../presentation/art";
import type { BattleLoadout } from "./cultivation-echo";

export type HeroForm = keyof typeof mainCombatArt;
export function heroSheets(actor: CharacterId) {
  const outfit = maleHeroOutfit(actor);
  if (!outfit) return;
  const path = "/art/hero-forms/" + outfit;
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
  if (art) {
    switch (art) {
      case "swordRush":
      case "backlash":
      case "releaseEdge":
      case "offerBlood":
        return "blade";
      case "springBind":
        return "spring";
      case "qiWave":
        return "breath";
      default:
        return;
    }
  }
  if (!loadout || !("growth" in loadout)) return;
  const { main, mainActive } = techniqueCombatProfile(loadout);
  if (
    !mainActive ||
    (main !== "blade" && main !== "spring" && main !== "breath")
  )
    return;
  if (effect === combatArts[mainCombatArt[main]].move) return main;
}
