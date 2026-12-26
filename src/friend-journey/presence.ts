import { companionYears } from "./years";
import { bereaved } from "../ties/record";
import type { State } from '../world';
import { suAgendaFirstMeet, suAgendaAloneReturns, suAgendaLeaveShore } from './agenda-calendar';
/** Saved facts decide physical presence; old invitations never override an active trip. */
export function friendPresence(s: State): 'none'|'preparing'|'away'|'resting'|'departed'|'unknown' {
  const j=s.friendJourney;
  if(!j || j.startedAt===null)return 'none';
  if(s.social.metMonth===null || 288+s.month-s.social.metMonth>=6000)return 'unknown';
  const phase=j.facts.at(-1)?.id;
  return phase==='preparing'?'preparing':phase==='traveling'?'away':phase==='returned'||phase==='resting'?'resting':phase==='complete'?'departed':'unknown';
}
export function friendOnJourney(s: State): boolean {
  if (s.ties?.voyage && !s.ties.voyage.route) return true;
  if (s.social.gender === "male" && s.nascentJourney?.ending.legacy.pilot === "sailed") return true;
  const agenda = s.suAgenda;
  const outSurveying = agenda && s.month >= suAgendaFirstMeet(agenda.edition) &&
    (agenda.result ? s.month <= suAgendaLeaveShore(agenda.result.occurredAt) : s.month < suAgendaAloneReturns(agenda.edition));
  return !!outSurveying || ['preparing','away','resting'].includes(friendPresence(s));
}
export function ceremonyInProgress(s:State):boolean {
  return ['discussed','witnessed'].includes(s.nascentSoul.ceremony) ||
    (s.nascentSoul.covenant.meeting!=='none'&&s.nascentSoul.ceremony==='none');
}

// An absent report is not a death. A confirmed letter can reopen contact.
// Check the record itself, never a projected breakthrough the player hasn't heard about.
export function suNewsPastLimit(s: State) {
  if (s.social.gender !== "male" || !s.social.met) return false;
  const { known, age, lifespan } = companionYears(s);
  return known && age >= lifespan;
}

export const companionPresent = (s: State) =>
  !bereaved(s) && !suNewsPastLimit(s) &&
  !["away", "missing", "shelter"].includes(s.foundationJourney.whereabouts) &&
  !(s.social.gender === "male" && s.realm >= 2 && friendOnJourney(s));
