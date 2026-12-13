import { combatArtSetupError, combatArts, tideCutForm, type CombatArt } from "./arts";
import { openingProblem, reservedHerbs, type AutoChoice } from "./auto-plan";
import type { Move } from "./types";

type Choice = AutoChoice & { label: string; detail?: string };
type Step = CombatArt | Move;

/** Only the first exchange has a live forecast. Later steps can depend on the chosen setup. */
export function styleOpening(main: string | null, options: readonly Choice[], previous: string, herbs: number) {
  const byId = new Map(options.map(option => [option.id, option]));
  function usable(id: Step, later: boolean) {
    const option = byId.get(id);
    if (!option || option.warning || option.forecast?.outcome === "loss") return false;
    if (!option.disabled) return !!option.forecast;
    if (!later || !Object.hasOwn(combatArts, id)) return false;
    // The options panel also disables unowned, unaffordable and unavailable arts.
    // Only a setup lock can be removed by the preceding exchange.
    const lock = combatArtSetupError(id as CombatArt, previous);
    return !!lock && option.detail === lock;
  }
  function propose(reason: string, first: Step, ...later: Step[]) {
    if (!usable(first, false)) return null;
    const forecast = byId.get(first)!.forecast!;
    const steps = forecast.outcome === "win" ? [first] : [first, ...later];
    if (openingProblem(steps, previous) || !steps.slice(1).every(id => usable(id, true))) return null;
    const cost = forecast.herbs + reservedHerbs(steps.slice(1));
    if (cost > herbs) return null;
    return {
      ids: [steps[0], steps[1] ?? "", steps[2] ?? ""],
      labels: steps.map(id => byId.get(id)!.label),
      cost,
      reason: forecast.outcome === "win" ? "此招预计可收势取胜" : reason,
    };
  }
  const discern = ["mirrorRay", "pearlReflect", "windSnare", "discern"] as const;
  if (main === "blade") {
    if (byId.get("swordRush")?.forecast?.outcome === "win") {
      const finish = propose("趁隙追剑", "swordRush");
      if (finish) return finish;
    }
    const tide = propose(tideCutForm(previous), "tideCut");
    if (tide) return tide;
    if (previous === "discern") return propose("已辨明虚实，趁隙追剑，收势较慢", "swordRush");
    for (const start of discern) {
      const cut = propose("破阵抢攻，辨后放剑威力大，收势露隙", start, "tideCut")
        ?? propose("先辨后追，破阵时避开闭合阵路", start, "swordRush");
      if (cut) return cut;
    }
    return null;
  }
  if (main === "breath") {
    if (previous === "guard") return propose("守势已成，重压易扰乱气刃", "qiWave");
    for (const start of ["bellWard", "sealAnchor", "guard"] as const) {
      const spell = propose("先守后放气刃破阵，施法时须防重压", start, "qiWave");
      if (spell) return spell;
    }
    return null;
  }
  if (main === "spring") {
    function loss(id: Step) {
      const turn = byId.get(id)?.forecast;
      return turn ? turn.incoming - turn.healing : Infinity;
    }
    const starts: Step[] = ["vialStream", "springBind", "bellWard", "sealAnchor", "guard"];
    for (const start of starts.sort((a, b) => loss(a) - loss(b))) {
      if (!usable(start, false)) continue;
      const { healing, herbs: cost } = byId.get(start)!.forecast!;
      if (cost > herbs || (start === "vialStream" && !healing)) continue;
      const reason = healing ? `气势不足时先稳住，本合预计回气 ${healing}`
        : start === "springBind" ? "灵藤宜缚妖兽，缚形不回气" : "先卸重击，守势不回气";
      for (const next of discern) {
        const plan = (start === "springBind" && propose(reason + "，末合再借瓶回护", start, next, "vialStream"))
          || propose(reason, start, next);
        if (plan) return plan;
      }
      const single = propose(reason, start);
      if (single) return single;
    }
  }
  return null;
}
