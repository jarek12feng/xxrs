import type { State } from "../world";
import type { LotItem } from "./catalog";

// A familiar mark is a visual comparison, never a claim of previous ownership.
export function lotMark(s: State, item: LotItem) {
  switch (item) {
    case "bell": return s.adventure.method === "ward"
      ? "指节轻叩，钟腹里两声短、一声长。药庐檐下那只小铃也是这个节拍。"
      : "钟沿磨平了半寸。内壁一圈细字，刻的是护送药车的日子。";
    case "cord": return s.adventure.method === "guide"
      ? "索尾藏在结心里。陆迟在雾林递来的那一头，也是这样收的。"
      : "风从席间穿过，索梢纹丝不动。麻股里绞着一缕青丝。";
    case "mirror": return s.expedition.arrayApproach
      ? "镜背两道刻痕一正一回。把青嶂药签的半拓转过来，恰能对上。"
      : "灯影映在镜里，旁边多了一道极细的白线。挪过灯，白线还在原处。";
    case "temperingChest": return s.itemGrowth.ring
      ? "匣底垫着两块空木模。栖尘戒上的沉井纹恰好嵌进模边，里面装的却是寻常玄铁料。"
      : "匣中铁料用油纸单包，药叶还带着海盐的白霜。";
    case "herbChest": return s.adventure.rescueChoice === "roots"
      ? "翻起叶背，露出一线银白。山祠老根抽出的新叶也有这道细纹。"
      : "药船的封签还在。打开一角，十八株灵草各自裹着湿苔。";
    case "cultivationNotes": return "纸角有灼痕。每行器纹下面，都另记了一次失败的火候。";
    default: return "";
  }
}
