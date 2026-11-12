import type { ActionReceipt } from "./action-feedback";
import type { battleConclusion } from "./battle-conclusion";
import type { State } from "./world";

/** The battle and normal action projections often share the same saved log entry. */
export function mergeBattleReceipt(
  before: State,
  after: State,
  battle: NonNullable<ReturnType<typeof battleConclusion>>,
  receipt: ActionReceipt | null,
): ActionReceipt {
  const changes: ActionReceipt["changes"] = [];
  for (const [key, label] of [
    ["stones", "灵石"],
    ["herbs", "灵草"],
    ["injury", "伤势"],
    ["qi", "修为"],
  ] as const) {
    if (before[key] !== after[key])
      changes.push({
        label,
        before: before[key],
        after: after[key],
        good:
          key === "injury"
            ? after[key] < before[key]
            : after[key] > before[key],
      });
  }
  return {
    ...receipt,
    title:
      receipt?.title && receipt.title !== "行动已完成"
        ? `${battle.title} · ${receipt.title}`
        : battle.title,
    tone: battle.tone,
    ritual: receipt?.ritual ?? null,
    spotlight: true,
    months: after.month - before.month,
    changes: receipt?.changes.length ? receipt.changes : changes,
    notes: [
      ...new Set(
        [battle.body, ...(receipt?.notes ?? [])]
          .map((line) => line.trim())
          .filter(Boolean),
      ),
    ],
    cost: receipt?.cost || "本场实际得失",
    next:
      after.status === "dead" ||
      !receipt?.next ||
      receipt.next === "成果已稳妥记下，可以继续行事。"
        ? battle.next
        : `${battle.next} ${receipt.next}`,
  };
}
