import type { Move } from "../combat";
import type { Conclave } from "./state";

const priority: readonly Move[] = ["strike", "guard", "discern"];
const forms = {
  strike: { name: "反击", place: "进身的那块青砖", caught: "你刚进半步，砖缝里的阵线便兜住前脚。", opening: "那道阵线扑在空砖上。" },
  guard: { name: "守势", place: "你沉身立足的地方", caught: "你才沉肩，脚下阵纹已合，护气慢了一息。", opening: "阵纹在先前的立足处合拢，你已换了势。" },
  discern: { name: "辨影", place: "你沿影辨位的侧路", caught: "你循影望去，他先一步并拢两道阵纹，抹去了那条侧路。", opening: "两道阵纹合在侧路，这一招却从别处穿过。" },
};

export function chengSeal(duel: NonNullable<Conclave["duel"]>, late: boolean) {
  const counts = late ? duel.effort?.moves : undefined;
  const move = counts ? priority.reduce((a,b) => counts[b] > counts[a] ? b : a)
    : priority.find(m => m === duel.effect);
  if (!move) return;
  const form = forms[move];
  const count = counts?.[move];
  const tied = counts && priority.some(m => m !== move && counts[m] === count);
  const fact = count === undefined ? `上一合你用了${form.name}`
    : `此前${duel.turn}合，你${count}次${form.name}${tied ? "，与其他招式并列最多" : ""}`;
  return {
    move, count, form, fact,
    tell: `${fact}。程砚舟两指一点，先把阵纹压在${form.place}。`,
  };
}
