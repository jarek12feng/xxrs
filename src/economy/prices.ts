/** Current retail reference prices in lower-grade equivalents.
 * Item identity owns price: a buyer's realm must never reprice the same item.
 * Balance changes belong here only once income/material/recipe budgets are verified together.
 */
export const retailPrices = {
  herbs: 2,
  iron: 8,
  healing: 12,
  clarity: 12,
  ward: 20,
  spirit: 4800,
} as const;

const bundleSize = 4;
export const herbBundle = {
  cost: { stones: retailPrices.herbs * bundleSize },
  reward: { herbs: bundleSize },
} as const;

export const herbLots = [1, 2, 3, 4, 5] as const;
export function herbOrder(bundles = 1) {
  if (!Number.isSafeInteger(bundles) || bundles < 1 || bundles > herbLots.length) return;
  return {
    cost: { stones: herbBundle.cost.stones * bundles },
    reward: { herbs: herbBundle.reward.herbs * bundles },
  };
}
