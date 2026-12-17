import { practiceFailed, type QiCultivation } from "./state";

type Work = NonNullable<QiCultivation["work"]>;
export const rootTarget = 3;

// The caller advances the turn. Preview uses a local copy of the same work.
export function tendRoots(w: Work, action: string) {
  if (action === "brace") {
    w.pressure = Math.max(0, w.pressure - 1);
    w.vigor--;
    return "护根绳稳住一侧，地下灵流稍缓。";
  }
  if (action === "wash" || action === "discern") {
    w.pressure = 0;
    w.vigor -= 2;
    return action === "wash"
      ? "药液护住细根，灵流暂时平息。"
      : "神识沿根须寻找回流，将阵压引向空隙。";
  }
  if (action !== "harvest") return "";
  const intact = w.pressure <= 1;
  w.vigor -= intact ? 1 : 4;
  w.pressure++;
  if (!intact) return "灵流扯动根须！你收手护住主根，损耗了护持余力。";
  w.progress++;
  return "你沿着缓流取出一段完整根须。";
}

export function rootOptions(work: Work) {
  return ([
    ["brace", "布绳护根", ""],
    ["discern", "辨流引隙", "神识 8 · "],
    ["wash", "药液缓流", "耗草 2 · "],
    ["harvest", "循根采取", ""],
  ] as const).map(([action, label, cost]) => [action, label, cost + rootHint(work, action)]);
}

function rootHint(work: Work, action: string) {
  const next = { ...work, turn: work.turn + 1 };
  tendRoots(next, action);
  if (practiceFailed(next)) return next.vigor <= 0 ? "余力耗尽，会受伤" : "气息失稳，会受伤";
  const cost = " · 余力−" + (work.vigor - next.vigor);
  if (action === "harvest") {
    if (next.progress === work.progress) return "采不到根段" + cost;
    return (next.progress === rootTarget ? "采齐最后一段" : "可采 1 段") + cost;
  }
  let count = 0;
  while (next.progress < rootTarget) {
    const progress = next.progress;
    next.turn++;
    tendRoots(next, "harvest");
    if (practiceFailed(next) || next.progress === progress) break;
    count++;
  }
  return (count === 2 ? "可连采 2 段" : count ? "可采 1 段" : "仍不能安全采根") + cost;
}
