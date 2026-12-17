import type { CombatOption } from "./CombatBar.vue";

export function safeExchange(option: CombatOption, hp: number) {
  const f = option.forecast;
  return !option.disabled && !option.warning && !!f && f.outcome !== "loss" && f.incoming < hp;
}

// Only suggest a move the player can make now. Never suggest a story or retreat command.
export function handoffReason(
  moves: readonly CombatOption[], hp: number, herbs: number, budget: number,
  planned?: string, mortal?: string,
) {
  const intended = moves.find(o => o.id === planned);
  const lead = intended && !safeExchange(intended, hp)
    ? `「${intended.label}」${intended.disabled ? "暂不可用" : mortal ? "有陨落风险" : "有败退风险"}。`
    : "";
  const alternatives = moves.filter(o => safeExchange(o, hp) && o.forecast!.herbs <= herbs)
    .sort((a,b) => {
      const f = a.forecast!, g = b.forecast!;
      return Number(f.herbs > budget) - Number(g.herbs > budget)
        || Number(g.outcome === "win") - Number(f.outcome === "win")
        || f.incoming - g.incoming || f.herbs - g.herbs || g.damage - f.damage;
    });
  const best = alternatives[0];
  if (!best) return lead + (mortal ? "本合可能陨落，无安全招式" : "本合未找到安全招式") + "，请手动应对。";
  const cost = best.forecast!.herbs;
  const why = cost > budget ? "本合用草额度不足。" : "";
  return `${lead}${why}请手动应对，可用「${best.label}」${cost ? "，耗草 " + cost + " 株" : "，不耗草"}。`;
}
