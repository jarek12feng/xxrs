import type { Intent, State } from "../world";
import { products } from "./catalog";
import { preparationOutcome, type PreparationSelection } from "./preparation";
import type { WorkshopOrder } from "./recipes";
import { tempers } from "./state";

const key = "xxrs-interrupted-workshop-v1";
type WorkshopMemory = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function snapshot(s: State) {
  const command = s.seen.at(-1);
  return command && JSON.stringify([s.name, s.life, s.seed, s.realm, s.month, command, s.pending?.id]);
}

function validOrder(order: unknown): order is WorkshopOrder {
  if (!order || typeof order !== "object" || !("method" in order) ||
      (order.method !== "craft" && order.method !== "commission")) return false;
  if ("relic" in order) return (order.relic === "sword" || order.relic === "vial") &&
    "temper" in order && typeof order.temper === "string" && Object.hasOwn(tempers[order.relic], order.temper);
  return "product" in order && typeof order.product === "string" && Object.hasOwn(products, order.product);
}

export function interruptedPreparation(s: State, order: WorkshopOrder): PreparationSelection {
  return { order, outcome: preparationOutcome(s, order), interrupted: true };
}

/** These are the actions offered by an open preparation plan. */
export function continuesWorkshopPreparation(intent: Intent) {
  return intent.type === "choose" || intent.type === "supplies" || intent.type === "buyMaterials" ||
    (intent.type === "advance" && ["work", "gather", "study"].includes(intent.activity)) ||
    (intent.type === "workshop" && "product" in intent.order && intent.order.product === "iron" && intent.order.method === "buy");
}

/** An interrupted order is a UI preference for an exact saved command, never a queued action. */
export function readInterruptedPreparation(s: State, storage: WorkshopMemory): PreparationSelection | null {
  const saved = snapshot(s);
  if (!saved || s.status !== "alive") return null;
  try {
    const remembered = JSON.parse(storage.getItem(key) ?? "null");
    return remembered?.snapshot === saved && validOrder(remembered.order) ? interruptedPreparation(s, remembered.order) : null;
  } catch { return null; }
}

export function rememberInterruptedPreparation(s: State, order: WorkshopOrder, storage: WorkshopMemory) {
  const saved = snapshot(s);
  if (!saved || s.status !== "alive" || !validOrder(order)) return;
  try { storage.setItem(key, JSON.stringify({ snapshot: saved, order })); } catch { /* Keep the in-memory selection. */ }
}

export function forgetInterruptedPreparation(s: State, storage: WorkshopMemory) {
  if (!readInterruptedPreparation(s, storage)) return;
  try { storage.removeItem(key); } catch { /* Workshop access is still available. */ }
}
