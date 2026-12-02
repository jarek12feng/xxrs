import type { State } from "../world";
import { foundationRetreatQuote } from "../foundation";
import { breakthroughDetails } from "./breakthrough";

export type FoundationSetback = { streak: 1 } | { streak: 2 | 3; note: string };

const openings = [
  "炉边压着一页药庐旧抄。",
  "翻开丹方，夹页上留着前人的一行小字。",
  "整理炉边的丹方时，你看见页角另有一处批注。",
] as const;
const rereadings = [
  "你把这次的行功逐段记在炉边，与旧抄对照。",
  "你翻回丹方夹页，循着批注重想刚才的行功。",
  "你守着将熄的炉火，把旧抄和这次的行功对了一遍。",
] as const;

export function validFoundationSetback(value: unknown): value is FoundationSetback {
  if (!value || typeof value !== "object" || !("streak" in value)) return false;
  if (value.streak === 1) return !("note" in value);
  return (value.streak === 2 || value.streak === 3) && "note" in value &&
    typeof value.note === "string" && value.note.trim() === value.note &&
    value.note.length > 0 && value.note.length <= 240 && !/[\r\n]/u.test(value.note);
}

/** Record an actual, survived pill attempt after its normal settlement. */
export function recordFoundationSetback(before: State, after: State) {
  if (before.realm !== 0 || after.realm !== 0 || after.pills !== before.pills - 1) return;
  const previous = before.foundationSetback?.streak ?? 0;
  if (previous === 3) return;
  if (previous === 0) {
    after.foundationSetback = { streak: 1 };
    return;
  }

  const odds = breakthroughDetails(before, true);
  if (previous === 1) {
    const opening = openings[after.seed % openings.length];
    const advice = odds.strainLoss
      ? "灵流越急，越该收一息。若还有紊乱，行功时可用两株灵草调和一层。"
      : "先养好伤。脉息一浪一浪都接稳了，也会有叩不开的关。";
    after.foundationSetback = { streak: 2, note: `${opening}“${advice}”` };
    return;
  }

  const opening = rereadings[after.seed % rereadings.length];
  const advice = odds.strainLoss
    ? `同样的整备，若能把紊乱收住，成关线可到 ${odds.chance + odds.strainLoss}。下回可在稳脉时先看腕间脉光，若仍有紊乱，就用灵草调和。`
    : odds.chance === odds.maximum
      ? `这次的把握已到 ${odds.maximum}%，判定仍落在成关线外。养好伤、备齐丹药，便可照原来的法子再试。`
      : foundationRetreatQuote(before).foundationGain > 0
        ? "这次的成关线还有余地。伤好后可在丹炉查看固本报价，每添一点根基，基础把握多一点，直到上限。"
        : "先在丹炉核对把握来源。剑意每两重可添一点基础把握，成关仍要看当次判定。";
  after.foundationSetback = { streak: 3, note: `${opening}${advice}` };
}
