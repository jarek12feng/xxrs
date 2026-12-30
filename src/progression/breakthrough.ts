import { type Ascension } from "../ascension/state";

function breakthroughOdds(
  parts: { label: string; value: number }[],
  maximum: number,
  ascension?: Ascension | null,
) {
  const subtotal = parts.reduce((sum, part) => sum + part.value, 0);
  const strain = ascension?.step === 3 ? ascension.strain : null;
  const strainPenalty = (strain ?? 0) * 15;
  const clamp = (value: number) => Math.max(10, Math.min(maximum, value));
  const chance = clamp(subtotal - strainPenalty);
  return { parts, chance, maximum, strain, strainPenalty, strainLoss: clamp(subtotal) - chance };
}

export function breakthroughRuling(roll: number, odds: ReturnType<typeof breakthroughOdds>) {
  const judgment = `判定 ${roll}/100，成关范围 1–${odds.chance}。`;
  if (roll <= odds.chance || odds.strain === null) return judgment;
  if (!odds.strain) return judgment + "灵流已稳，这一关仍未叩开。";
  const loss = odds.strainLoss ? `，把握少 ${odds.strainLoss} 点` : "";
  return judgment + `行功留有紊乱 ${odds.strain} 层${loss}。`;
}

export interface FoundationBreakthroughContext {
  fieldPractice?: import("./field-practice").FieldPractice;
  ascension?: Ascension | null;
  foundation: number;
  mastery: number;
  injury: number;
  story: { luchi: string; trust: number };
}
export function breakthroughSuccess(s: { limit: number }) {
  return { realm: 1 as const, qi: 0, limit: s.limit + 100 * 12 };
}
export function breakthroughDetails(
  s: FoundationBreakthroughContext,
  pill = false,
) {
  const parts = [
    { label: "炼气基础", value: 45 },
    { label: "根基", value: s.foundation },
    { label: "剑意", value: Math.floor(s.mastery / 2) },
    {
      label: "陆迟护法",
      value:
        s.story.luchi === "foundation" ? (s.story.trust >= 4 ? 15 : 10) : 0,
    },
    { label: "伤势", value: -s.injury * 5 },
    { label: "筑基丹", value: pill ? 20 : 0 },
  ];
  const protectedPulse = pill && !s.injury && !s.ascension?.strain && s.fieldPractice?.qi?.choice === "seek";
  if (protectedPulse) parts.push({label:"泉心护脉",value:Math.max(0,100-parts.reduce((sum,p)=>sum+p.value,0))});
  return breakthroughOdds(parts, protectedPulse ? 100 : 95, s.ascension);
}

export function foundationFailure(s: {
  qi: number;
  ward: boolean;
  injury: number;
  limit: number;
}) {
  return {
    qi: Math.floor((s.qi * (s.ward ? 9 : 7)) / 10),
    ward: false,
    injury: Math.min(6, s.injury + 2),
    limit: s.limit - (s.ward ? 0 : 12),
  };
}
export function goldenSuccess(s: { limit: number }) {
  return {
    realm: 2 as const,
    limit: s.limit + 300 * 12,
    cultivationRemainder: 0,
  };
}
export interface GoldenBreakthroughContext {
  second?: unknown;
  ascension?: Ascension | null;
  injury: number;
  foundation: number;
  journey: { main: string | null };
  growth: { training: Record<string, number> };
  goldenCore: {
    site: string;
    guard: boolean;
    attempts: number;
    champion: string;
    pills: number;
  };
  foundationJourney: {
    cultivation: number;
    epilogue: boolean;
    condensation: boolean;
    won: readonly string[];
  };
}
export function goldenBreakthroughError(s: GoldenBreakthroughContext) {
  const g = s.goldenCore,
    q = s.foundationJourney;
  return g.champion === "pending"
    ? "先选取已获得的魁首培养，再行凝丹"
    : q.cultivation !== 600 ||
        !q.epilogue ||
        !q.condensation ||
        !q.won.includes("culmination")
      ? "先完成稳脉、贯流与长风归流，修至圆满并归山"
      : !g.pills
        ? "每次叩关需一枚凝丹丹药；可由大比或药圃取得主药后炼制"
        : g.site === "none"
          ? "先租用、修复或领取一处凝丹灵地"
          : s.injury
            ? "先静养至伤势归零，再行凝丹"
            : "";
}
export function goldenBreakthroughDetails(s: GoldenBreakthroughContext, ascension = s.ascension) {
  const { site, guard, attempts } = s.goldenCore;
  return breakthroughOdds([
    { label: "筑基圆满", value: s.second ? 46 : 55 },
    { label: "根基", value: Math.floor(s.foundation / 2) },
    { label: "主修", value: s.journey.main ? s.growth.training[s.journey.main] * 4 : 0 },
    { label: "灵地", value: site === "none" ? 0 : site === "repaired" ? 8 : 12 },
    { label: "护持", value: guard ? 15 : 0 },
    { label: "叩关体悟", value: Math.min(10, attempts * 5) },
    { label: "三段行功", value: ascension?.step === 3 ? 10 : 0 },
  ], 100, ascension);
}

export function goldenChance(s: GoldenBreakthroughContext, ascension = s.ascension) {
  return goldenBreakthroughDetails(s, ascension).chance;
}
