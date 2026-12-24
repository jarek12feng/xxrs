import type { State } from "../world";
import { luPresent } from "../timeline/cultivators";

// The two traces are tied to what Lu actually lived through. Never infer
// the pill choice from a missing letter, or his fate from the hero's realm.
export type TideArt = "knife" | "stone";
export function tideSource(s: State): TideArt | undefined {
  if (s.social?.gender !== "male" || !s.story || luPresent(s)) return;
  if (s.story.choice === "gift" && s.story.luchi === "foundation")
    return "knife";
  if (s.story.choice === "self" && s.story.luchi === "companion")
    return "stone";
}
export function tideHint(s: State) {
  const j = s.nascentJourney;
  if (
    j.oldSites?.lessons?.last ||
    j.growth.cultivation >= 2400 ||
    !tideSource(s)
  )
    return "";
  if (j.people?.tide === "knife") return "青嶂尺上那半招灯徒十二式，循陆迟的刀痕可在水中续完。";
  if (j.people?.tide === "stone") return "青嶂尺尾拓下的半招，循石墩上的足迹可在水中续完。";
  if (j.people?.luReply) return "陆家旧样上印着青嶂关掌尺棚的戳记。";
  return "古渡掌簿人收着半招听潮剑，封套上写着陆迟的名字。";
}
export function tideTrace(s: State) {
  const source = tideSource(s);
  if (!source || s.nascentJourney.people?.tide) return "";
  return source === "knife"
    ? "刀鞘上，浪纹一道高过一道，离满潮还差半寸就断了。鞘口烙着「青嶂关掌尺棚」。"
    : "封里夹着灯塔石墩的拓片。水退尽，才露出一双收势的脚印。角上印着「青嶂关掌尺棚」。";
}
export function tideRuler(s: State) {
  const p = s.nascentJourney.people;
  if (p?.tide)
    return "尺袋里多了你描下的半招。掌尺人把另半张纸留给了下一班渡船。";
  if (!tideSource(s)) return "";
  return p?.luReply
    ? "「陆家的旧样？您试试。水涨看尺头，水退看尺尾。」"
    : "「尺袋里少了一张陆家的旧样。古渡掌簿人收着呢。」";
}
export const tideLessons = {
  knife: {
    use: "照陆迟刀痕，在满潮前截浪 · 灯徒十二式末式",
    result:
      "刀鞘短痕合上尺头。你提早半寸出剑，补全了灯徒十二式。门影裂开，漏下一线天光。渡船过得干干净净，连船头那封信也没沾湿。",
  },
  stone: {
    use: "循石墩足迹，候水退时收势",
    result:
      "门影随浪压来。你踩住石墩上那双脚印，慢慢将灵力收尽。水从脚边分过，身后的渡船稳稳落在沙上。",
  },
} as const;
export function isTideArt(f: unknown): f is TideArt {
  return f === "knife" || f === "stone";
}
