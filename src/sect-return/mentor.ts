import { lives, lifeAt } from "../timeline/cultivators";
import type { State } from "../world";
export const lastWinter = lives.wen.end;
export function wenStory(s: State) {
  const entries = s.proofChronicle?.entries;
  const saved = entries?.find((e) => e.fact === "saveWen");
  const loss = entries?.find((e) => e.fact === "loseWen");
  const lost = !!loss;
  const cultivation = lifeAt(
    lives.wen,
    s.month,
    loss && { month: loss.month, cause: "遇袭" },
  );
  const late = s.month >= lastWinter;
  const gone = lost || late;
  return {
    cultivation,
    saved,
    lost,
    late,
    gone,
    status: lost
      ? "遇袭身故"
      : late
        ? "寿终于听松"
        : saved
          ? "归隐后山"
          : "后山药庐",
    trace: lost
      ? "针匣里只剩一缕烧焦的青线。"
      : late
        ? "她在雪夜合眼，枕边放着那只磨平了棱角的针匣。"
        : saved
          ? "她在后山种了半畦寒叶。药畦边挂着一只补过的针囊。"
          : "她把一枚松针样的铜屑夹进药案。",
  };
}
