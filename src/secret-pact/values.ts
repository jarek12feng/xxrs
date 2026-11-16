import { activeCombatScale } from "../combat";
import type { State } from "../world";

/** 筑基独占传承的分取/治伤补偿，以下品灵石结算。 */
export const pactCompensation = 240;
export function pactManualEffect(s: State) {
  const unit = activeCombatScale(s);
  return `守势后接识阵，伤害 +${6 * unit}、承伤 −${3 * unit}。`;
}
