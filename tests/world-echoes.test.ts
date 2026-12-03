import { beforeAll, expect, it } from "vitest";
import { validState, type State } from "../src/core";
import { suAgendaEncounter, suAgendaInvitation } from "../src/friend-journey/agenda";
import { tideEdition, tideSchedule } from "../src/tide-survey";
import { knownWorldMessages, publishWorldMessage } from "../src/world-dispatch";
import { ferrySurveyReply, ferrySurveyTrace } from "../src/world-revisits/echoes";
import { revisitView } from "../src/world-revisits/projection";
import { goldenCompletionPlayer } from "../tools/golden-completion-checkpoint";
import { departedSuSurveyFixture } from "./world-echoes-fixture";

let ferry: State;
beforeAll(() => { ferry = departedSuSurveyFixture(); }, 30_000);

it.each(["together", "alone"] as const)(
  "测记 %s 只在转达后进入指定道友的对白与图台物证",
  (outcome) => {
    const s = structuredClone(ferry);
    const cycle = tideSchedule(s.month);
    s.month = cycle.closes;
    const oldView = revisitView(s, "ferry");
    const fact = {
      kind: "su-survey-finished", channel: "personal", id: `su-survey:${cycle.edition}:finished`,
      occurredAt: s.month, edition: cycle.edition, outcome,
    } as const;
    publishWorldMessage(s, fact);
    expect(ferrySurveyReply(s, "gu")).toBeUndefined();
    expect(ferrySurveyReply(s, "ye")).toBeUndefined();
    expect(revisitView(s, "ferry")).toEqual(oldView);

    s.month++;
    expect(ferrySurveyReply(s, "gu")?.[0]).toContain(outcome === "together" ? "你们标的" : "靠壁那段");
    expect(ferrySurveyReply(s, "ye")?.[0]).toContain(outcome === "together" ? "并排抄" : "近壁刻度");
    expect(knownWorldMessages(s, "he-chong").some(item => item.fact.id === fact.id)).toBe(false);
    expect(revisitView(s, "ferry")?.trace?.detail).toContain(outcome === "together" ? "与你校过" : "那一栏还空着");
    expect(revisitView(s, "ferry")?.offers).toEqual(oldView?.offers);
    expect(ferrySurveyTrace(s)).toMatchObject({ occurredAt: cycle.closes, postedAt: cycle.closes + 1 });

    const snapshot = structuredClone(s);
    expect(ferrySurveyTrace(s)).toEqual(revisitView(s, "ferry")?.trace);
    expect(s).toEqual(snapshot);

    s.month = tideEdition(cycle.edition + 1).opens;
    expect(ferrySurveyReply(s, "gu")).toBeUndefined();
    expect(ferrySurveyReply(s, "ye")).toBeUndefined();
    expect(ferrySurveyTrace(s)).toEqual(ferrySurveyTrace(snapshot));
  },
);

it("同一封真实潮讯邀约分出同行与错过，两个结果都经次月转达后留痕", () => {
  const advance = (player: ReturnType<typeof goldenCompletionPlayer>) =>
    player.send({ type: "advance", activity: "work", months: 1 });
  const fromReunion = goldenCompletionPlayer(ferry);
  fromReunion.until(() => !!fromReunion.state.suAgenda, () => advance(fromReunion), "等苏婉宁的主动邀约", 155);
  const fork = fromReunion.state;
  const invitation = suAgendaInvitation(fork.suAgenda!.edition);
  expect(fork.correspondence.letters.some(l => l.id === invitation)).toBe(true);

  const joined = goldenCompletionPlayer(fork);
  joined.send({ type: "correspondence", action: { kind: "read", letter: invitation } });
  joined.send({ type: "correspondence", action: { kind: "accept", letter: invitation } });
  const opens = tideSchedule(joined.state.month).opens;
  joined.until(() => joined.state.month >= opens, () => advance(joined), "候本期退潮", 12);
  joined.work(6);
  joined.herbs(2);
  joined.send({ type: "tideSurvey", action: "careful" });
  expect(joined.state.suAgenda?.result?.outcome).toBe("together");
  expect(ferrySurveyTrace(joined.state)).toBeUndefined();
  advance(joined);
  expect(ferrySurveyTrace(joined.state)?.detail).toContain("与你校过");
  expect(ferrySurveyReply(joined.state, "gu")?.[0]).toContain("你们标的");
  const withoutTrip = structuredClone(joined.state);
  delete withoutTrip.suAgenda;
  expect(validState(withoutTrip)).toBe(false);

  const missed = goldenCompletionPlayer(fork);
  missed.until(() => !!missed.state.suAgenda?.result, () => advance(missed), "错过潮期后等她自行完成", 30);
  const late = missed.state;
  expect(late.suAgenda?.result?.outcome).toBe("alone");
  expect(late.tideSurvey).toEqual(fork.tideSurvey);
  expect(ferrySurveyTrace(late)).toBeUndefined();
  advance(missed);
  expect(ferrySurveyTrace(missed.state)?.detail).toContain("深处那一栏还空着");
  expect(ferrySurveyReply(missed.state, "ye")?.[0]).toContain("近壁刻度");
  expect(
    knownWorldMessages(missed.state, "he-chong").some(item => item.fact.kind === "su-survey-finished"),
  ).toBe(false);
  const record = ferrySurveyTrace(missed.state);
  missed.send({ type: "advance", activity: "work", months: 4 });
  expect(suAgendaEncounter(missed.state)).toBeUndefined();
  expect(ferrySurveyTrace(missed.state)).toEqual(record);
});
