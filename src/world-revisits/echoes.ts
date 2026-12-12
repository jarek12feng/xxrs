import { finishedSuSurvey } from "../friend-journey/agenda";
import { tideEdition } from "../tide-survey";
import { knownWorldMessages, publishWorldMessage } from "../world-dispatch";
import type { State } from "../world";

/** Only a new trip outcome can start the passage of this record to the ferry. */
export function settleWorldEchoes(before: State, after: State): void {
  if (before.life !== after.life || after.status !== "alive") return;
  const survey = finishedSuSurvey(after);
  if (!survey || survey.edition === finishedSuSurvey(before)?.edition ||
      survey.occurredAt < before.month || survey.occurredAt > after.month) return;
  publishWorldMessage(after, {
    kind: "su-survey-finished",
    channel: "personal",
    id: `su-survey:${survey.edition}:finished`,
    ...survey,
  });
}

/** A routed survey record must agree with the saved trip that produced it. */
export function validWorldEchoes(s: State): boolean {
  const survey = finishedSuSurvey(s);
  return (s.worldDispatch?.messages ?? []).every(({ fact }) =>
    fact.kind !== "su-survey-finished" || (
      survey?.edition === fact.edition &&
      survey.occurredAt === fact.occurredAt &&
      survey.outcome === fact.outcome
    ));
}

const ferryReaders = { gu: "gu-cangyao", ye: "ye-wenling" } as const;
type FerryReader = keyof typeof ferryReaders;

function knownSurvey(s: State, reader: FerryReader) {
  const messages = knownWorldMessages(s, ferryReaders[reader]);
  for (let index = messages.length - 1; index >= 0; index--) {
    const { fact, knownAt } = messages[index]!;
    if (fact.kind === "su-survey-finished") return { fact, knownAt };
  }
}

/** At the chart table, the copied soundings can be read even after their authors leave. */
export function ferrySurveyTrace(s: State) {
  const note = knownSurvey(s, "ye");
  if (!note) return;
  const result = s.suAgenda?.result;
  const shell = note.fact.outcome === "together" && result?.outcome === "together" && result.occurredAt === note.fact.occurredAt &&
    result.survey === "careful" ? "图角压着苏婉宁那片蚌壳，断口朝外。" : "";
  return {
    name: "侧廊进退测记",
    image: "/art/items/route-map.webp",
    occurredAt: note.fact.occurredAt,
    postedAt: note.knownAt,
    detail: note.fact.outcome === "together"
      ? "图台上压着一页抄图。苏婉宁的尺数与你校过的刻度并排，进水、退水各记了一栏。" + shell
      : "图台上压着一页抄图。苏婉宁把近壁折回处画得很细，深处那一栏还空着。",
  };
}

/** Each witness speaks only after receiving the route record on their own line. */
export function ferrySurveyReply(s: State, reader: FerryReader): readonly string[] | undefined {
  const note = knownSurvey(s, reader);
  if (!note || s.month >= tideEdition(note.fact.edition + 1).opens) return;
  const together = note.fact.outcome === "together";
  if (reader === "gu")
    return together
      ? ["苏道友送来的那一页，我按你们标的退潮时辰抄到旧图上了。", "若再下侧廊，先到图台对一对这次的水位。"]
      : ["苏道友量过靠壁那段。我在渡图上补了她折回的地方。", "里头没量过。要再进去，先看眼下的水位。"];
  return together
    ? ["你和苏道友对过的两笔水尺，我并排抄在案上。", "入水与退水分开记，下次便查得到你们在哪一段收了手。"]
    : ["苏道友送来的近壁刻度，我誊到案上了。", "深处那栏还是空的。她既没画，我也不替她落笔。"];
}
