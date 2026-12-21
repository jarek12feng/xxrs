import { deliveryScene } from "./expedition/cargo";
import type { ActionReceipt } from "./action-feedback";
import type { battleConclusion } from "./battle-conclusion";
import type { State } from "./world";

/** The collapsed receipt dock is 370px wide; longer headings wrap past two lines. */
const TITLE_MAX = 24;
/** Keep the battle outcome first, and only append a receipt title that says something new. */
function mergeTitle(battle: string, receiptTitle: string) {
  if (!receiptTitle || receiptTitle === "挑战告捷 · 机缘入囊") return battle;
  if (receiptTitle.includes(battle)) return receiptTitle;
  if (battle.includes(receiptTitle)) return battle;
  return `${battle} · ${receiptTitle}`;
}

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
  const receiptTitle =
    receipt?.title && receipt.title !== "行动已完成" ? receipt.title : "";
  const combined = after.status === "dead" ? battle.title : mergeTitle(battle.title, receiptTitle);
  const delivery = before.expedition?.duel && before.expedition.cleared === 0 && after.expedition.cleared === 1
    ? deliveryScene(after.expedition.cargo) : null;
  const title = delivery ? "药车抵达青嶂关" : combined.length <= TITLE_MAX ? combined : battle.title;
  return {
    ...receipt,
    battle: true,
    ...(battle.unlock ? { unlocks: [...new Set([...(receipt?.unlocks ?? []), battle.unlock])] } : {}),
    ...(delivery ? { escortDelivery: delivery } : {}),
    title,
    tone: battle.tone,
    ritual: receipt?.ritual ?? null,
    spotlight: true,
    months: after.month - before.month,
    changes: receipt?.changes.length ? receipt.changes : changes,
    notes: [
      ...new Set(
        [
          title === combined ? "" : receiptTitle,
          battle.body,
          ...(receipt?.notes ?? []),
        ]
          .map((line) => (delivery && line.startsWith(delivery.text) ? line.slice(delivery.text.length) : line).trim())
          .filter(Boolean),
      ),
    ],
    cost: receipt?.cost || "本场实际得失",
    next:
      after.status === "dead" ||
      before.foundationJourney?.duel?.id === "pactRival" ||
      !receipt?.next ||
      receipt.next === battle.next ||
      receipt.next === "成果已稳妥记下，可以继续行事。" ||
      receipt.next === "此事已了，可以继续上路或修行。" ||
      receipt.next === "线索仍在。查看当前挑战提示，提升实力或寻求帮助后再来。"
        ? battle.next
        : `${battle.next} ${receipt.next}`,
  };
}
