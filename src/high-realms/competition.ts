import type { State } from "../world";
import { combatTools } from "../equipment/effects";
import { secretAt, isSkySite } from "../nascent-journey/sky-road";
import { sites, type Site } from "../wayfaring/volume-atlas";

// Either expedition reveals its neighbour to the rival. Only the rubbing
// can be lost. Unrelated journeys and looking at the map start no clock.
const pairs = [
  ["inkstone", "palace"],
  ["twinRiver", "undercurrent"],
  ["starSea", "starRuins"],
  ["heavenScale", "hangingStone"],
  ["skyWall", "thunderWell"],
  ["headwater", "lastStep"],
];
const linked = Object.fromEntries(
  pairs.flatMap(([a, b]) => [
    [a, b],
    [b, a],
  ]),
) as Record<string, string>;
export const journeyMonths = {
  inkstone: 3,
  palace: 6,
  twinRiver: 4,
  undercurrent: 3,
  starRuins: 6,
  heavenScale: 8,
  shuttle: 9,
};
export function raceSpan(k: string) {
  return isSkySite(k)
    ? secretAt(k).months
    : journeyMonths[k as keyof typeof journeyMonths];
}
export function cutOff(s: State, k: string, legacy: number) {
  const routes = s.high?.routes;
  const own = routes?.[k];
  // v188–190 records retain the exact deadline they were given.
  if (own && own.race === undefined) return own.since + legacy;
  const other = routes?.[linked[k]!]?.race;
  const start = Math.min(own?.race ?? Infinity, other ?? Infinity);
  return (Number.isFinite(start) ? start : s.month) + raceSpan(k);
}
export function raceHint(s: State, k: string, legacy: number, arrival: number) {
  const end = cutOff(s, k, legacy);
  const peer = linked[k];
  const routes = s.high?.routes;
  const r = routes?.[k];
  const active = !!r || routes?.[peer!]?.race !== undefined;
  const open =
    peer &&
    !routes?.[peer]?.path &&
    (!r || r.race !== undefined) &&
    (!routes?.[peer] || routes[peer]?.race !== undefined);
  const note = open
    ? (active ? "同场争拓 · " : "勘路或启程也会惊动") +
      sites[peer as Site] +
      (active ? "。" : "的追兵。")
    : "";
  const left = end - arrival;
  return left < 0
    ? (s.month > end ? "旁室拓片已失" : "抵达时拓片已失") + "，正门仍在。"
    : note +
        (active ? "" : "此时动身，") +
        "第 " +
        end +
        " 月末别派取拓。" +
        (r && s.high?.trip?.place === k ? "此刻" : "抵达时") +
        (left ? "余 " + left + " 月。" : "只够当场取拓。");
}
export function implement(s: State, k: string) {
  const tool = ["starSea", "skyWall", "hangingStone", "lastStep"].includes(k)
    ? "spiritPearl"
    : ["twinRiver", "undercurrent", "headwater", "inkstone", "thunderWell"].includes(k)
      ? "tideSeal"
      : ["heavenScale", "shuttle", "starRuins", "palace"].includes(k)
        ? "tideBlade"
        : undefined;
  return tool && combatTools(s).includes(tool) ? tool : undefined;
}
export function rubbingMonths(s: State, k: string) {
  // A survey in the lower realm already copies half the markings.
  if (s.realm === 2 && s.high?.routes?.[k]?.lead) return 1;
  if (
    k === "thunderWell" ||
    k === "lastStep" ||
    k === "headwater" ||
    k === "shuttle"
  ) {
    const sign = {
      thunderWell: "sky-skyWall",
      lastStep: "sky-headwater",
      headwater: "lesson-pear",
      shuttle: "relicJade",
    }[k];
    return s.high!.marks.includes(sign) ? 2 : 3;
  }
  return 2;
}
