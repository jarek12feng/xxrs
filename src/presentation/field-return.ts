import type { State } from "../world";
import {
  currentPractice,
  practiceSafeUntil,
} from "../progression/field-practice";
import { formatLifeMonths } from "../progression/cultivation";
import type { PracticeOutcome } from "./practice-outcome";

// Show when a clue has actually advanced or ripened. Do not infer progress
// from an animation or re-offer a payment after the opportunity has closed.
export function fieldReturn(
  s: State,
  result: Pick<PracticeOutcome, "activity" | "months" | "changes">,
) {
  const q = currentPractice(s);
  if (
    !q ||
    q.blocked ||
    !result.months ||
    practiceSafeUntil(q, s.month) === undefined
  )
    return;
  const { p, ready } = q;
  if (!p.progress || p.elapsed) return;
  const name = q.path.name;
  if (ready === undefined) {
    const worked =
      result.activity === q.activity ||
      (p.form === "breath" &&
        result.activity === "cultivate" &&
        result.changes.some((c) => c.label === "灵石" && c.before > c.after));
    if (!worked) return;
    return (
      name +
      " · " +
      (p.form === "spring" ? "培根" : "调息") +
      "已有 " +
      p.progress +
      " 月，还差 " +
      q.months +
      " 月"
    );
  }
  const start = s.month - result.months;
  if (s.month < ready)
    return p.prepared! > start
      ? name + " · 药根已种下，再候 " + formatLifeMonths(ready - s.month)
      : undefined;
  if (ready <= start && q.deadline - s.month > 3) return;
  const sign = { blade: "剑鸣未歇", spring: "药根已熟", breath: "六息相合" }[
    p.form
  ];
  const left = q.deadline - s.month;
  return (
    name +
    " · " +
    sign +
    "，" +
    (left ? "尚余 " + formatLifeMonths(left) : "仅此月") +
    " · 查看取舍"
  );
}
