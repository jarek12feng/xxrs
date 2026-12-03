import { tideEdition, tideSurveyMonths } from "../tide-survey/calendar";

export const suAgendaFirstMeet = (edition: number) => tideEdition(edition).opens;
export const suAgendaLastMeet = (edition: number) => suAgendaFirstMeet(edition) + 2;
export const suAgendaAloneReturns = (edition: number) =>
  suAgendaLastMeet(edition) + 1 + tideSurveyMonths.deep;
export const suAgendaLeaveShore = (returnedAt: number) => returnedAt + 3;
