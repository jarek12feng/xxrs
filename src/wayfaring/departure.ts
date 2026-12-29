import { auctionTimingWarnings } from "../auction";
import { conclaveCalendar } from "../conclave/calendar";
import { seaSchedule } from "../outer-sea/calendar";
import { commitments } from "../correspondence/view";
import { earlyRetreatSchedule } from "../early-retreat-schedule";
import { limitBySchedule } from "../timeline";
import type { State } from "../world";
import type { StoryRoute } from "./story-routes";

/** Only known dates. No simulation, and no second settlement of the journey. */
export function departureWarning(s: State, months: number) {
  if (!months) return "";
  const end = s.month + months;
  if (s.age + months >= s.limit) return "余寿不足以走完全程。";
  if (limitBySchedule(s.month, months, earlyRetreatSchedule(s)).event)
    return "途中有旧约或传讯，可能要先停下处理。";
  const contest = s.sectContest;
  if (
    s.realm < 2 &&
    (contest.stage === "invited" || contest.stage === "preparing")
  ) {
    if (!contest.reminded && end >= contest.starts)
      return "途中将收到内比传讯，届时暂歇，保留余程。";
    if (s.month < contest.starts + 12 && end >= contest.starts + 12)
      return "抵达时本届宗门内比已散场。";
  }
  const sea = s.outerSea;
  if (limitBySchedule(s.month, months, seaSchedule(s)).event)
    return "途中将到诸宗会期，收到来信时会停下。";
  if (sea.notice !== null && s.realm === 2) {
    const { current, active, registrationError } = conclaveCalendar(s);
    if (
      current &&
      !registrationError &&
      end >= (active ? current.roundBefore : current.registerBefore)
    )
      return end >= current.closeAt
        ? "抵达时本届诸宗会已散场。"
        : active
          ? "抵达时已来不及再战一轮。"
          : "抵达时已过本届最晚报名日。";
  }
  for (const c of commitments(s)) {
    // The journey itself may be the route to the meeting. Charging its
    // duration again here would flag an on-time arrival as late.
    if (c.deadline !== null && s.month < c.deadline && end >= c.deadline)
      return `「${c.title}」最迟第 ${c.deadline - 1} 月，此行要到第 ${end} 月才能抵达。`;
  }
  if (auctionTimingWarnings(s, months).length) return "抵达时拍卖会已散场。";
  return "";
}

export function canLeaveNow(s: State, months: number) {
  return (
    s.status === "alive" &&
    !s.pending &&
    !s.social.scene &&
    !s.wayfaring.trip &&
    !s.wayfaring.passage &&
    !s.nascentJourney.travel &&
    !departureWarning(s, months)
  );
}

/** Explicit chapter actions already show these fares. Map previews never opt in.
 * Keep decisions about contested sites, abandoned supplies and unfinished trips. */
export function quotedDeparture(s: State, route: StoryRoute) {
  if (route.error || route.startProgress || route.departureLabel) return false;
  const { intent } = route;
  switch (intent.type) {
    case "qiJourney":
      if (
        !["cave:depart", "ambush:depart", "enter:ledge"].includes(intent.action)
      )
        return false;
      break;
    case "foundationJourney":
      if (intent.action.kind !== "travel") return false;
      break;
    case "goldenCore":
      if (
        !["route", "farShore", "farShoreBySteps"].includes(intent.action.kind)
      )
        return false;
      break;
    case "outerSea":
      if (
        ![
          "sail",
          "home",
          "homeBySteps",
          "guild",
          "guildReturn",
          "return",
        ].includes(intent.action.kind)
      )
        return false;
      break;
    case "conclave":
      if (!["visit", "leave"].includes(intent.action.kind)) return false;
      break;
    case "lizhao":
      if (!["visit", "leave"].includes(intent.action.kind)) return false;
      break;
    case "nascentJourney":
      if (
        intent.action.kind === "continueTravel" ||
        intent.action.kind === "followBoat"
      )
        return false;
      break;
    case "recognition":
    case "outing":
      break;
    default:
      return false;
  }
  return canLeaveNow(s, route.months);
}
