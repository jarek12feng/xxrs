import {
  CONCLAVE_TOURNAMENT_MONTHS,
  conclaveCalendar,
  conclaveEdition,
  type ConclaveEdition,
} from "../conclave/calendar";
import { conclaveTravel } from "../conclave/travel";
import type { State } from "../world";
import type { MessageDraft } from "./sources";
import type { Commitment } from "./view";

export function canReceiveTournamentNotice(s: State) {
  return (
    s.realm === 2 &&
    s.outerSea.notice !== null &&
    s.conclave.tournament.championEdition === null
  );
}

export function tournamentNotice(event: ConclaveEdition): MessageDraft {
  return {
    id: `conclave-tournament:${event.edition}`,
    kind: "notice",
    sender: "诸宗会谷",
    title: `第${event.edition}届正式诸宗大比`,
    body: `第${event.openAt}月开场，第${event.closeAt}月散会。金丹中期、后期或圆满可经古渡赴会谷报名。三轮交锋共需${CONCLAVE_TOURNAMENT_MONTHS}个月，最迟第${event.registerBefore - 1}月报名。`,
    destination: "story",
    reliability: "public",
    expires: event.registerBefore,
  };
}

export function tournamentLetterEdition(
  s: State,
  id: string,
): ConclaveEdition | null {
  const match = /^conclave-tournament:(\d+)$/.exec(id);
  return match ? conclaveEdition(s, Number(match[1])) : null;
}

function tournamentInProgress(s: State, event: ConclaveEdition): boolean {
  const entry = s.conclave.tournament;
  return (
    entry.edition === event.edition &&
    entry.result === "active" &&
    s.month < event.closeAt
  );
}

function canContinueTournament(s: State, event: ConclaveEdition): boolean {
  return (
    tournamentInProgress(s, event) &&
    (s.conclave.duel?.tournament === true || s.month < event.roundBefore)
  );
}

function tournamentEntryBlock(s: State, event: ConclaveEdition): string {
  const entry = s.conclave.tournament;
  if (s.realm !== 2) return "正式诸宗大比仅限金丹修士";
  if (entry.championEdition !== null) return "已获诸宗大比冠军，永久退籍";
  if (entry.edition === event.edition && entry.result === "retired")
    return "已退出本届，可候下届";
  if (entry.edition === event.edition && entry.result === "lost")
    return "本届已败退，可候下届";
  if (tournamentInProgress(s, event))
    return canContinueTournament(s, event)
      ? "已报名，可在会谷继续交锋"
      : "本届余期不足，可候下届";
  if (s.month >= event.registerBefore) return "本届报名已截止，可候下届";
  if (s.conclave.stage < 1) return "须先凝炼丹元至金丹中期";
  return "";
}

export function tournamentLetterStatus(
  s: State,
  event: ConclaveEdition,
): string {
  return (
    tournamentEntryBlock(s, event) ||
    (s.month < event.openAt
      ? "尚未开场，可预留行程"
      : `本届已开场，最迟第${event.registerBefore - 1}月报名`)
  );
}

export function tournamentCommitment(
  s: State,
  event: ConclaveEdition,
): Commitment | null {
  if (tournamentEntryBlock(s, event)) return null;
  const notice = tournamentNotice(event);
  return {
    id: notice.id,
    title: notice.title,
    place: "诸宗会谷",
    deadline: event.registerBefore,
    travelMonths: conclaveTravel(s)?.months ?? null,
    window: { kind: "tournament", months: CONCLAVE_TOURNAMENT_MONTHS },
    preparation: `第${event.openAt}月开场，第${event.closeAt}月散会。三轮交锋共需${CONCLAVE_TOURNAMENT_MONTHS}个月，最迟第${event.registerBefore - 1}月赴会报名。`,
    destination: notice.destination,
  };
}

export function tournamentLetterLead(s: State, event: ConclaveEdition): string {
  if (!canReceiveTournamentNotice(s)) return "";
  const { upcoming, next } = conclaveCalendar(s);
  const entry = s.conclave.tournament;
  if (canContinueTournament(s, event)) return "余下交锋可到会谷擂台继续。";
  if (
    s.month >= event.registerBefore ||
    (entry.edition === event.edition &&
      ["retired", "lost"].includes(entry.result))
  ) {
    const following =
      upcoming &&
      upcoming.edition > event.edition &&
      s.month < upcoming.registerBefore
        ? upcoming
        : next;
    return following
      ? `第${following.edition}届于第${following.openAt}月开场。可等新一届会讯，再决定是否赴会。`
      : "";
  }
  const travel = conclaveTravel(s);
  if (!travel) return "完整航程尚不可确认，请在现场核对去路。";
  if (s.month + travel.months >= event.registerBefore)
    return `现在出发仍需${travel.months}个月，赶不上本届报名。`;
  if (travel.months === 0)
    return "已到会谷。开场后与来客相识，即可到擂台报名。";
  const departure =
    travel.waitUntil === null
      ? ""
      : `古渡的会谷航船第${travel.waitUntil}月起开航。`;
  return `${departure}航程共${travel.months}个月，最迟第${event.registerBefore - travel.months - 1}月启程。`;
}
