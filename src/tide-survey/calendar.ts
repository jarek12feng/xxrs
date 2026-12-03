export const tidePeriod = 120, tideWindow = 12, tideNotice = 12;
export const tideSurveyMonths = { careful: 3, deep: 4 } as const;

export function tideEdition(edition: number) {
  const opens = edition * tidePeriod;
  return { edition, opens, closes: opens + tideWindow, announces: opens - tideNotice };
}

export function tideSchedule(month: number) {
  let edition = Math.max(1, Math.floor(month / tidePeriod));
  if (month >= edition * tidePeriod + tideWindow) edition++;
  return tideEdition(edition);
}
