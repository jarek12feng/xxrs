/** Separate a scene response from the numeric record that follows it in a saved exchange. */
export function splitExchangeReport(text: string, reportStart: string) {
  const start = text.indexOf(reportStart);
  return start > 0
    ? { lead: text.slice(0, start), rest: text.slice(start) }
    : { lead: "", rest: text };
}
