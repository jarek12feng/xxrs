import { foundationCap } from "../progression/caps";
import type { ResourceRoute } from "./growth-state";
import type { State } from "../world";
import { isLineageForm, type LineageForm } from "../golden-core/lineage";

// The reply teaches a way in. The later letter needs the actual field result,
// whether the player used that approach or reached it by another route.
export const letterLessons = {
  spring: {
    reply: "keep",
    route: "estate",
    choice: "careful",
    months: 3,
    site: "药庄",
    method: "以藤托床",
    task: "保全根床",
    material: "养元药心",
    late: "留根入药",
    benefit: "兼得凝丹护持",
    label: "以藤托床 · 保全根床，留足药量",
    result:
      "你把一把藤须穿进泥底。岑霁抽出药铲，半床松土都挂在藤网上。根床保住了。",
  },
  blade: {
    reply: "share",
    route: "snow",
    choice: "swift",
    months: 1,
    site: "雪线",
    method: "合剑破风",
    task: "抢过风口",
    material: "寒髓晶",
    late: "逆流磨剑",
    benefit: "额外修为最多 36",
    label: "合剑破风 · 抢过风口，迎战霜角鹿承伤增加",
    result:
      "你一抬手，身侧便响起讲剑那日的第二声剑鸣。风口裂开，霜角鹿已冲到眼前。这一战承伤增加。",
  },
  breath: {
    reply: "keep",
    route: "frontier",
    choice: "careful",
    months: 6,
    site: "古道",
    method: "按图接回流",
    task: "修复回流支点",
    material: "归元阵髓",
    late: "应悬赏交阵图",
    benefit: "兼得至多 48 修为",
    label: "按图接回流 · 修复支点，此后入外缘免补给",
    result:
      "你把阵图反扣在两枚楔孔之间。岸边的绳结随水一沉一浮，始终绷着。支点已稳，往后入外缘免补给。",
  },
} as const;

export function letterLesson(s: State, form = s.journey.main) {
  if (!isLineageForm(form)) return;
  const reply = s.foundationCrossroads?.[200];
  const lesson = letterLessons[form];
  if (reply?.form === form && reply.choice === lesson.reply) return lesson;
}

export function letterFulfilled(s: State, form: LineageForm) {
  const lesson = letterLesson(s, form);
  if (!lesson) return false;
  const field = s.foundationJourney.growth.routes[lesson.route];
  return field.processed && field.choice === lesson.choice;
}

// Before replying and after changing manuals the field may already be
// settled. Only the matching choice matters, even if made without the letter.
export function fieldErrand(s: State, form: LineageForm) {
  const l = letterLessons[form];
  const p = s.foundationJourney.growth.routes[l.route];
  if (p.choice && p.choice !== l.choice)
    return {
      missed: true,
      text: l.site + "取舍已定，已错过「" + l.task + "」。不影响突破。",
    };
  const next = !p.prepared
    ? `到${l.site}选「${l.method}」`
    : !p.choice
      ? `到${l.site}选「${l.task}」`
      : !p.processed
        ? `${l.site}已选「${l.task}」，还需处理${l.material}`
        : `${l.material}已炼化`;
  const work = !p.choice ? "，再处理" + l.material : "";
  return { missed: false, text: next + work };
}

export function letterPayoff(s: State, form: LineageForm) {
  const lesson = letterLessons[form];
  if (form === "spring" && s.goldenCore.guard)
    return "凝丹护持已备好，不会叠加";
  return `选「${lesson.late}」，${lesson.benefit}`;
}

export function atLetterStop(s: State) {
  const place = s.foundationJourney.location;
  return place === "home" || place === "ferry";
}

export function lateBladeBase(s: State) {
  return 56 + (s.secretPact.trial === "complete" ? 20 : 0);
}

// Only the space beyond the ordinary reply can benefit from the old promise.
export function replyExtra(s: State, form: LineageForm) {
  const room = foundationCap(s) - s.foundationJourney.cultivation;
  if (form === "spring" || !letterFulfilled(s, form)) return 0;
  return form === "blade"
    ? Math.max(0, Math.min(36, room - lateBladeBase(s)))
    : Math.max(0, Math.min(48, room));
}

export function letterFollowUp(s: State) {
  const form = s.foundationCrossroads?.[200]?.form;
  if (
    !form ||
    s.realm !== 1 ||
    s.status !== "alive" ||
    s.foundationCrossroads?.[400] ||
    !letterLesson(s, form)
  )
    return;
  const errand = fieldErrand(s, form);
  if (errand.missed) return { ...errand, form };
  const l = letterLessons[form];
  const field = s.foundationJourney.growth.routes[l.route];
  const late = "筑基后期" + letterPayoff(s, form);
  const change = s.journey.main !== form;
  const unlock =
    s.foundationJourney.ferry < 4 || s.foundationJourney.cultivation < 200;
  const step = change ? "需换回此主修。" : "";
  if (field.processed && !change && s.foundationJourney.cultivation >= 399) {
    const room = foundationCap(s) - s.foundationJourney.cultivation;
    const where = atLetterStop(s) ? "在此拆信" : "回听松行前居或无名渡，在洞府拆信";
    const extra = replyExtra(s, form);
    const advice = form === "spring" ? letterPayoff(s, form)
      : s.foundationJourney.cultivation === 600 ? "修为已满，仍可回信，修为不再增加"
      : room <= 0 ? "冲破瓶颈再回信，才有余地增进修为"
      : extra ? "趁闭关前选「" + l.late + "」，旧约可多得 " + extra + " 修为"
      : "「" + l.late + "」已可修至瓶颈，旧约不再额外增加修为";
    return { missed: false, form, text: errand.text + "。" + where + "。" + advice + "。" };
  }
  const text =
    (unlock && !field.prepared ? "离渡且修为满 200 后，" : "") +
    errand.text +
    "。" +
    late +
    "。";
  return { missed: false, form, text: step + text };
}

export function letterConsequence(
  s: State,
  route: ResourceRoute,
  choice: "careful" | "swift",
) {
  const form = s.foundationCrossroads?.[200]?.form;
  if (!form || s.foundationCrossroads?.[400]) return "";
  const lesson = letterLesson(s, form);
  if (!lesson || lesson.route !== route) return "";
  return choice === lesson.choice
    ? "契合旧约，记得处理主材"
    : "会错过「" + lesson.late + "」的额外回报";
}
