import type { BattleState } from "../combat";
import { useSceneScore } from "./scene-score";

type Session = { battle: BattleState; danger: boolean; practice?: boolean };

export function practiceMusic({ battle, danger, practice }: Session) {
  if (danger || (battle.maxHp && battle.hp * 10 <= battle.maxHp * 3)) return "iron-pass";
  return practice ? "trade-moves" : "crossing-blades";
}
export function usePracticeScore(read: () => Session | undefined) {
  useSceneScore(() => {
    const session = read();
    if (session) return { chapter: "practice", music: practiceMusic(session), dialogue: false };
  }, "panel");
}
