import type { State } from "../world";
import { rivals } from "./content";
export interface Tournament {
  edition: number;
  wins: number;
  result: "none" | "active" | "lost" | "retired" | "champion";
  championEdition: number | null;
}
export const freshTournament = (): Tournament => ({
  edition: 0,
  wins: 0,
  result: "none",
  championEdition: null,
});
// Fixed published rotations: no runtime RNG and no reroll on reload.
const rosters = [
  [0, 1, 2],
  [3, 0, 1],
  [1, 3, 2],
  [0, 2, 3],
] as const;
export function tournamentRoster(edition: number) {
  return [...rosters[(edition - 1) % rosters.length]!];
}
export function tournamentReward(edition: number) {
  return [
    { name: "澄渊宗护道厚礼", stones: 16000, herbs: 24, spirit: 3 },
    { name: "照霜门丹材厚礼", stones: 12000, herbs: 40, spirit: 5 },
    { name: "衡璇院修器厚礼", stones: 22000, herbs: 16, spirit: 2 },
  ][(edition - 1) % 3]!;
}
export function tournamentFoe(edition: number, round: number) {
  const index = tournamentRoster(edition)[round]!;
  const base = rivals[index]!;
  return {
    ...base,
    index,
    stage: round + 1,
    hp: [380, 460, 520][round]!,
    attack: [54, 58, 62][round]!,
    aim: base.aim + " 正式大比一败离席，须留意半程换势。",
  };
}
export function currentConclaveFoe(s: State) {
  const d = s.conclave.duel;
  return d?.tournament
    ? tournamentFoe(s.conclave.tournament.edition, s.conclave.tournament.wins)
    : rivals[d?.index ?? Math.min(s.conclave.wins, 2)]!;
}
