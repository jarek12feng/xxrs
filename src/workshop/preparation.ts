import { workName } from "../realm-work";
import { materialPrice, materialStock, materialText, buyMaterialError } from "../economy/realm";
import { formatStones, quoteSettlement } from "../economy";
import { actionError, type State, type Intent } from "../core";
import { activityInterruption } from "../scene-activity";
import { monthlyGatherIncome, monthlyStudy, monthlyWorkIncome } from "../preparation-rates";
import { workshopQuote, type WorkshopOrder } from "./rules";
export interface PreparationSelection {
  order: WorkshopOrder;
  outcome: string | number;
  interrupted?: true;
}
export function preparationShortfall(s: State, quote: ReturnType<typeof workshopQuote>) {
  return {
    stones: Math.max(0, quote.stones - s.stones),
    herbs: Math.max(0, quote.herbs - s.herbs),
    iron: Math.max(0, quote.iron - s.workshop.iron),
    study: Math.max(0, quote.study - s.study),
    material: quote.materialTier
      ? Math.max(0, quote.materialCount - materialStock(s, quote.materialTier))
      : 0,
  };
}

export function preparationShortfallText(s: State, quote: ReturnType<typeof workshopQuote>) {
  const { stones, herbs, iron, study, material } = preparationShortfall(s, quote);
  return [
    stones ? `灵石 ${formatStones(stones)}` : "",
    herbs ? `灵草 ${herbs} 株` : "",
    iron ? `玄铁料 ${iron} 份` : "",
    study ? `心得 ${study}` : "",
    quote.materialTier && material ? materialText(quote.materialTier, material) : "",
  ].filter(Boolean).join("、");
}

export function workshopFundingStep(s: State, shortfall: number) {
  const rate = monthlyWorkIncome(s);
  const months = Math.min(12, Math.ceil(shortfall / rate));
  return {
    label: workName(s.realm) + "筹灵石",
    months,
    gain: months * rate,
    error: activityInterruption(s) || actionError(s, "work"),
    intent: { type: "advance", activity: "work", months } as const,
  };
}

/** Estimates use existing monthly yields; events can stop the emitted ordinary command early. */
export function preparationPlan(s: State, order: WorkshopOrder, quote = workshopQuote(s, order)) {
  const deficits = preparationShortfall(s, quote);
  const steps: {
    label: string;
    months: number;
    gain: number;
    error: string;
    intent: Intent;
  }[] = [];
  if (deficits.stones) steps.push(workshopFundingStep(s, deficits.stones));
  for (const [key, activity, rate, label] of [
    [
      "herbs",
      "gather",
      monthlyGatherIncome(s),
      "采药备灵草",
    ],
    ["study", "study", monthlyStudy(s.wisdom), "研读积累心得"],
  ] as const) {
    if (!deficits[key]) continue;
    const months = Math.min(12, Math.ceil(deficits[key] / rate));
    steps.push({
      label,
      months,
      gain: Math.min(key === "study" ? 4 - s.study : Infinity, months * rate),
      error: activityInterruption(s) || actionError(s, activity),
      intent: { type: "advance", activity, months },
    });
  }
  const materialDeficit = deficits.material;
  if (materialDeficit && s.realm === quote.materialTier) {
    const months = Math.min(12, Math.ceil(materialDeficit / monthlyGatherIncome(s)));
    steps.push({label: `采药备${materialText(quote.materialTier!, materialDeficit)}`, months, gain: months * monthlyGatherIncome(s), error: activityInterruption(s) || actionError(s, 'gather'), intent:{type:'advance',activity:'gather',months}});
  }
  const purchases: { label: string; cost?: string; error: string; intent: Intent }[] = [];
  if (materialDeficit && quote.materialTier) purchases.push({label:`购买${materialText(quote.materialTier, materialDeficit)}`,cost:`灵石 ${formatStones(materialPrice(quote.materialTier) * materialDeficit)}`,error:activityInterruption(s) || buyMaterialError(s,quote.materialTier,materialDeficit),intent:{type:'buyMaterials',tier:quote.materialTier,count:materialDeficit}});
  if (deficits.herbs)
    purchases.push({
      label: "坊市购草 · 灵石 8 下品换灵草 4",
      error:
        activityInterruption(s) ||
        quoteSettlement(s, { stones: 8 }, { herbs: 4 }).error,
      intent: { type: "supplies" },
    });
  if (deficits.iron) {
    const order = { product: "iron", method: "buy" } as const,
      ironQuote = workshopQuote(s, order);
    purchases.push({
      label: `购买玄铁料 · ${ironQuote.cost}`,
      cost: ironQuote.cost,
      error: activityInterruption(s) || ironQuote.error,
      intent: { type: "workshop", order },
    });
  }
  return { quote, deficits, steps, purchases };
}
/** A selected preparation ends when its actual output changes, not when time passes. */
export function preparationOutcome(
  s: State,
  order: WorkshopOrder,
): string | number {
  if ("relic" in order) return s.workshop.temper[order.relic];
  switch (order.product) {
    case "sword":
    case "vial":
      return s.journey.relics[order.product];
    case "foundation":
      return s.pills;
    case "ward":
    case "iron":
      return s.workshop[order.product];
    case "healing":
    case "clarity": case "spirit":
      return s.growth.medicines[order.product];
  }
}

export function preparationCompleted(
  s: State,
  selection: PreparationSelection,
) {
  const outcome = preparationOutcome(s, selection.order);
  if (typeof outcome === "number" && typeof selection.outcome === "number")
    return outcome > selection.outcome;
  return (
    "relic" in selection.order &&
    outcome === selection.order.temper &&
    outcome !== selection.outcome
  );
}
