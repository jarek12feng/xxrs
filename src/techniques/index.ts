import { activeCombatScale, tacticalEffects as effects } from "../combat";
import { settleResources } from "../economy";
import { techniques, techniqueIds, type Technique } from "./catalog";
export { techniques, techniqueIds, type Technique } from "./catalog";
type School = "blade" | "spring" | "breath";
export interface TechniqueContext {
  estate?: { art:number; archived?:Partial<Record<School,number>> };
  realm: number;
  study: number;
  stones: number;
  herbs: number;
  journey: {
    known: Technique[];
    main: Technique | null;
    support: Technique | null;
  };
  growth: {
    training: Record<Technique, number>;
  };
}
export interface TechniqueEffectsContext {
  realm: number;
  journey?: { main: string | null; support?: string | null };
  growth?: { training: Record<string, number> };
  foundationJourney?: { inheritance: string };
  outerSea?: { method: string };
  conclave?: { method: string };
}
export type TechniqueChange = {
  kind: "learn" | "equip" | "train";
  id: Technique;
};
// Recognising wild herbs unlocks gathering after initiation, never a recipe or a combat art.
export const canGather = (s: { path?: string; journey: { known: readonly string[]; learning?: { book: boolean } } }) =>
  (s.path === "wood" && !!s.journey.learning?.book) || s.journey.known.some((t) => t === "spring" || t === "herb");
export const canTrain = (s: { journey: { known: readonly string[] } }) =>
  s.journey.known.includes("blade");
export function techniqueTraining(
  s: TechniqueEffectsContext,
  slot: "main" | "support",
) {
  const id = s.journey?.[slot];
  return id ? (s.growth?.training[id] ?? 0) : 0;
}
export const mainTraining = (s: TechniqueEffectsContext) =>
  techniqueTraining(s, "main");
export const supportTraining = (s: TechniqueEffectsContext) =>
  techniqueTraining(s, "support");
export const techniqueStudyRequired = 2;
export const techniqueCosts = {
  learn: { stones: 20, herbs: 0 },
  train: { stones: 12, herbs: 2 },
} as const;
export function techniqueChangeError(
  s: TechniqueContext,
  change: TechniqueChange,
) {
  if (!techniqueIds.includes(change.id)) return "未知功法";
  const known = s.journey.known.includes(change.id);
  if (change.kind === "learn")
    return known
      ? "已习得这册功法"
      : s.study < techniqueStudyRequired
        ? `需要心得 ${techniqueStudyRequired}`
        : s.stones < techniqueCosts.learn.stones
          ? `需要灵石 ${techniqueCosts.learn.stones}`
          : "";
  if (!known) return "先习得这册功法";
  if (change.kind === "equip") return "";
  if (change.kind !== "train") return "未知功法操作";
  const rank = s.growth.training[change.id];
  return rank >= 2
    ? "已通达本篇"
    : rank === 1 && s.realm === 0
      ? "筑基后可研修至通达"
      : s.study < techniqueStudyRequired
        ? `需要心得 ${techniqueStudyRequired}；在洞府研读`
        : s.stones < techniqueCosts.train.stones || s.herbs < techniqueCosts.train.herbs
          ? `需要灵石 ${techniqueCosts.train.stones}、灵草 ${techniqueCosts.train.herbs}`
          : "";
}
/** Command-owned draft only; event locks and save transactions remain with the caller. */
function payTechnique(
  s: TechniqueContext,
  cost: { stones: number; herbs?: number },
) {
  const wallet = { stones: s.stones, herbs: s.herbs };
  const result = settleResources(wallet, cost);
  if (!result.error) {
    s.stones = wallet.stones;
    s.herbs = wallet.herbs;
  }
  return result;
}
export function applyTechnique(s: TechniqueContext, change: TechniqueChange) {
  const error = techniqueChangeError(s, change);
  if (error) return { error };
  if (change.kind === "equip") {
    const slot = techniques[change.id].slot;
    const a = s.estate;
    if (a && slot === "main" && change.id !== s.journey.main) {
      const stored = a.archived ?? {};
      if (a.art && s.journey.main) stored[s.journey.main as School] = a.art;
      a.art = stored[change.id as School] ?? 0;
      delete stored[change.id as School];
      if (Object.keys(stored).length) a.archived = stored;
      else delete a.archived;
    }
    s.journey[slot] = change.id;
  }
  if (change.kind === "learn") {
    const paid = payTechnique(s, techniqueCosts.learn);
    if (paid.error) return { error: paid.error };
    s.journey.known.push(change.id);
  }
  if (change.kind === "train") {
    const paid = payTechnique(s, techniqueCosts.train);
    if (paid.error) return { error: paid.error };
    s.growth.training[change.id]++;
  }
  return { error: "" };
}
/** Story rewards don't pay market tuition. Returns false for duplicates; story decides compensation. */
export function grantTechnique(
  s: Pick<TechniqueContext, "journey">,
  id: Technique,
) {
  if (!techniqueIds.includes(id) || s.journey.known.includes(id)) return false;
  s.journey.known.push(id);
  return true;
}
export function techniqueCultivationBonus(s: TechniqueEffectsContext) {
  const training = mainTraining(s),
    main = s.journey?.main;
  if (s.realm >= 3) return 0;
  if (s.realm === 2)
    return (
      (training >= 2 ? 1 : 0) +
      (s.outerSea?.method && s.outerSea.method !== "none" ? 2 : 0) +
      (s.conclave?.method && s.conclave.method !== "none" ? 2 : 0)
    );
  if (s.realm === 1)
    return (
      (training >= 2 ? 1 : 0) +
      (main && s.foundationJourney?.inheritance === main ? 1 : 0)
    );
  return (main === "spring" ? 3 : 0) + training * 2;
}
export function techniqueActivityEffect(
  s: TechniqueEffectsContext,
  activity: string,
) {
  const main = s.journey?.main,
    support = s.journey?.support;
  return {
    qi:
      (activity === "train" && main === "blade"
        ? 4
        : activity === "work" && main === "breath"
          ? 4
          : 0) +
      (activity === "train" || activity === "work" ? mainTraining(s) * 2 : 0),
    herbs:
      activity === "gather" && support === "herb" ? 1 + supportTraining(s) : 0,
    preventInjury: activity === "train" && support === "guard",
    study: activity === "meditate" && support === "lantern" ? 1 : 0,
  };
}
export function techniqueCombatProfile(s: TechniqueEffectsContext) {
  return {
    main: s.journey?.main ?? null,
    mainActive:
      s.conclave?.method !== "still" && s.outerSea?.method !== "clear",
    lantern: s.journey?.support === "lantern",
  };
}

/** Base exchanges only. Trial-board stances have their own rules. */
export function mainMoveCost(s: TechniqueEffectsContext & { herbs: number }, id: Technique) {
  if (techniques[id].slot !== "main") return "";
  if (!techniqueCombatProfile(s).mainActive) {
    const methods = [
      s.conclave?.method === "still" && "抱元守神法",
      s.outerSea?.method === "clear" && "澄息篇",
    ].filter(Boolean).join("和");
    return `须先改换${methods}的运功方式，本册招式才能生效。`;
  }
  const unit = activeCombatScale(s);
  const { spring, blade, breath } = effects;
  switch (id) {
    case "spring":
      return (s.herbs < spring.herbs ? "眼下无草，守势不能回气。" : "") +
        `有草时守势伤敌 −${spring.damagePenalty * unit}。受伤后仍有余力，才耗灵草 ${spring.herbs}，最多回气 ${spring.healing * unit}。`;
    case "blade":
      return `反击伤害 +${blade.damage * unit}。若没击倒对手，本合承伤 +${blade.incoming * unit}。`;
    case "breath":
      return `辨影伤害 +${breath.damage * unit}，承伤 −${breath.protection * unit}。遇上阵核，先辨阵路，下一招更重。`;
    default:
      return "";
  }
}

export function techniquePower(s: TechniqueEffectsContext) {
  return {
    damage:
      mainTraining(s) * 2 +
      (s.conclave?.method === "inherit" ? 5 : 0) +
      (s.conclave?.method !== "still" && s.outerSea?.method === "continue"
        ? 3
        : 0),
    armor:
      (s.journey?.support === "guard" ? effects.support.guard : 0) +
      supportTraining(s) +
      (s.conclave?.method === "still" ? effects.ward.still : 0) +
      (s.conclave?.method !== "still" && s.outerSea?.method === "clear"
        ? effects.ward.clear
        : 0),
  };
}
export const methodSense = { clear: 12, still: 24 } as const;
export function methodQuote(
  s: { realm: number; sense: number },
  book: "sea" | "conclave",
  current: string,
  next: string,
  acquired: boolean,
  safe: boolean,
) {
  const sea = book === "sea";
  const required = next === "clear" || next === "still" ? methodSense[next] : 0;
  return {
    months: current === "none" ? (sea ? 12 : 24) : sea ? 3 : 6,
    error:
      !acquired ||
      !safe ||
      !(sea ? ["continue", "clear"] : ["inherit", "still"]).includes(next) ||
      current === next
        ? sea
          ? "需澄息篇，在安全处选择未启用的运功方式"
          : "取回抱元凝神录后，在安全处参悟或转修"
        : s.realm < 2 || s.sense < required
          ? `需金丹${required ? "、神识 " + required : ""}。当前神识 ${s.sense}，可回洞府凝神。`
          : "",
  };
}
