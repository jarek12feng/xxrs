import type { ArtContext, CombatArt } from "../../combat";
import type { CombatBeat } from "./sequence";

// Read the two committed moves. A planned slot may have been substituted or skipped.
// These links describe the choreography only, never a damage multiplier or extra hit.
export function comboFor(beat: CombatBeat, art?: CombatArt, pursuit?: ArtContext["swordPursuit"]) {
  const { previousEffect: from, snapshot } = beat;
  if (snapshot.turn < 2 || !beat.enemyLost || snapshot.player <= 0) return;
  if (from !== "guard" && from !== "discern") return;
  if (art === "qiWave" && from === "guard") return "breath";
  if (art === "tideCut") return from === "guard" ? "sheltered" : "released";
  if (art === "swordRush" && from === "discern" && (!pursuit || pursuit === "intercept")) return "pursuit";
  if (!art && snapshot.effect === "strike") return from === "guard" ? "counter" : "opening";
}
