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
export function isTideArt(f: unknown): f is TideArt {
  return f === "knife" || f === "stone";
}
