import type { State } from "../world";

// The last pulse follows the previously committed seed and the current furnace.
// Looking, withdrawing and reopening the same furnace do not reroll the tell.
export function corePulse(s: State) {
  if (!s.second || s.realm !== 1 || s.ascension?.step !== 2) return;
  const g = s.goldenCore;
  const outward =
    ((s.birthSeed ?? s.seed) + g.attempts + (g.site === "repaired" ? 1 : 0)) %
      4 <
    2;
  const main = s.journey.main;
  const trained = !!main && s.growth.training[main] >= 2;
  const remedy = g.temper
    ? "丹胎承住逆流"
    : g.guard
      ? "护脉阵拦住逆流"
      : g.attempts
        ? "循上次的裂痕回转"
        : trained && main === "blade"
          ? "听松截断逆流"
          : "";
  const detail = outward
    ? "丹气沿指缝外泄，掌中空了。再散一分，丹心便要熄了。"
    : "丹气都挤在一处，丹壳由内往外裂。再收一寸，就要炸开。";
  function response(id: "method" | "split", label: string, hint: string) {
    const matched = (id === "method") === outward;
    const strain = matched ? (trained || g.temper ? -1 : 0) : remedy ? 1 : 2;
    const outcome = (matched ? "丹纹合拢" : remedy || "丹气逆冲") + "，";
    return {
      id,
      label,
      herbs: 0,
      strain,
      error: "",
      outcome,
      detail:
        hint +
        (trained || g.temper ? "。顺势能消一重紊乱" : "") +
        (remedy ? "。失手有" + remedy + "，只添一重紊乱" : "。失手添两重紊乱"),
    };
  }
  return {
    detail,
    options: [
      response("method", "收息抱丹", "聚拢外散的丹气"),
      response("split", "分流走脉", "引过盛的丹气入经脉"),
    ],
  };
}
