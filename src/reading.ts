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

/** Spoken words take precedence over stage directions in a current actor reply. */
export function dialogueLead(text: string, speaker?: string): string {
  const quote = text.match(/“([^”]+)”/u);
  if (!quote || (speaker && !text.slice(0, quote.index).includes(speaker))) return "";
  return quote[1]!;
}
