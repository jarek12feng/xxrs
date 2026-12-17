import { withoutShadows } from "./legacy-world";
import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type Intent, type State } from "../src/core";
import {
  canJoinSuSurvey, finishedSuSurvey, suAgendaEncounter, suAgendaInvitation,
  suAgendaLastMeet, suAgendaReplyId, suAgendaShoreText, suAgendaStatus,
} from "../src/friend-journey/agenda";
import { friendOnJourney } from "../src/friend-journey/presence";
import { shoreChart } from "../src/friend-journey/shore-chart";
import { socialConversation } from "../src/social-conversation";
import { knownWorldMessages } from "../src/world-dispatch";
import { tideEdition, tideQuote } from "../src/tide-survey";
import { goldenLateCheckpoint } from "../tools/golden-completion-checkpoint";
import { messageLead } from "../src/correspondence/leads";
import { commitmentTiming } from "../src/correspondence/digest";
import { commitmentRetreatLimit } from "../src/correspondence/retreat-planning";
import { commitments, commitmentWarnings } from "../src/correspondence/view";

let quiet: State, invited: State;
let serial = 0;
const run = (s: State, intent: Intent) => dispatch(s, { ...intent, id: `su-agenda-check-${++serial}` });
const work = (s: State, months: number) => run(s, { type: "advance", activity: "work", months });
const retreat = (s: State, months: number) => run(s, { type: "advance", activity: "cultivate", months });
function reply(s: State, kind: "accept" | "decline") {
  const letter = suAgendaInvitation(s.suAgenda!.edition);
  const read = run(s, { type: "correspondence", action: { kind: "read", letter } });
  const next = run(read, { type: "correspondence", action: { kind, letter } });
  expect(read.suAgenda?.reply).toBeUndefined();
  expect(next.month).toBe(s.month);
  return next;
}

beforeAll(() => {
  quiet = goldenLateCheckpoint();
  for (const action of [
    { kind: "invite" }, { kind: "meet" }, { kind: "plan", approach: "ward" },
    { kind: "anchor" }, { kind: "cross" }, { kind: "share", sharing: "public" }, { kind: "depart" },
  ] as const) {
    const next = run(quiet, { type: "goldenStory", action: { kind: "reunion", action } });
    expect(next).not.toBe(quiet);
    quiet = next;
  }
  invited = quiet;
  for (let i = 0; !invited.suAgenda && i < 140; i++) invited = work(invited, 1);
  expect(invited.suAgenda).toBeTruthy();
  expect(validState(invited)).toBe(true);
}, 30_000);

it("苏婉宁晚于守潮人的公告得知并来信，回信前不影响本人的行程", () => {
  const a = invited.suAgenda!;
  const fact = knownWorldMessages(invited, "su-wanning").find(
    e => e.fact.kind === "tide-announced" && e.fact.edition === a.edition,
  )!;
  const letter = invited.correspondence.letters.find(l => l.id === suAgendaInvitation(a.edition))!;
  expect(fact.knownAt).toBe(fact.fact.occurredAt + 1);
  expect(a.heardAt).toBe(fact.knownAt);
  expect(letter.received).toBe(a.invitedAt);
  expect(letter.read).toBe(false);
  expect(letter.body).toContain(`第${tideEdition(a.edition).opens}至${suAgendaLastMeet(a.edition)}月`);
  expect(invited.tideSurvey.edition).toBeLessThan(a.edition);
});

it("测页回应只提确有的探望与寄药，折返和深处落点分开记录", () => {
  const a = invited.suAgenda!;
  const leftAt = tideEdition(a.edition).opens;
  const occurredAt = leftAt + 4;
  const result = { outcome: "together", survey:"deep", leftAt, occurredAt } as const;
  const survey = {...a, result};
  const j = invited.friendJourney;
  expect(shoreChart(survey, j, occurredAt - 1)).toBeUndefined();
  expect(shoreChart(survey, j, occurredAt + 4)).toBeUndefined();
  const supplied = {...j, suppliedAt: j.startedAt! + 2};
  const visited = {...j, visitedAt: j.startedAt! + 10};
  expect(shoreChart(survey, supplied, occurredAt)?.reply).toContain("你捎来的两株");
  expect(shoreChart(survey, visited, occurredAt)?.reply).toContain("两页湿纸");
  const chart = shoreChart(survey, {...supplied, visitedAt:visited.visitedAt}, occurredAt)!;
  expect(chart.reply).toContain("我指给你看的窄口");
  expect(chart.mark).toContain("深图另收");
  const retreat = shoreChart({...a, result:{...result, survey:"retreated"}}, j, occurredAt)!;
  expect(retreat.mark).toContain("止步处");
  expect(retreat.caption).not.toContain("玄铁");
});

it("回信前说明行装和深探风险，答应后提前出关须在最后会合月前留足整备时间", () => {
  const edition = invited.suAgenda!.edition;
  const last = suAgendaLastMeet(edition);
  const id = suAgendaInvitation(edition);
  const letter = invited.correspondence.letters.find(l => l.id === id)!;
  const lead = messageLead(invited, letter);
  expect(lead).toContain("灵石6、灵草2");
  expect(lead).toContain("浅探3个月");
  expect(lead).toContain("深探4个月");
  expect(lead).toContain("伤势");
  const accepted = reply(invited, "accept");
  const c = commitments(accepted).find(c => c.id === id)!;
  expect(commitmentTiming(accepted, c)).toContain(`第${last}月`);
  expect(commitmentRetreatLimit(accepted, 1).next?.month).toBe(last - 1);
  expect(commitmentWarnings(accepted, last - accepted.month).join()).not.toContain("苏婉宁");
  expect(commitmentWarnings(accepted, last + 1 - accepted.month).join()).toContain("独自");
  const harbor = structuredClone(accepted);
  harbor.lizhao.location = "harbor";
  expect(commitmentRetreatLimit(harbor, 3).next?.month).toBe(last - 6 - 3);
  expect(commitmentTiming(harbor, commitments(harbor).find(c => c.id === id)!)).toContain(`第${last - 6}月`);
  expect(messageLead(reply(invited, "decline"), letter)).toBe("");
});

it("答应后到潮隙口同探，复用浅廊真实耗时和结算，读档不补发奖励", () => {
  const accepted = reply(invited, "accept");
  expect(accepted.suAgenda?.reply?.answer).toBe("accepted");
  const startsAt = tideEdition(accepted.suAgenda!.edition).opens;
  const ready = startsAt > accepted.month ? work(accepted, startsAt - accepted.month) : accepted;
  const restored = migrateSave(JSON.parse(JSON.stringify(ready)));
  expect(suAgendaEncounter(restored)).toBe("waiting");
  expect(friendOnJourney(restored)).toBe(true);
  expect(socialConversation(restored)).toEqual([]);
  expect(run(restored, { type: "background" })).toBe(restored);
  expect(canJoinSuSurvey(restored)).toBe(true);
  const q = tideQuote(restored, "careful");
  expect(q.error).toBe("");
  const after = run(restored, { type: "tideSurvey", action: "careful" });
  expect(after.month - restored.month).toBe(q.months);
  expect(restored.stones - after.stones).toBe(q.cost.stones);
  expect(after.herbs - restored.herbs).toBe(q.reward.herbs - q.cost.herbs);
  expect(finishedSuSurvey(after)).toEqual({ edition: q.edition, occurredAt: after.month, outcome: "together" });
  expect(after.correspondence.letters.some(l => l.id === suAgendaReplyId(q.edition))).toBe(false);
  expect(suAgendaEncounter(after)).toBe("returned");
  expect(suAgendaShoreText(after.suAgenda!)).toContain("你替我按住纸角");
  expect(suAgendaShoreText(after.suAgenda!)).toContain("半枚蚌壳");
  expect(suAgendaStatus(after)).toContain("待图台誊抄");
  expect(validState(after)).toBe(true);
  expect(run(after, { type: "tideSurvey", action: "careful" })).toBe(after);
  expect(migrateSave(JSON.parse(JSON.stringify(after)))).toEqual(after);
  const delivered = work(after, 1).correspondence.letters.find(l => l.id === suAgendaReplyId(q.edition));
  expect(delivered?.received).toBe(after.month + 1);
  expect(delivered?.body).toContain("我抄了一页留在古渡");
});

it("婉拒后她自行进廊和返回，保留未核清的深处及玩家自己的探索机会", () => {
  const refused = reply(invited, "decline");
  const a = refused.suAgenda!;
  const awayAt = suAgendaLastMeet(a.edition) + 1;
  let away = refused;
  while (away.month < awayAt) {
    const next = work(away, Math.min(12, awayAt - away.month));
    expect(next.month).toBeGreaterThan(away.month);
    away = next;
  }
  expect(suAgendaEncounter(away)).toBe("away");
  expect(canJoinSuSurvey(away)).toBe(false);
  expect(friendOnJourney(away)).toBe(true);
  const end = work(away, 5);
  const done = finishedSuSurvey(end);
  expect(done?.outcome).toBe("alone");
  expect(end.tideSurvey).toEqual(invited.tideSurvey);
  expect(end.herbs).toBe(invited.herbs);
  expect(end.correspondence.letters.find(l => l.id === suAgendaReplyId(a.edition))?.body).toContain("我把那页空着");
  expect(friendOnJourney(end)).toBe(true);
  expect(friendOnJourney(work(end, 3))).toBe(false);
  expect(validState(end)).toBe(true);
});

it("同探途中被旧约打断，后续独行回信保留先前同行这件事", () => {
  const accepted = reply(invited, "accept");
  const opens = tideEdition(accepted.suAgenda!.edition).opens;
  const ready = structuredClone(opens > accepted.month ? work(accepted, opens - accepted.month) : accepted);
  ready.story.stage = "waiting";
  ready.journey.settled = false;
  expect(validState(ready)).toBe(true);
  const stopped = run(ready, { type: "tideSurvey", action: "careful" });
  expect(stopped.pending?.kind).toBe("departure");
  expect(stopped.suAgenda?.interruptedAt).toBe(stopped.month);
  expect(finishedSuSurvey(stopped)).toBeUndefined();
  expect(validState(stopped)).toBe(true);
  const answered = run(migrateSave(stopped), { type: "choose", instanceId: stopped.pending!.id, option: "stay" });
  const end = work(answered, 8);
  expect(finishedSuSurvey(end)?.outcome).toBe("alone");
  expect(end.correspondence.letters.find(l => l.id === suAgendaReplyId(ready.suAgenda!.edition))?.body).toContain("上回同行没走完");
  expect(validState(end)).toBe(true);
});

it("答应后长关错过，普通闭关跨过会期，实际日期与逐月重放一致", () => {
  const accepted = reply(invited, "accept");
  const a = accepted.suAgenda!;
  const endAt = suAgendaLastMeet(a.edition) + 6;
  const months = endAt - accepted.month;
  const long = retreat(accepted, months);
  expect(long.month).toBe(endAt);
  expect(long.pending).toBeNull();
  let short = accepted;
  for (let i = 0; i < months; i++) short = retreat(short, 1);
  expect(short.suAgenda).toEqual(long.suAgenda);
  expect(finishedSuSurvey(long)?.outcome).toBe("alone");
  expect(long.correspondence.letters.find(l => l.id === suAgendaReplyId(a.edition))?.body).toContain("没碰上你");
  expect(short.correspondence.letters.find(l => l.id === suAgendaReplyId(a.edition))).toEqual(
    long.correspondence.letters.find(l => l.id === suAgendaReplyId(a.edition)),
  );
});

it("一次长关可越过知晓、邀约、独行和回信，两个投递日均来自实际发生月", () => {
  let start = quiet;
  while (start.month < invited.month - 1) start = work(start, 1);
  expect(start.suAgenda).toBeUndefined();
  const a = invited.suAgenda!;
  const endAt = suAgendaLastMeet(a.edition) + 8;
  const advanced = retreat(start, endAt - start.month);
  expect(advanced.month).toBe(endAt);
  expect(finishedSuSurvey(advanced)?.outcome).toBe("alone");
  expect(advanced.correspondence.letters.find(l => l.id === suAgendaInvitation(a.edition))?.received).toBe(a.invitedAt);
  expect(advanced.correspondence.letters.find(l => l.id === suAgendaReplyId(a.edition))?.received)
    .toBe(finishedSuSurvey(advanced)!.occurredAt + 1);
  expect(validState(advanced)).toBe(true);
});

it("旧档没有新议程，未核验的联系人也不会被直接补发邀约", () => {
  const old = structuredClone(quiet);
  delete old.worldDispatch;
  expect(migrateSave({ ...withoutShadows(old), version: 92 }).suAgenda).toBeUndefined();
  const unlinked = goldenLateCheckpoint();
  unlinked.goldenStory.companionConfirmedAt = null;
  unlinked.goldenStory.companionLetters = unlinked.goldenStory.companionLetters.filter(id => id !== 4);
  expect(work(unlinked, 1).suAgenda).toBeUndefined();
  expect(validState({ ...invited, suAgenda: { ...invited.suAgenda!, heardAt: invited.month + 1 } })).toBe(false);
});
