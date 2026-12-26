import type { State } from "../world";
import { CONCLAVE_PERIOD, tournamentOpening, tournamentRoster, tournamentReward } from "./tournament";
export { CONCLAVE_PERIOD };
export const CONCLAVE_DURATION = 24;
const noticeMonths = 24;
export const CONCLAVE_ROUND_MONTHS = 1;
export const CONCLAVE_TOURNAMENT_MONTHS = 3 * CONCLAVE_ROUND_MONTHS;
export function conclaveEdition(s: Pick<State, "outerSea">, edition: number) {
  if (
    s.outerSea.notice === null ||
    !Number.isSafeInteger(edition) ||
    edition < 1
  )
    return null;
  const openAt = tournamentOpening(s.outerSea.notice, edition);
  const closeAt = openAt + CONCLAVE_DURATION;
  return {
    edition,
    announceAt: openAt - noticeMonths,
    openAt,
    closeAt,
    registerBefore: closeAt - CONCLAVE_TOURNAMENT_MONTHS,
    roundBefore: closeAt - CONCLAVE_ROUND_MONTHS,
    roster: tournamentRoster(edition),
    reward: tournamentReward(edition),
  };
}
export type ConclaveEdition = NonNullable<ReturnType<typeof conclaveEdition>>;

export function conclaveAnnouncements(s: State, until: number): ConclaveEdition[] {
  if (s.outerSea.notice === null) return [];
  const firstAnnouncement = tournamentOpening(s.outerSea.notice, 1) - noticeMonths;
  const first = Math.max(1, 2 + Math.floor((s.month - firstAnnouncement) / CONCLAVE_PERIOD));
  const last = 1 + Math.floor((until - firstAnnouncement) / CONCLAVE_PERIOD);
  const editions: ConclaveEdition[] = [];
  for (let edition = first; edition <= last; edition++) editions.push(conclaveEdition(s, edition)!);
  return editions;
}

export function conclaveCalendar(s: State) {
  const first = conclaveEdition(s, 1);
  const current =
    first && s.month >= first.openAt
      ? conclaveEdition(
          s,
          Math.floor((s.month - first.openAt) / CONCLAVE_PERIOD) + 1,
        )
      : null;
  const next = conclaveEdition(s, current ? current.edition + 1 : 1);
  const upcoming = current && s.month < current.closeAt ? current : next;
  const t = s.conclave.tournament;
  const active =
    !!current &&
    t.result === "active" &&
    t.edition === current.edition &&
    s.month < current.closeAt;
  let registrationError = "";
  if (s.realm !== 2) registrationError = "仅金丹修士可参加，元婴不得入场";
  else if (t.championEdition !== null)
    registrationError = "曾获诸宗大比第一名，永久退籍，不再参赛";
  else if (s.conclave.stage < 1) registrationError = "须先凝炼丹元至金丹中期";
  else if (!current || s.month >= current.closeAt)
    registrationError = "本届尚未开场或已经散会，请等下届";
  else if (t.edition === current.edition && !active)
    registrationError = "本届已败退或退赛，请等下届";
  else if (s.month >= (active ? current.roundBefore : current.registerBefore))
    registrationError = "本届余期不足，请等下届";
  return {
    current,
    next,
    upcoming,
    waitMeeting: t.championEdition === null && !active
      ? (upcoming && upcoming.openAt > s.month ? upcoming : registrationError ? next : null)
      : null,
    active,
    registrationError,
    travelAt: upcoming ? upcoming.openAt - 2 : null,
    supplement: {
      available: !!first && s.month >= first.openAt,
      qualified: s.conclave.wins >= 2,
      remaining: Math.max(0, 2 - s.conclave.wins),
    },
  };
}
