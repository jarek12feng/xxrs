import type { State } from "../world";
import { learned, type Chamber } from "../insights/lessons";
import { wield } from "../insights/combat";
import { isSkySite, secretAt } from "../nascent-journey/sky-road";
import { lives } from "../timeline/cultivators";
import { cutOff } from "./competition";
import { traces } from "./traces";
import { sites, type Site } from "../wayfaring/volume-atlas";

// Only one direction follows the physical sign. Taking a rubbing is
// enough, but solving the inner seal first can still cost the second one.
const crossings: Partial<Record<Chamber, [Chamber, number, string]>> = {
  palace: ["inkstone", 2, "沿砚底墨线潜入霜根"],
  twinRiver: ["undercurrent", 1, "借第三道逆流登船"],
  starRuins: ["starSea", 2, "沿倒星谱寻断链"],
  heavenScale: ["hangingStone", 2, "沿苔篆末笔攀悬阶"],
  thunderWell: ["skyWall", 2, "沿错峰剑痕直入雷眼"],
  lastStep: ["headwater", 4, "踏源水倒影上天阶"],
  shuttle: ["inkstone", 4, "循砚底剑痕穿梭门"],
};
const onward = Object.entries(crossings);
export function shortcut(s: State, key: string) {
  const path = crossings[key as Chamber];
  const known = path && learned(s, path[0]);
  if (
    s.realm === 3 &&
    isSkySite(key) &&
    wield(s, "sky") &&
    !(known && path[1] <= 2)
  )
    return { months: 2, name: "太虚梭穿隙" };
  if (s.high?.scene === "gate" && isSkySite(key) && secretAt(key).months > 3)
    return known ? { months: Math.min(2, path[1]), name: path[2] }
      : { months: 3, name: "循天门裂隙分念" };
  if (known) return { months: path[1], name: path[2] };
}
export function nextTrail(s: State, k: string) {
  const row = onward.find(
    ([to, [from]]) =>
      from === k &&
      !s.high?.routes?.[to]?.path &&
      !(
        to === "palace" &&
        (s.realm !== 2 || s.high?.marks.includes("frostPage"))
      ) &&
      !(
        to === "shuttle" &&
        (s.realm !== 3 || s.treasures.ascendant?.won.includes("sky"))
      ) &&
      s.qiJourney.volume?.trail?.[to as Site] === undefined,
  );
  if (!row) return "";
  const [to] = row;
  const path = shortcut(s, to)!;
  if (
    to === "twinRiver" &&
    (s.realm !== 2 || s.month + path.months >= lives.frost.end)
  )
    return "";
  const due = cutOff(s, to, traces[to]!.months);
  const late = s.month + path.months > due;
  const claim = late
    ? "拓片已赶不上，仍能走正门。"
    : to === "shuttle"
      ? "取砚后再来。"
      : "要赶在第" + due + "月末前取拓。";
  return (
    path.name + "，" + path.months + "月可至" + sites[to as Site] + "。" + claim
  );
}
