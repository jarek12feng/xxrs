import { ferryTravel } from "../outer-sea/ferry-travel";
import {
  deepSenseRequired,
  tideDepartureDeadline,
  tideEdition,
  tideKnown,
  tideQuote,
  tideSchedule,
  tideSurveyMonths,
} from "../tide-survey";
import type { State } from "../world";
import type { Commitment } from "./view";

type TideEdition = ReturnType<typeof tideEdition>;

export function surveyPreparation(s: State): string {
  const deep = tideQuote(s, "deep");
  const risk = deep.success ? "足够辨清深处潮纹。" : "贸然深入会折返，伤势加1。";
  return `入廊时交灵石${deep.cost.stones}、灵草${deep.cost.herbs}，伤势须在1以内。浅探${tideSurveyMonths.careful}个月，深探${deep.months}个月。深处需神识${deepSenseRequired}，你现有${deep.effectiveSense}，${risk}`;
}

export function tideLetterEdition(id: string): TideEdition | null {
  const match = /^tide:([1-9]\d*):notice$/.exec(id);
  if (!match) return null;
  const cycle = tideEdition(Number(match[1]));
  return Number.isSafeInteger(cycle.closes) ? cycle : null;
}

function tideEntryBlock(s: State, cycle: TideEdition): string {
  if (s.tideSurvey.edition === cycle.edition) return "本次已有行旅结果";
  if (s.realm !== 2 || !tideKnown(s)) return "这封潮讯留作见闻";
  if (s.month >= cycle.closes) return "本次已涨潮，可候下次";
  if (s.month >= tideDepartureDeadline(cycle.closes, "careful"))
    return "已赶不上涨潮前返渡，可候下次";
  return "";
}

function tideItinerary(s: State, cycle: TideEdition) {
  const travel = ferryTravel(s);
  const start = Math.max(s.month + (travel?.months ?? 0), cycle.opens);
  const action =
    start < tideDepartureDeadline(cycle.closes, "deep") ? "deep" : "careful";
  const deadline = tideDepartureDeadline(cycle.closes, action);
  return { travel, start, action, deadline, months: tideSurveyMonths[action] };
}

export function tideLetterStatus(s: State, cycle: TideEdition): string {
  const block = tideEntryBlock(s, cycle);
  if (block) return block;
  const plan = tideItinerary(s, cycle);
  if (!plan.travel) return "回古渡的完整航程待核对";
  if (plan.start >= plan.deadline) return "按当前航程已赶不上涨潮前返渡";
  if (plan.action === "careful") return "按当前航程仅来得及浅探";
  return s.month < cycle.opens
    ? "尚未退潮，可先安排回古渡"
    : "留得出深探往返时间";
}

export function tideCommitment(
  s: State,
  cycle: TideEdition,
  id: string,
): Commitment | null {
  if (tideEntryBlock(s, cycle)) return null;
  const plan = tideItinerary(s, cycle);
  if (plan.start >= plan.deadline) return null;
  const survey = plan.action === "deep" ? "深探" : "浅探";
  return {
    id,
    title: `第${cycle.edition}期潮隙侧廊`,
    place: "外海古渡 · 潮隙侧廊",
    deadline: plan.deadline,
    travelMonths: plan.travel?.months ?? null,
    window: { kind: "tide", months: plan.months },
    preparation: `第${cycle.opens}月露出石道，第${cycle.closes}月涨潮。${survey}往返${plan.months}个月，最迟第${plan.deadline - 1}月从古渡动身。行装需灵石6、灵草2。`,
    destination: "world",
  };
}

export function tideLetterLead(s: State, cycle: TideEdition): string {
  if (s.realm !== 2 || !tideKnown(s)) return "";
  const plan = tideItinerary(s, cycle);
  if (tideEntryBlock(s, cycle) || plan.start >= plan.deadline) {
    const candidate = tideEdition(
      Math.max(cycle.edition + 1, tideSchedule(s.month).edition),
    );
    const nextPlan = tideItinerary(s, candidate);
    const next =
      tideEntryBlock(s, candidate) || nextPlan.start >= nextPlan.deadline
        ? tideEdition(candidate.edition + 1)
        : candidate;
    return `下一次可安排的退潮在第${next.opens}月。`;
  }
  if (!plan.travel)
    return s.wayfaring.passage || s.wayfaring.trip
      ? "请先继续或放弃当前行程，再核对回古渡的航路。"
      : "回古渡的完整航程尚不可确认，请先核对当前现场。";
  const route =
    plan.travel.months === 0
      ? plan.travel.route
      : `${plan.travel.route}，回古渡需${plan.travel.months}个月`;
  const survey = plan.action === "deep" ? "深探" : "浅探";
  return `${route}。最早第${plan.start}月可${survey}，往返${plan.months}个月，预计第${plan.start + plan.months}月返渡。行装与伤势以古渡现场为准。`;
}
