/** Reading helpers shared by scene narration and goal prompts.
 *
 * Chinese scene text arrives as one run-on string. The player should meet the
 * outcome in one line and open the rest on purpose, so the first screen is not
 * a paragraph to scroll through.
 */
export function sentences(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  return (trimmed.match(/[^。！？!?]+[。！？!?]?[”」』’]*/gu) ?? [trimmed])
    .map((line) => line.trim())
    .filter(Boolean);
}

/** First screen of a result: at most `maxSentences` and roughly `limit` characters. */
export function readingLead(
  text: string,
  limit = 48,
  maxSentences = 2,
): { lead: string; rest: string } {
  const all = sentences(text);
  if (!all.length) return { lead: "", rest: "" };
  let count = 1;
  let lead = all[0]!;
  const unclosed = () => [["“", "”"], ["「", "」"], ["『", "』"]].some(
    ([open, close]) => lead.split(open!).length > lead.split(close!).length,
  );
  while (count < all.length && (unclosed() || (count < maxSentences && lead.length < limit))) {
    lead += all[count]!;
    count += 1;
  }
  return { lead, rest: all.slice(count).join("") };
}

/** Spoken words take precedence over stage directions in a current actor reply.
 *
 * A quote belongs to `speaker` only when their name introduces it in the same
 * clause. A name mentioned in an earlier sentence (someone else acting) must
 * not claim a later quote. Keep every explicitly attributed quote from that
 * speaker, in order. Without a speaker, the first quote is used.
 */
export function dialogueLead(text: string, speaker?: string): string {
  const quotes = [...text.matchAll(/“([^”]+)”/gu)];
  if (!quotes.length) return "";
  if (!speaker) return quotes[0]![1]!;
  const spoken: string[] = [];
  let previousEnd = 0;
  for (const quote of quotes) {
    const start = quote.index ?? previousEnd;
    const clause = text
      .slice(previousEnd, start)
      .split(/[。！？!?；;]/u)
      .pop()!;
    previousEnd = start + quote[0].length;
    if (clause.includes(speaker)) spoken.push(quote[1]!);
  }
  return spoken.join("\n");
}
