import type { State } from "../world";

// The last pulse follows the previously committed seed and the current furnace.
// Looking, withdrawing and reopening the same furnace do not reroll the tell.
export function corePulse(s: State) {
  if (!s.second || s.realm !== 1 || !s.ascension) return;
  if (s.ascension.step === 1) return meridians(s);
  if (s.ascension.step !== 2) return;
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
    sign: outward ? "leaking" as const : "cracking" as const,
    detail,
    options: [
      response("method", "收息抱丹", "聚拢外散的丹气"),
      response("split", "分流走脉", "引过盛的丹气入经脉"),
    ],
  };
}

// Read the two returning currents before the final compression. Guard
// or foundation can cushion a mistake, never substitute for the reading.
function meridians(s: State) {
  const g = s.goldenCore;
  const apart = ((s.birthSeed ?? s.seed) + g.attempts) % 2 === 0;
  const safe = g.guard || s.foundation >= 24;
  const detail = apart
    ? "两股灵流隔着丹田各自打转，越转越远。"
    : "两股灵流已经绞在一起，脉门被挤得发白。";
  function choice(id: "method" | "split", label: string, hint: string) {
    const right = (id === "method") === apart;
    return {
      id,
      label,
      herbs: 0,
      error: "",
      strain: right ? 0 : safe ? 1 : 2,
      detail: hint + (safe ? " · 失手有护，紊乱添一重" : " · 失手添两重紊乱"),
      outcome: right
        ? "两息各循其道，"
        : safe
          ? "护持卸去半道逆流，"
          : "两脉相冲，",
    };
  }
  return {
    sign: apart ? "apart" as const : "tangled" as const,
    detail,
    options: [
      choice("method", "牵引二气合脉", "收拢离散的灵流"),
      choice("split", "错开两道回流", "解开纠缠的脉息"),
    ],
  };
}
