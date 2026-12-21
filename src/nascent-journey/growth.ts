import {cultivationBonus} from "./fourth/consequence";
import type {Fourth} from "./fourth/record";
import type { War } from "./war/record";
import { monumentNames } from "./pilgrimage-state";

/** The Nascent track starts after the first crossing. Golden cultivation stays in its own ledger. */
export interface NascentGrowth {
  cultivation: number;
  /** Thousandths of one point from monthly practice. */
  remainder: number;
  /** Unspent insight from practice awards that reached a closed gate. */
  insight: number;
}

export const freshNascentGrowth = (): NascentGrowth => ({ cultivation: 0, remainder: 0, insight: 0 });
export const nascentThresholds = [600, 1200, 1800, 2400] as const;
// Evidence awards remain absolute. Visiting the world now saves decades of retreat.
const monthlyRates = [0.25, 0.3, 0.375, 0.45] as const;

function nascentBand(cultivation: number) {
  return Math.min(3, Math.floor(cultivation / 600));
}
export function nascentStage(cultivation: number): 0 | 1 | 2 | 3 {
  return cultivation >= 2400 ? 3 : cultivation >= 1200 ? 2 : cultivation >= 600 ? 1 : 0;
}
export function nascentCap(cultivation: number) {
  return cultivation >= 2400 ? 2400 : nascentThresholds[nascentBand(cultivation)]! - 1;
}

export function validNascentGrowth(value: unknown): value is NascentGrowth {
  if (!value || typeof value !== 'object') return false;
  const g = value as NascentGrowth;
  const integer = (n: number, max: number) => Number.isSafeInteger(n) && n >= 0 && n <= max;
  // Three independent proofs and the first confluence each settle at most once.
  return integer(g.cultivation, 2400) && integer(g.remainder, 999) && integer(g.insight, 660)
    && (g.cultivation !== nascentCap(g.cultivation) || g.remainder === 0)
    && (g.insight === 0 || g.cultivation >= 599);
}

/** The scene records its one-time proof in the same command as this award. */
export function awardNascentInsight(g: NascentGrowth, amount: 180 | 120) {
  if (g.cultivation === 2400) return;
  const applied = Math.min(amount, nascentCap(g.cultivation) - g.cultivation);
  g.cultivation += applied;
  g.insight += amount - applied;
  if (g.cultivation === nascentCap(g.cultivation)) g.remainder = 0;
}
export function confirmNascentMiddle(g: NascentGrowth, recalled: boolean) {
  if (!recalled || g.cultivation !== 599) return false;
  g.cultivation = 600;
  return true;
}

export function confirmNascentLate(g: NascentGrowth, returned: boolean) {
  if (!returned || g.cultivation !== 1199) return false;
  g.cultivation = 1200;
  return true;
}

export function confirmUnityPreparation(g: NascentGrowth, tested: boolean) {
  if (!tested || g.cultivation !== 1799) return false;
  g.cultivation = 1800;
  return true;
}

interface NascentEvidence {
  furnace: { recalled: boolean };
  valley?: { outcome: string };
  steles?: { recalled: boolean };
}

export function nascentEvidenceCount(j: NascentEvidence) {
  return Number(j.furnace.recalled) + Number(!!j.valley && j.valley.outcome !== 'none') + Number(!!j.steles?.recalled);
}

interface NascentLocationContext {
  outerSea?: { location?: string };
  foundationJourney?: { location?: string };
  conclave?: { location?: string };
  lizhao?: { location?: string };
  wayfaring?: { trip: unknown; passage: unknown };
}

export function nascentRoomLocation(s: NascentLocationContext, allowInland: boolean) {
  if (s.conclave?.location !== 'away' || s.lizhao?.location !== 'away' ||
      s.wayfaring?.trip || s.wayfaring?.passage) return false;
  return s.outerSea?.location === 'ferry' ||
    (allowInland && s.outerSea?.location === 'home' && s.foundationJourney?.location === 'home');
}

export interface NascentPracticeContext extends NascentLocationContext {
  nascentSoul?: { ability: string };
  fieldPractice?: { nascent?: { choice?: "seek" | "retreat"; hired?: true } };
  nascentJourney?: NascentEvidence & {
    confluence?: true;
    growth: NascentGrowth;
    voyage?: { returned: boolean };
    gate?: { solved: boolean };
    works?: { complete: boolean; plan?: string };
    fullWorks?: { phase: number; revised?: boolean };
    pilgrimage?: { monument: boolean };
    ending?: { outcome: string };
    ruan?: {end?:string};
    fourth?: Pick<Fourth,"end">;
    war?: Pick<War,"claims"|"ceded">;
    location: string;
    travel: unknown;
  };
  root: number;
  journey?: { main: string | null };
  growth?: { training: Record<string, number> };
}

export function nascentRetreatAvailable(s: NascentPracticeContext) {
  return s.nascentSoul?.ability === 'done' && s.nascentJourney?.location === 'home' && !s.nascentJourney.travel && nascentRoomLocation(s, true);
}
export function nascentGateAction(s: NascentPracticeContext) {
  const j = s.nascentJourney;
  if (!j || !nascentRetreatAvailable(s)) return null;
  const proofs = nascentEvidenceCount(j);
  if (j.growth.cultivation === 599 && proofs) return 'advanceMiddle';
  if (j.growth.cultivation === 1199 && proofs >= 2 && j.voyage?.returned) return 'advanceLate';
  if (j.growth.cultivation === 1799 && j.gate?.solved && j.works?.complete) return 'prepareUnity';
  return null;
}
export function nascentBlock(s: NascentPracticeContext) {
  if (s.nascentSoul?.ability !== 'done' || !s.nascentJourney)
    return '出关后先安排大典，再去勘察潮隙，护船过渡。';
  if (!nascentRetreatAvailable(s)) return '可回外海古渡静室或听松行前居安顿，再行闭关。';
  const g = s.nascentJourney.growth;
  if (g.cultivation < nascentCap(g.cultivation)) return '';
  if (g.cultivation === 599) return nascentEvidenceCount(s.nascentJourney)
    ? '婴元已满。可在静室合念叩关，亲证元婴中期。'
    : '婴元已满。循古渡归舟的线索，去云外天炉、无春药谷或无字碑林带回一种亲证，再来合念叩关。';
  if (g.cultivation === 1199) {
    if (nascentEvidenceCount(s.nascentJourney) < 2) return '婴元已满。天炉、药谷、碑林，另挑一处走一趟。凑齐两种实证，再去古渡做两岸试航。';
    return s.nascentJourney.voyage?.returned
      ? '空船已回。回静室对照两岸水痕，便可晋入元婴后期。'
      : '婴元已满。两岸试航须在水上化解回流，亲手从对岸接回空船。';
  }
  if (g.cultivation === 1799) {
    if (!s.nascentJourney.gate?.solved) return '婴元已到后期关口。去旧界闸半开天门，查清灵压落在何处，再到古渡选图试做。';
    const works = s.nascentJourney.works;
    if (works?.complete) return '样图已试过。可在静室循图运气，试着将神念合到一处。';
    if (works?.plan && works.plan !== 'none') return '样图已选好。回古渡查看备料和工期，照图试成再回静室。';
    return '灵压的去向已经查明。到古渡石埠挑一张样图，照图试成再回静室。';
  }
  const plan = s.nascentJourney.works?.plan;
  const site = plan === "lamp" || plan === "locks" || plan === "beacon" ? monumentNames[plan] : "收念处";
  if (g.cultivation === 2400) {
    if (s.nascentJourney.ending?.outcome === 'stay') return '你已留界立传，两岸仍可随时回访。';
    return s.nascentJourney.pilgrimage?.monument ? '元婴圆满。可在古渡静室查验三关强弱、决定去留，也可继续巡游。' : `元婴圆满。回${site}旁立碑，再沿旧路访看两岸。`;
  }
  if (s.nascentJourney.fullWorks?.phase !== 3) {
    if (!s.nascentJourney.fullWorks?.revised) {
      const clue = plan === 'lamp' ? '两盏灯熄灭的先后' : plan === 'locks' ? '样舟尾浪退尽的时辰' : '银叶归来时的星位';
      return `婴元止于2399。回古渡，照着上回记下的${clue}改好样图。`;
    }
    if (plan === 'lamp') return '婴元止于2399。接通梨园和药庄的水渠，等种药人能自己分水，再去收念。';
    if (plan === 'locks') return '婴元止于2399。送重舟过闸，再把闸柄交还闸工，看两岸如何接应下一班船。';
    return '婴元止于2399。让银叶从旧闸寻路归来，再看云外炉台的学徒能否独自认星。';
  }
  return `婴元止于2399。两岸已稳，去${site}收回最后一念。`;
}

// Only a completed crossing teaches the tides. Spending the pilot at the gate
// does not erase the experience. Retreat projections call this same function.
function practiceRate(s: NascentPracticeContext, cultivation: number) {
  const band = nascentBand(cultivation);
  if (!s.nascentJourney?.confluence || band < 2) return monthlyRates[band]!;
  const crossing = s.fieldPractice?.nascent;
  if (crossing?.choice !== "seek") return band === 2 ? 0.175 : 0.195;
  if (crossing.hired) return band === 2 ? 0.24 : 0.28;
  return band === 2 ? 0.345 : 0.405;
}

/** Equipped main methods have three earned levels: known, trained, mastered. */
export function nascentBaseGain(s: NascentPracticeContext, cultivation: number) {
  const main = s.journey?.main;
  const rank = main ? 1 + (s.growth?.training[main] ?? 0) : 0;
  const innate = (Math.min(10, Math.max(4, s.root)) - 6) * 0.02;
  const bonus = Math.min(1.5, 1 + innate + rank * 0.08 + (s.nascentJourney && nascentEvidenceCount(s.nascentJourney) ? 0.08 : 0));
  const school=s.nascentJourney?.ruan?.end;
  const first=cultivation>=600?0:school==="solo"?0.06:school==="ally"?0.04:0;
  const fourth = cultivation<1200 ? cultivationBonus(s.nascentJourney?.fourth?.end) : 0;
  const war = s.nascentJourney?.war;
  const vein = war?.claims?.valley && war.ceded !== "valley" ? 0.12 : 0;
  return practiceRate(s, cultivation) * bonus + first + fourth + vein;
}

/** One already-advanced, living month; projection and settlement use the identical integer arithmetic. */
export function nascentPracticeMonth(g: NascentGrowth, base: number, efficiency: number): NascentGrowth {
  const space = nascentCap(g.cultivation) - g.cultivation;
  if (!space || efficiency <= 0) return g;
  const units = g.remainder + Math.round(1000 * base * efficiency);
  const ordinary = Math.min(space, Math.floor(units / 1000));
  const absorbed = Math.min(space - ordinary, g.insight, 1);
  const gain = ordinary + absorbed;
  return {
    cultivation: g.cultivation + gain,
    remainder: gain === space ? 0 : units % 1000,
    insight: g.insight - absorbed,
  };
}
