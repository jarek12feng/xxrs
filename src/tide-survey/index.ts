import { harvestMaterials, materialStock } from "../economy/realm";
import { spiritReadiness } from "../spirit/profile";
import type { State } from "../world";
import { activityInterruption } from "../scene-activity";
import { quoteSettlement, settleResources } from "../economy";
import { advanceMonths } from "../timeline";
import { tidePeriod, tideWindow, tideSchedule, tideSurveyMonths } from "./calendar";
import { readBank, readingPower, type TideBank } from "./reading";
import { resultText } from "./outcomes";
export { tidePeriod, tideWindow, tideNotice, tideEdition, tideSchedule, tideSurveyMonths } from "./calendar";
export interface TideSurvey {
  edition: number;
  finished: number;
  outcome: "none" | "careful" | "deep" | "retreated" | "interrupted";
}
export const freshTideSurvey = (): TideSurvey => ({
  edition: 0,
  finished: 0,
  outcome: "none",
});
import { finishedMirror, mirrorSense } from "../outer-sea/beacon/record";
export const deepSenseRequired = 24;
export const tideKnown = (s: State) => s.realm >= 2 && s.outerSea.cleared === 2;
export function validTideSurvey(s: State) {
  const t = s.tideSurvey;
  if (
    !t ||
    !Number.isSafeInteger(t.edition) ||
    t.edition < 0 ||
    !Number.isSafeInteger(t.finished) ||
    t.finished < 0 ||
    t.finished > s.month ||
    !["none", "careful", "deep", "retreated", "interrupted"].includes(t.outcome)
  )
    return false;
  if (t.edition === 0) return t.finished === 0 && t.outcome === "none";
  return (
    tideKnown(s) &&
    t.outcome !== "none" &&
    t.finished >= t.edition * tidePeriod &&
    t.finished < t.edition * tidePeriod + tideWindow
  );
}
export type TideSurveyAction = "careful" | "deep";
export function tideDepartureDeadline(closes: number, action: TideSurveyAction) {
  return closes - tideSurveyMonths[action];
}
export function tideQuote(s: State, a: TideSurveyAction, bank?: TideBank) {
  const schedule = tideSchedule(s.month),
    months = a === "careful" ? tideSurveyMonths.careful : tideSurveyMonths.deep;
  const cost = { stones: 6, herbs: 2 };
  let error = activityInterruption(s);
  if (!["careful", "deep"].includes(a)) error ||= "未知探查方式";
  if (!tideKnown(s)) error ||= "先走通退潮遗迹的两层旧府，认清旧潮路";
  if (
    s.realm !== 2 ||
    s.outerSea.location !== "ferry" ||
    s.conclave.location !== "away" ||
    s.lizhao.location !== "away"
  )
    error ||= "先循已有航路回到外海古渡";
  if (
    s.ascension ||
    s.nascentSoul.attempt ||
    s.itemGrowth.trial ||
    s.spirit.trial
  )
    error ||= "先完成眼前行功";
  if (s.tideSurvey.edition >= schedule.edition) {
    const closed = s.tideSurvey.outcome === "interrupted" ? "这一趟探潮已中止" : "本次潮隙已经探过";
    error ||= `${closed}。下次石道在第${schedule.opens + tidePeriod}月露出。`;
  } else if (s.month < schedule.opens)
    error ||= `潮水尚未退去，还需等${schedule.opens - s.month}个月。`;
  else if (s.month >= tideDepartureDeadline(schedule.closes, a))
    error ||= `从现在出发，赶不及涨潮前返渡。下次退潮在第${schedule.opens + tidePeriod}月。`;
  if (s.injury > 1) error ||= "先静养至伤势不超过1，再走湿滑石道";
  const reading = readBank(s.month, bank);
  if (bank !== undefined && a !== "deep") error ||= "浅廊只能沿绳行走";
  error ||= reading.error;
  if (reading.change > 0 && finishedMirror(s) === "glass") {
    reading.change += mirrorSense;
    reading.text += `掌镜映出水底细纹，辨潮神识另加${mirrorSense}。`;
  }
  const bond = s.goldenStory.reunion;
  const gift = bond.returnKnot ? bond.given : undefined;
  if (gift === "lamp" && reading.change > 0) {
    reading.change += readingPower;
    reading.text += "归潮结映出照虚灯的双星，你的神识穿过了第二重水影。";
  }
  if (gift === "seal" && reading.change < 0) {
    reading.change = 0;
    reading.text += "镇渊印的纹路从归潮结上浮起，替你稳住丹息。";
  }
  const effectiveSense = spiritReadiness(s).effectiveSense + reading.change;
  const success = a === "careful" || effectiveSense >= deepSenseRequired;
  const materials = success ? (a === "careful" ? 4 : 6) : 0;
  const reward = { herbs: success ? 0 : 2, iron: success && a === "deep" ? 2 : 0 };
  if (materials && materialStock(s,2) > 1e9 - materials) error ||= "凝露灵草已近上限，先腾出位置";
  error ||= quoteSettlement(s, cost, reward).error;
  return { ...schedule, months, cost, reward, materials, gift, effectiveSense, reading, error, success };
}
/** Atomic expedition with real outward/survey/return months; interruptions spend the visit, never grant loot. */
export function runTideSurvey(
  input: State,
  a: TideSurveyAction,
  id: string,
  tick: (s: State) => State,
  bank?: TideBank,
): State {
  if (input.seen.includes(id)) return input;
  const q = tideQuote(input, a, bank);
  if (q.error) return input;
  let s = structuredClone(input);
  if (settleResources(s, q.cost, {}).error) return input;
  s.tideSurvey = {
    edition: q.edition,
    finished: s.month,
    outcome: "interrupted",
  };
  const elapsed = advanceMonths(s, q.months, {
    tick,
    interrupt: (n) => activityInterruption(n),
  });
  s = elapsed.state;
  if (
    elapsed.elapsed === q.months &&
    s.status === "alive" &&
    !s.pending &&
    !s.social.scene
  ) {
    s.tideSurvey.outcome = q.success ? a : "retreated";
    if (settleResources(s, {}, q.reward).error) return input;
    if (q.materials) harvestMaterials(s, q.materials);
    if (!q.success) s.injury = Math.min(6, s.injury + 1);
  }
  s.tideSurvey.finished = s.month;
  const text =
    s.tideSurvey.outcome === "interrupted"
      ? `探潮途中行了${elapsed.elapsed}个月，行装已耗，未能取材。这一潮期的行程到此为止。`
      : resultText[s.tideSurvey.outcome];
  s.outerSea.last = s.tideSurvey.outcome === "interrupted" ? text : q.reading.text + text;
  s.log.unshift({ month: s.month, kind: "major", text: s.outerSea.last });
  s.log = s.log.slice(0, 180);
  s.seen = [...s.seen, id].slice(-512);
  return s;
}
