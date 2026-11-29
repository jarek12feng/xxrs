import type { conclaveCalendar } from "../conclave/calendar";
import { tideDepartureDeadline, tideSchedule } from "../tide-survey";
import type { State } from "../world";

export function ferryTideStatus(s: State): string {
  const tide = tideSchedule(s.month);
  if (s.month < tide.opens) {
    return s.month < tide.announces
      ? `已涨潮 · 第${tide.opens}月再退`
      : `第${tide.opens}月退潮`;
  }
  if (s.tideSurvey.edition === tide.edition)
    return s.tideSurvey.outcome === "interrupted" ? "本期探潮已中止" : "本期已探";
  if (s.month >= tideDepartureDeadline(tide.closes, "careful"))
    return "来不及返渡";
  if (s.month >= tideDepartureDeadline(tide.closes, "deep"))
    return "只余浅探时间";
  return `退潮中 · 第${tide.closes}月涨潮`;
}

export function ferryTournamentNotice(
  month: number,
  {
    current,
    upcoming,
  }: Pick<ReturnType<typeof conclaveCalendar>, "current" | "upcoming">,
) {
  if (!upcoming) return null;
  const { edition, openAt, closeAt, registerBefore } = upcoming;
  const status =
    month >= registerBefore
      ? "本届报名已截止"
      : month >= openAt
        ? "本届报名中"
        : current && month < upcoming.announceAt
          ? `上届已散 · 第${openAt}月开场`
          : `第${openAt}月开场`;
  return {
    status,
    edition,
    openAt,
    closeAt,
    lastRegistration: registerBefore - 1,
  };
}
