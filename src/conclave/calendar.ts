import type { State } from "../world";
import { tournamentRoster, tournamentReward } from "./tournament";
export const CONCLAVE_PERIOD = 600;
export const CONCLAVE_DURATION = 24;
export function conclaveEdition(s: Pick<State, "outerSea">, edition: number) {
  if (
    s.outerSea.notice === null ||
    !Number.isSafeInteger(edition) ||
    edition < 1
  )
    return null;
  const openAt = s.outerSea.notice + 600 + (edition - 1) * CONCLAVE_PERIOD;
  return {
    edition,
    announceAt: openAt - 24,
    openAt,
    closeAt: openAt + CONCLAVE_DURATION,
    roster: tournamentRoster(edition),
    reward: tournamentReward(edition),
  };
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
  else if (s.month + (active ? 1 : 3) >= current.closeAt)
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
