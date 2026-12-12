import type { State } from "../world";
import { reunionAvailable } from "../golden-reunion";
import { tideEdition, tideKnown, tideSurveyMonths, type TideSurveyAction } from "../tide-survey";
import { knownWorldMessages } from "../world-dispatch";
import { ceremonyInProgress } from "./presence";
import { suAgendaLastMeet, suAgendaAloneReturns as aloneReturns, suAgendaLeaveShore } from "./agenda-calendar";
export { suAgendaLastMeet } from "./agenda-calendar";

type Answer = "accepted" | "declined";
type SharedResult = "careful" | "deep" | "retreated";
type SurveyResult =
  | { outcome: "alone"; occurredAt: number }
  | { outcome: "together"; occurredAt: number; leftAt: number; survey: SharedResult };

/** One independent decision drawn from the tide notice after the first authored journey. */
export interface SuAgenda {
  edition: number;
  heardAt: number;
  invitedAt: number;
  reply?: { answer: Answer; month: number };
  interruptedAt?: number;
  result?: SurveyResult;
}

export const suAgendaInvitation = (edition: number) => `su-agenda:${edition}:invite`;
export const suAgendaReplyId = (edition: number) => `su-agenda:${edition}:return`;

function sharedResult(outcome: string): outcome is SharedResult {
  return outcome === "careful" || outcome === "deep" || outcome === "retreated";
}

function atFerry(s: State) {
  return s.outerSea.location === "ferry" && s.conclave.location === "away" && s.lizhao.location === "away";
}

export function canJoinSuSurvey(s: State) {
  const a = s.suAgenda;
  return !!a && s.status === "alive" && s.realm === 2 && atFerry(s) && !a.result &&
    a.reply?.answer === "accepted" && s.tideSurvey.edition < a.edition &&
    s.month >= tideEdition(a.edition).opens && s.month <= suAgendaLastMeet(a.edition);
}

function oldJourneyFinished(s: State) {
  const last = s.friendJourney.facts.at(-1);
  return last?.id === "complete" ? last.occurredAt : undefined;
}

export function settleSuAgenda(before: State, after: State): void {
  if (after.life !== before.life || after.status !== "alive" || after.month <= before.month) return;
  if (!after.suAgenda && before.realm === 2 && after.realm === 2 && tideKnown(after) &&
      !ceremonyInProgress(after)) {
    const finishedAt = oldJourneyFinished(after);
    if (finishedAt !== undefined) {
      for (const { fact, knownAt } of knownWorldMessages(after, "su-wanning")) {
        if (fact.kind !== "tide-announced") continue;
        const invitedAt = Math.max(knownAt, finishedAt);
        if (invitedAt <= before.month || invitedAt > fact.opens ||
            !reunionAvailable({ ...after, month: aloneReturns(fact.edition) })) continue;
        after.suAgenda = { edition: fact.edition, heardAt: knownAt, invitedAt };
        break;
      }
    }
  }
  const agenda = after.suAgenda;
  if (!agenda || agenda.result) return;
  const survey = after.tideSurvey;
  if (canJoinSuSurvey(before) && before.suAgenda?.edition === agenda.edition && survey.edition === agenda.edition) {
    if (sharedResult(survey.outcome)) {
      agenda.result = {
        outcome: "together", occurredAt: survey.finished, leftAt: before.month, survey: survey.outcome,
      };
      return;
    }
    if (survey.outcome === "interrupted") agenda.interruptedAt = survey.finished;
  }
  if (after.month >= aloneReturns(agenda.edition)) {
    // Her own work adds a measured page to the public tide record. The player's expedition stays untouched.
    agenda.result = { outcome: "alone", occurredAt: aloneReturns(agenda.edition) };
  }
}

export function finishedSuSurvey(s: State): { edition: number; occurredAt: number; outcome: "together" | "alone" } | undefined {
  const agenda = s.suAgenda;
  if (!agenda?.result) return;
  const { occurredAt, outcome } = agenda.result;
  return { edition: agenda.edition, occurredAt, outcome };
}

export function suAgendaReplyError(s: State, letter: string) {
  const a = s.suAgenda;
  if (!a || letter !== suAgendaInvitation(a.edition) || s.realm !== 2) return "这封旧信留作见闻";
  if (a.reply) return "已经回过这封邀约";
  if (a.result || s.month > suAgendaLastMeet(a.edition)) return "等候期已过，她按自己的计划入廊";
  if (s.tideSurvey.edition >= a.edition) return "你已探过这一期侧廊";
  return "";
}

export function answerSuAgenda(s: State, answer: Answer) {
  s.suAgenda!.reply = { answer, month: s.month };
}

export function suAgendaStatus(s: State): string {
  const a = s.suAgenda;
  if (!a) return "";
  if (a.result?.outcome === "together") return s.month === a.result.occurredAt
    ? "两人已返渡，测页待图台誊抄" : "两人已同探，测记留在古渡";
  if (a.result?.outcome === "alone") {
    if (a.interruptedAt !== undefined) return "同行中途暂止。她后来独自完成近壁补测";
    return a.reply?.answer === "declined"
      ? "你已婉拒。她独自完成近壁勘测，深处留空"
      : a.reply?.answer === "accepted"
        ? "此约未能同行。她独自完成近壁勘测，深处留空"
        : "会合时段已过。她独自完成近壁勘测，深处留空";
  }
  if (s.month > suAgendaLastMeet(a.edition)) return "她已入廊测近壁，返渡后会报平安";
  if (a.interruptedAt !== undefined) return "先前同探中断，她会再去把留白的近壁刻度量清";
  if (a.reply?.answer === "declined") return "你已婉拒，她照原定日子自行勘测";
  if (s.tideSurvey.edition >= a.edition) return "你已独自探过本期侧廊，她仍会完成自己的测记";
  return a.reply?.answer === "accepted"
    ? `已回信。第${tideEdition(a.edition).opens}至${suAgendaLastMeet(a.edition)}月，到古渡潮隙口与她同探`
    : `可接受或婉拒。她等候至第${suAgendaLastMeet(a.edition)}月`;
}

export function suAgendaInvitationText(a: SuAgenda) {
  const { opens } = tideEdition(a.edition);
  return `守潮人把新刻的退潮时刻递给我。我本想沿药路回去，侧廊既要露出来，先去核一遍从哪儿进退。第${opens}至${suAgendaLastMeet(a.edition)}月我在古渡潮隙口。你能来，咱们一起辨一辨深处的潮纹；手头有事，也不必赶路。我会先把近壁量完。`;
}

export function suAgendaReturnText(a: SuAgenda) {
  const result = a.result;
  if (!result) return "";
  if (result.outcome === "alone") {
    const opening = a.interruptedAt !== undefined ? "上回同行没走完。我把留下的测页夹好，又自己去了一趟。"
      : a.reply?.answer === "declined" ? "你的回信我收了，便一个人走。"
      : a.reply?.answer === "accepted" ? "退潮时没碰上你，我照原定的时辰走了。"
        : "会合的日子过了，我就自己进了廊。";
    return opening + "近壁三处刻度已抄给古渡。深槽里有两道回声，辨不准，我把那页空着。";
  }
  if (result.survey === "deep") return "你辨出的两道潮纹，我同潮尺核过了。能公开的进退刻度我抄给古渡，深处落点仍留在各自的图上。";
  if (result.survey === "retreated") return "回水追到石阶时，你收手很快。对过的近壁刻度我抄给古渡；深处那一格先空着。";
  return "你我对过的近壁刻度，我抄了一页留在古渡。再走这段石道的人，按这几处留出的余地退回来就好。";
}

export function suAgendaShoreText(a: SuAgenda) {
  const result = a.result;
  if (!result) return "";
  if (result.outcome === "alone") {
    const greeting = a.interruptedAt !== undefined ? "后来我又下去了一趟。"
      : a.reply?.answer === "declined" ? "你的回信我收了。"
      : a.reply?.answer === "accepted" ? "那天退潮没见着你，我便先下去了。"
      : "退潮只那几日，我先下去了。";
    return `苏婉宁用镇纸压住湿页，袖边还挂着一小截断绳。「${greeting}近壁三笔是准的，深处我听不清，留空吧。」`;
  }
  if (result.survey === "deep") return "苏婉宁将深廊那张折进图夹：「进退水线留给船工。玄铁露头的地方，记在各自的图上就好。」";
  if (result.survey === "retreated") return "苏婉宁拧掉袖上的水，将近壁半页推来：「水都追到台阶了。就圈我们收脚的地方。」";
  return "苏婉宁掰开半枚蚌壳，一片垫在潮尺下，一片推到你手边。「你替我按住纸角。我把咱们退脚的刻度圈出来，给船工留一份。」";
}

export function suAgendaEncounter(s: State): "waiting" | "away" | "returned" | undefined {
  if (s.status !== "alive" || s.realm !== 2 || !s.suAgenda || !reunionAvailable(s) ||
      ceremonyInProgress(s)) return;
  const a = s.suAgenda;
  if (a.result) return s.month <= suAgendaLeaveShore(a.result.occurredAt) ? "returned" : undefined;
  if (s.month > suAgendaLastMeet(a.edition)) return "away";
  if (s.month >= tideEdition(a.edition).opens) return "waiting";
}

export function validSuAgenda(s: State): boolean {
  if (!Object.hasOwn(s, "suAgenda")) return true;
  const a = s.suAgenda;
  if (!a || !Number.isSafeInteger(a.edition) || a.edition <= 0 || !tideKnown(s)) return false;
  const { opens, announces, closes } = tideEdition(a.edition);
  const last = suAgendaLastMeet(a.edition);
  const finishedAt = oldJourneyFinished(s);
  const int = (value: unknown, min: number, max: number) =>
    Number.isSafeInteger(value) && Number(value) >= min && Number(value) <= max;
  if (!Number.isSafeInteger(closes) || finishedAt === undefined || !reunionAvailable({ ...s, month: aloneReturns(a.edition) }) ||
      a.heardAt !== announces + 1 || !int(a.invitedAt, Math.max(a.heardAt, finishedAt), Math.min(opens, s.month)))
    return false;
  if (Object.hasOwn(a, "reply") && (!a.reply || !["accepted", "declined"].includes(a.reply.answer) ||
      !int(a.reply.month, a.invitedAt, Math.min(s.month, last)))) return false;
  if (Object.hasOwn(a, "interruptedAt") && (a.reply?.answer !== "accepted" ||
      !int(a.interruptedAt, Math.max(opens, a.reply.month) + 1, Math.min(s.month, last + tideSurveyMonths.deep)) ||
      s.tideSurvey.edition < a.edition ||
      (s.tideSurvey.edition === a.edition && (s.tideSurvey.finished !== a.interruptedAt || s.tideSurvey.outcome !== "interrupted"))))
    return false;
  if (!Object.hasOwn(a, "result")) return true;
  const r = a.result;
  if (!r || !int(r.occurredAt, opens, Math.min(s.month, closes - 1))) return false;
  if (r.outcome === "alone") return r.occurredAt === aloneReturns(a.edition);
  if (r.outcome !== "together" || a.interruptedAt !== undefined || a.reply?.answer !== "accepted" || !sharedResult(r.survey) ||
      !int(r.leftAt, Math.max(opens, a.reply.month), last)) return false;
  const approach: TideSurveyAction = r.survey === "careful" ? "careful" : "deep";
  return r.occurredAt === r.leftAt + tideSurveyMonths[approach] && s.tideSurvey.edition >= a.edition &&
    (s.tideSurvey.edition > a.edition || (s.tideSurvey.finished === r.occurredAt && s.tideSurvey.outcome === r.survey));
}
