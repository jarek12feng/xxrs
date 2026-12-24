import type { DutyKind } from "./qi-cultivation/duties";
import type { ResourceAmounts } from "./economy";
import { materialPrice, realmFactor } from "./economy/realm";
import { techniqueActivityEffect, type TechniqueEffectsContext } from "./techniques";
/** Existing monthly yields, shared by settlement and preparation estimates. */
export const preparationRates = { stones: 5, herbs: 2, healing: 1 } as const;
export const monthlyStudy = (wisdom: number) => (wisdom >= 8 ? 2 : 1);

/** Earned realm abilities improve paid work; cultivation and travel never pay wages. */
export const monthlyWorkIncome = (s: { realm: number }) =>
  [5, 80, 1200, 16000][Math.min(3, Math.max(0, s.realm))]!;
/** Fees are paid on acceptance. At higher realms, the final grant covers
 * the stake plus the net amount quoted at market prices. */
export function dutyTerms(realm: number, duty: DutyKind) {
  const cost: ResourceAmounts = {};
  if ((realm === 2 || realm === 3) && duty !== "watch") {
    const monthly = monthlyWorkIncome({ realm });
    const count = realm === 2 ? 3 : 4;
    const material = duty === "herbs" ? { tier: realm as 2 | 3, count } : undefined;
    const stake = material ? materialPrice(material.tier) * count : monthly / 2;
    if (duty === "copy") cost.stones = stake;
    const net = duty === "herbs" ? monthly * 2 : monthly * 7 / 4;
    return { cost, material, income: stake + net, net };
  }
  if (duty === "herbs") cost.herbs = 2;
  if (duty === "copy") cost.stones = 3;
  const income = ({ herbs: 10, watch: 8, copy: 6 }[duty] +
    [0, 4, 10, 18][Math.min(3, Math.max(0, realm))]!) * realmFactor(realm);
  return { cost, material: undefined, income, net: undefined };
}
export const dutyIncome = (s: { realm: number }, duty: DutyKind) =>
  dutyTerms(s.realm, duty).income;

/** Larger search ranges follow realm ability; herb expertise remains an additional choice. */
export const monthlyGatherBase = (s: { realm: number }) =>
  [2, 4, 6, 8][Math.min(3, Math.max(0, s.realm))]!;
export const monthlyGatherIncome = (s: TechniqueEffectsContext) =>
  monthlyGatherBase(s) + techniqueActivityEffect(s, "gather").herbs;
