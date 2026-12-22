import type { BattleState } from "../combat";
import { useSceneScore } from "./scene-score";

type Session = { battle: BattleState; danger: boolean; practice?: boolean; ruin?: boolean; underwater?: boolean; storm?: boolean; ferry?: boolean };

export function practiceMusic({ battle, danger, practice, storm, ferry, ruin, underwater }: Session) {
  if (storm) return "grand-thunder";
  if (ferry) return "grand-ocean";
  if (danger || (battle.maxHp && battle.hp * 10 <= battle.maxHp * 3)) return "iron-pass";
  if (ruin) return "trial";
  if (underwater) return "grand-ocean";
  return practice ? "trade-moves" : "crossing-blades";
}
export function usePracticeScore(read: () => Session | undefined) {
  useSceneScore(() => {
    const session = read();
    if (session) return { chapter: "practice", music: practiceMusic(session), dialogue: false };
  }, "panel");
}
