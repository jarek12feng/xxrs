/** Reading helpers shared by scene narration and goal prompts.
 *
 * Chinese scene text arrives as one run-on string. The player should meet the
 * outcome in one line and open the rest on purpose, so the first screen is not
 * a paragraph to scroll through.
 */
export function sentences(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  return (trimmed.match(/[^。！？!?]+[。！？!?]?/gu) ?? [trimmed])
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
  while (count < maxSentences && count < all.length && lead.length < limit) {
    lead += all[count]!;
    count += 1;
  }
  return { lead, rest: all.slice(count).join("") };
}
