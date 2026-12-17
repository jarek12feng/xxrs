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

export const linkNames = {
  breath: "蓄息化刃", sheltered: "守后回潮", released: "辨隙放潮",
  pursuit: "辨影追剑", counter: "卸力反击", opening: "窥隙抢攻",
} satisfies Record<NonNullable<ReturnType<typeof comboFor>>, string>;

export function lastStand(beat: CombatBeat) {
  const { snapshot, previousPlayer, enemyLost } = beat;
  return snapshot.enemy === 0 && enemyLost > 0 && snapshot.player > 0 &&
    previousPlayer > 0 && previousPlayer * 4 <= (snapshot.playerMax ?? 0);
}
