import {goldenCap} from "../progression/caps";
import { harvestMaterials, materialStock } from "../economy/realm";
import { spiritReadiness } from "../spirit/profile";
import type { State } from "../world";
import { activityInterruption } from "../scene-activity";
import { quoteSettlement, settleResources } from "../economy";
import { advanceMonths } from "../timeline";
import { tidePeriod, tideWindow, tideSchedule, tideSurveyMonths } from "./calendar";
import { readBank, readingPower, type TideBank } from "./reading";
import { surveyReport } from "./outcomes";
export { tidePeriod, tideWindow, tideNotice, tideEdition, tideSchedule, tideSurveyMonths } from "./calendar";
export interface TideSurvey {
  edition: number;
  finished: number;
  finding?: "pattern" | "eye";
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
  if (Object.hasOwn(t,"finding") && (s.version < 143 || t.outcome !== "deep" ||
      (t.finding !== "pattern" && t.finding !== "eye"))) return false;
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
  const j = s.friendJourney;
  const chart = bank !== undefined && j?.visitedAt != null && j.carried;
  const cost = { stones: bank === undefined ? 6 : chart ? 300 : 600, herbs: 2 };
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
  if (chart) reading.text += chart === "lamp" ? "照着婉宁拓下的莲纹，省去半座照水阵。" : "循着婉宁量出的暗槽，省去半座照水阵。";
  const smooth = bank !== undefined && reading.change > 0;
  if (smooth && s.tideSurvey.finding === "eye") {
    cost.stones -= 200;
    reading.text += "你引泉眼入阵，又省了两枚中品灵石。";
  }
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
  if (bank && !smooth && s.tideSurvey.finding === "pattern") {
    reading.change += 6;
    reading.text += "叠上上回拓下的潮纹，逆水的走向清晰了，辨潮神识加6。";
  }
  const effectiveSense = spiritReadiness(s).effectiveSense + reading.change;
  const threshold = deepSenseRequired - (smooth ? 2 : 0);
  const success = a === "careful" || effectiveSense >= threshold;
  const cache = success && a === "deep" && bank !== undefined;
  if (cache) reading.text += smooth
    ? "顺流托起一只旧丹匣。"
    : "你逆流潜入泉底。";
  const materials = success ? (a === "careful" ? 4 : (cache && !smooth ? 30 : 6)) : 0;
  const reward = { herbs: success ? 0 : 2, iron: success && a === "deep" ? 2 : 0, ...(cache && smooth ? { spirit: 1 } : {}) };
  if (materials && materialStock(s,2) > 1e9 - materials) error ||= "凝露灵草已近上限，先腾出位置";
  error ||= quoteSettlement(s, cost, reward).error;
  const finding: TideSurvey["finding"] = cache ? (smooth ? "pattern" : "eye") : undefined;
  const gain=s.version>=145&&cache&&s.realm===2?Math.max(0,Math.min(goldenCap(s)-s.outerSea.cultivation,smooth?54:84)):0;
  return { ...schedule,gain, months, cost, reward, materials, gift, effectiveSense, threshold, reading, error, success, finding };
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
    if (q.finding) s.tideSurvey.finding = q.finding;
    if(q.gain){
      s.outerSea.cultivation+=q.gain;
      q.reading.text+=(q.finding==="eye"?"泉眼逆冲，重炼丹壁。":"循水纹行功。")+"丹元 +"+q.gain+"。";
    }
    if (q.materials) harvestMaterials(s, q.materials);
    if (!q.success) s.injury = Math.min(6, s.injury + 1);
  }
  s.tideSurvey.finished = s.month;
  const text =
    s.tideSurvey.outcome === "interrupted"
      ? `探潮途中行了${elapsed.elapsed}个月，行装已耗，未能取材。这一潮期的行程到此为止。`
      : surveyReport(s.tideSurvey);
  s.outerSea.last = s.tideSurvey.outcome === "interrupted" ? text : q.reading.text + text;
  s.log.unshift({ month: s.month, kind: "major", text: s.outerSea.last });
  s.log = s.log.slice(0, 180);
  s.seen = [...s.seen, id].slice(-512);
  return s;
}
