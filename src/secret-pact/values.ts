import type { SecretPact } from './state';
import { activeCombatScale } from "../combat";
import { stoneBalanceLimit } from "../economy/stones";
import { materialPrice } from "../economy/realm";
import type { State } from "../world";

/** 筑基独占传承的分取/治伤补偿，以下品灵石结算。 */
export const pactCompensation = 240;
export const pactSupplies = { healing: 2 } as const;
export const promisedSupplies = (p: SecretPact) =>
  p.outcome === "yield" || p.outcome === "exchange";
/** Number of herbs whose normal purchase makes room for the promised spirit stones. */
export function pactPackingCount(s: State) {
  const p = s.secretPact;
  if (p.site !== "zhaoxuan" || p.stage !== "inside" || p.trial !== "division") return 0;
  return Math.max(0, Math.ceil((s.stones + pactCompensation - stoneBalanceLimit) / materialPrice(1)));
}
export function pactManualEffect(s: State) {
  const unit = activeCombatScale(s);
  return `守势化劲后接凝神辨影，伤害 +${6 * unit}、承伤 −${3 * unit}。`;
}

export function yeHoldsExitLine(p: SecretPact) {
  return p.site === "zhaoxuan" && (p.trial === "escape" || p.trial === "stabilize") &&
    (p.aggressor === "rival" || p.outcome === "yield" || p.outcome === "exchange");
}

export function flowMistakeDamage(p: SecretPact) {
  const prepared = p.site === "brokenStele" ? p.pursuitPrepared : p.preparation === "anchor";
  return (prepared ? 35 : 45) - (yeHoldsExitLine(p) ? 10 : 0);
}
