import type { State } from "../world";
import { lives } from "../timeline/cultivators";
import { rivals } from "./content";
export const CONCLAVE_PERIOD = 600;
export function tournamentOpening(notice: number, edition: number) {
  return notice + edition * CONCLAVE_PERIOD;
}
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
// The saved index identifies the school's fighting style. Fix the person at
// opening so a birthday between rounds, or a reload, cannot change the draw.
function entrant(index: number, opening: number) {
  const base = rivals[index]!;
  const life = index === 0 ? lives.gu : index === 1 ? lives.frost : null;
  if (!life?.steps.some(([year, realm]) => realm === 3 && year * 12 <= opening)) return base;
  return index === 0 ? {
    ...base,
    name: "章行川",
    aim: "章行川将澄渊宗的名帖交给执事，双掌相叠。每换一道护印，肘下便露出一线空隙。",
    challenge: "顾前辈凝婴后，澄渊宗这方掌印便交给了我。请道友试印！",
  } : {
    ...base,
    name: "陆寒松",
    aim: "陆寒松以剑尖轻敲台砖。霜影一分为二，砖上却只响了一声。",
    challenge: "纪前辈凝婴那年，曾以双影试我的剑。今日换我出剑，道友请。",
  };
}
export function tournamentFoe(s: Pick<State, "outerSea">, edition: number, round: number) {
  const index = tournamentRoster(edition)[round]!;
  const base = entrant(index, tournamentOpening(s.outerSea.notice!, edition));
  return {
    ...base,
    index,
    stage: round + 1,
    hp: [380, 460, 520][round]!,
    attack: [54, 58, 62][round]!,
    aim: base.aim + " 正式大比一败离席，须留意半程换势。",
  };
}
// The standing examination takes one month to arrange. Preview the same
// instructor who will meet the player when that month has elapsed.
export function examinationFoe(s: State) {
  const { duel, wins } = s.conclave;
  const fighting = duel?.kind === "contest" && !duel.tournament;
  return entrant(fighting ? duel.index : Math.min(wins, 2), s.month + (fighting ? 0 : 1));
}
export function currentConclaveFoe(s: State) {
  const d = s.conclave.duel;
  return d?.tournament
    ? tournamentFoe(s, s.conclave.tournament.edition, s.conclave.tournament.wins)
    : examinationFoe(s);
}
