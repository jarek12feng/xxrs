import { nascentBaseGain, nascentCap, nascentPracticeMonth, nascentRetreatAvailable, nascentStage, type NascentPracticeContext } from "../nascent-journey/growth";
import {
  mainTraining,
  techniqueCultivationBonus,
  techniqueActivityEffect,
} from "../techniques";
import { equipmentCultivationBonus } from "../equipment";
import { breathWorkTenths } from "../techniques/catalog";
import { goldenCap, foundationCap, hasSteady, qiCap } from "./caps";
import type { FoundationProgress } from "../foundation-journey/growth-state";
import type { QiJourney } from "../qi-journey/state";
/** Shared pure cultivation rules; optional fields also support the first-volume core. */
export interface Cultivator extends NascentPracticeContext {
  high?: { power:number };
  foundationSetback?: { streak: number };
  secretPact?: import("../secret-pact/state").SecretPact;
  realm: number;
  conclave?: { stage: number; method: string; location?: string };
  outerSea?: {
    location?: string;
    cultivation: number;
    method: string;
    notice?: number | null;
    reminded?: boolean;
  };
  month?: number;
  cultivationRemainder?: number;
  qiJourney?: QiJourney;
  qi: number;
  age: number;
  limit: number;
  path: string;
  status: string;
  journey?: {
    main: string | null;
    equipped?: string | null;
    relics?: Record<string, number>;
  };
  foundationJourney?: FoundationProgress & {
    location?: string;
    cultivation: number;
    inheritance: string;
    rescue: number;
  };
}
export const minorStageNames = ["前期", "中期", "后期", "圆满"] as const;
export function cultivationStageIndex(s: Cultivator): 0 | 1 | 2 | 3 {
  if (s.realm >= 3) return nascentStage(s.high?.power ?? s.nascentJourney?.growth.cultivation ?? 0);
  if (s.realm === 2) return (s.conclave?.stage ?? 0) as 0 | 1 | 2 | 3;
  return Math.min(
    3,
    Math.floor(
      (s.realm === 1 ? (s.foundationJourney?.cultivation ?? 0) : s.qi) /
        (s.realm === 1 ? 200 : 120),
    ),
  ) as 0 | 1 | 2 | 3;
}
export function realmStageLabel(s: Cultivator) {
  return `${s.realm >= 3 ? "元婴" : s.realm === 2 ? "金丹" : s.realm === 1 ? "筑基" : "炼气"}${minorStageNames[cultivationStageIndex(s)]}`;
}
export const remainingLifeMonths = (s: Pick<Cultivator, "age" | "limit">) =>
  Math.max(0, s.limit - s.age);
export function formatLifeMonths(months: number) {
  const n = Math.max(0, Math.floor(months));
  return n >= 12
    ? `${Math.floor(n / 12)} 年${n % 12 ? ` ${n % 12} 月` : ""}`
    : `${n} 月`;
}
/** The last twenty years gradually reduce meditation efficiency to one quarter. */
export function lifeEfficiency(s: Pick<Cultivator, "age" | "limit">) {
  const left = remainingLifeMonths(s);
  return left === 0 ? 0 : 0.25 + 0.75 * Math.min(1, left / 240);
}
export function cultivationBaseGain(s: Cultivator) {
  if (s.realm >= 3) return nascentRetreatAvailable(s) ? nascentBaseGain(s, s.nascentJourney!.growth.cultivation) : 0;
  const technique = techniqueCultivationBonus(s);
  if (s.realm === 2) return 6 + technique;
  if (s.realm === 1)
    return (
      2 +
      (s.root >= 8 ? 1 : 0) +
      technique +
      (s.foundationJourney && hasSteady(s.foundationJourney) ? 1 : 0) +
      equipmentCultivationBonus(s)
    );
  return (
    (s.journey ? 10 : s.path === "wood" ? 10 : 14) +
    Math.max(0, s.root - 4) +
    technique
  );
}

// Keep the first journey and the rendezvous at their original pace. Rebuilding
// after a failed attempt reuses the meridians already opened on the first pass.
function practiceUnits(s: Cultivator) {
  if (s.realm === 2) return (s.conclave?.stage ?? 0) >= 2 ? 7 : 12;
  if (s.realm === 1) return 24;
  if (!s.qiJourney) return s.qi < 180 ? 240 : 60;
  if (s.qi < 240) return 48;
  return s.foundationSetback?.streak ? 24 : 5;
}

export const swordFlowCap = 300;
export function swordFlow(s: Cultivator) {
  return s.realm === 0 && s.qiJourney?.gates === 2 &&
    s.qiJourney.vaultFind === "cutPin" && s.qiJourney.preparations.some(p => p.sect === 3) &&
    s.qi >= 240 && s.qi < swordFlowCap &&
    !s.foundationSetback?.streak && s.journey?.main === "blade" && mainTraining(s) > 0;
}

function meditationUnits(s: Cultivator, bonus = 0) {
  return Math.max(1, Math.round(
    cultivationBaseGain(s) * lifeEfficiency(s) * practiceUnits(s) * (1 + (bonus + (swordFlow(s) ? 75 : 0)) / 100),
  ));
}

export function cultivationMonth(s: Cultivator, bonus = 0) {
  const remainder = s.cultivationRemainder ?? 0;
  if (s.realm === 3 && nascentRetreatAvailable(s)) {
    const g = s.nascentJourney!.growth;
    const next = s.status === "alive" ? nascentPracticeMonth(g, nascentBaseGain(s, g.cultivation), lifeEfficiency(s) * (1 + bonus / 100)) : g;
    return { gain: next.cultivation - g.cultivation, remainder: next.remainder };
  }
  if (s.realm >= 3 || s.status !== "alive" || remainingLifeMonths(s) === 0)
    return { gain: 0, remainder };
  // A full point takes sustained practice. Main training, root and earned methods shorten it.
  const total = remainder + meditationUnits(s, bonus);
  return { gain: Math.floor(total / 240), remainder: total % 240 };
}
/** Reward at an already advanced month. Death always precedes its reward. */
export function cultivationGainAtAge(s: Cultivator) {
  return cultivationMonth(s).gain;
}
export const cultivationMonthlyGain = (s: Cultivator, bonus = 0) =>
  s.realm >= 3 ? cultivationMonth({ ...s, age: s.age + 1 }, bonus).gain : (
    s.realm === 2
      ? (s.outerSea?.cultivation ?? 0) >= goldenCap(s)
      : s.realm === 1
        ? (s.foundationJourney?.cultivation ?? 0) >= foundationCap(s)
        : s.qi >= qiCap(s)
  )
    ? 0
    : cultivationMonth({ ...s, age: s.age + 1 }, bonus).gain;
/** Ignores narrative interruptions; reports the maximum safe batch, not a promise to skip events. */
export function cultivationProjection(
  s: Cultivator,
  requestedTarget?: number,
  batchLimit = 12,
  bonus = 0,
  monthlyBonus?: (elapsed: number) => number,
) {
  if (s.realm >= 3) {
    const remainingMonths = remainingLifeMonths(s);
    const current = s.nascentJourney?.growth.cultivation ?? 0;
    const target = nascentRetreatAvailable(s) ? Math.max(current, Math.min(nascentCap(current), requestedTarget ?? nascentCap(current))) : current;
    const missing = target - current;
    const rate = nascentBaseGain(s, current);
    let g = s.nascentJourney?.growth;
    let elapsed = 0, batchMonths = 0, batchGain = 0;
    while (g && s.status === "alive" && g.cultivation < target && elapsed + 1 < remainingMonths) {
      elapsed++;
      const efficiency = lifeEfficiency({ age: s.age + elapsed, limit: s.limit });
      g = nascentPracticeMonth(g, rate, efficiency * (1 + bonus / 100));
      if (elapsed <= batchLimit) {
        batchMonths = elapsed;
        batchGain = g.cultivation - current;
      }
    }
    const monthsToTarget = g && nascentRetreatAvailable(s) && g.cultivation >= target ? elapsed : null;
    return {
      current, target, missing, bottleneck: true,
      monthlyGain: cultivationMonthlyGain(s, bonus), efficiency: lifeEfficiency({ age: s.age + 1, limit: s.limit }),
      monthsToTarget, batchMonths, batchGain, remainingMonths,
      remainingAfterTarget: monthsToTarget === null ? null : remainingMonths - monthsToTarget,
    };
  }
  const current =
    s.realm === 2
      ? (s.outerSea?.cultivation ?? 0)
      : s.realm === 1
        ? (s.foundationJourney?.cultivation ?? 0)
        : s.qi;
  const cap =
    s.realm === 2 ? goldenCap(s) : s.realm === 1 ? foundationCap(s) : qiCap(s);
  const step = s.realm === 2 ? 300 : s.realm === 1 ? 200 : 120;
  const nextTarget =
    s.realm === 1 &&
    current >= 400 &&
    current < 500 &&
    s.foundationJourney &&
    hasSteady(s.foundationJourney)
      ? 500
      : (cultivationStageIndex(s) + 1) * step;
  const target = Math.max(
    current,
    Math.min(cap, requestedTarget ?? nextTarget),
  );
  const missing = target - current;
  const remainingMonths = remainingLifeMonths(s);
  let gain = 0,
    elapsed = 0,
    batchGain = 0,
    batchMonths = 0,
    remainder = s.cultivationRemainder ?? 0;
  const projected = { ...s };
  while (
    gain < missing &&
    elapsed + 1 < remainingMonths &&
    s.status === "alive"
  ) {
    elapsed++;
    projected.qi = s.realm ? s.qi : current + gain;
    projected.age = s.age + elapsed;
    projected.cultivationRemainder = remainder;
    const month = cultivationMonth(projected, monthlyBonus?.(elapsed) ?? bonus);
    remainder = month.remainder;
    gain += Math.min(cap - current - gain, month.gain);
    if (elapsed <= batchLimit) {
      batchGain = gain;
      batchMonths = elapsed;
    }
  }
  const monthsToTarget = gain >= missing ? elapsed : null;
  return {
    current,
    bottleneck: cap < (s.realm === 2 ? 1200 : s.realm === 1 ? 600 : 360),
    target,
    missing,
    monthlyGain: cultivationMonthlyGain(s, bonus),
    efficiency: lifeEfficiency({ ...s, age: s.age + 1 }),
    monthsToTarget,
    batchMonths,
    batchGain,
    remainingMonths,
    remainingAfterTarget:
      monthsToTarget === null ? null : remainingMonths - monthsToTarget,
  };
}

/** Incidental practice cannot outgrow dedicated meditation after the first bottleneck. */
export function incidentalQiGain(s: Cultivator, activity: string) {
  if (s.realm) return 0;
  const technique = techniqueActivityEffect(s, activity);
  const base =
    activity === "train"
      ? 10 + technique.qi
      : activity === "work"
        ? technique.qi
        : activity === "gather"
          ? 3
          : activity === "meditate"
            ? 2
            : 0;
  if(!s.qiJourney)return s.qi<180?base:activity==="train"?Math.ceil(base/3):Math.min(1,base);
  if (s.qi >= 240) return activity === "train" ? 1 : 0;
  return activity === "train" ? Math.min(2, Math.ceil(base / 5)) : Math.min(1, base);
}

/** Tenths of this month's unassisted practice. Re-evaluate on changing manuals. */
export function breathWorkRate(s: Cultivator) {
  if (s.realm || !s.qiJourney || s.qi < 240 || s.journey?.main !== "breath") return 0;
  return mainTraining(s) ? breathWorkTenths.trained : breathWorkTenths.learned;
}

/** Never multiply a previous month's remainder or an array bonus into wages. */
export function incidentalPractice(s: Cultivator, activity: string) {
  let units = s.cultivationRemainder ?? 0;
  if (s.realm || s.status !== "alive" || s.age >= s.limit) return { gain: 0, remainder: units };
  const rate = activity === "work" ? breathWorkRate(s) : 0;
  if (rate) units += Math.floor(meditationUnits(s) * rate / 10);
  else if (s.qi >= 240 && s.qiJourney && (activity === "gather" || activity === "meditate" ||
      (activity === "work" && techniqueActivityEffect(s, activity).qi > 0)))
    units += Math.round(16 * lifeEfficiency(s));
  return { gain: incidentalQiGain(s, activity) + Math.floor(units / 240), remainder: units % 240 };
}

/** A constant-pace comparison, excluding fresh insight, future gates and ageing. */
export function monthsAtCurrentRate(s:Cultivator, missing:number, bonus=0) {
  if (missing<=0)return 0;
  if(s.realm===3) {
    const g=s.nascentJourney!.growth;
    const rate=nascentBaseGain(s,g.cultivation)*lifeEfficiency(s)*(1+bonus/100);
    return Math.ceil((missing*1000-g.remainder)/Math.max(1,Math.round(1000*rate)));
  }
  const units = missing * 240 - (s.cultivationRemainder ?? 0);
  const pace = meditationUnits(s, bonus);
  if (swordFlow(s) && s.qi + missing > swordFlowCap) {
    const fast = Math.ceil(((swordFlowCap - s.qi) * 240 - (s.cultivationRemainder ?? 0)) / pace);
    return fast + Math.ceil((units - fast * pace) / meditationUnits({ ...s, qi: swordFlowCap }, bonus));
  }
  return Math.ceil(units / pace);
}
