import type { State } from "./world";
import type { Deadline } from "./timeline";

export type EarlyRetreatState = Partial<Pick<State, "story" | "memories" | "month">>;
/** Mirrors the fixed early-story interruption dates; the preview reveals no event contents. */
export function earlyRetreatSchedule(s: EarlyRetreatState): Deadline[] {
  if (!s.story) return [];
  // A saved but overdue event is processed by the next monthly hook.
  const next = (month: number) => Math.max(month, (s.month ?? 0) + 1);
  if (s.story.stage === "unmet")
    return [{ id: "early-visit", month: next(3), handled: false }];
  if (s.story.stage !== "waiting") return [];
  return [
    { id: "early-letter", month: next(12), handled: !!s.memories?.letter },
    { id: "early-return", month: next(24), handled: !!s.memories?.visit },
    { id: "early-appointment", month: next(s.story.deadline), handled: false },
  ];
}
