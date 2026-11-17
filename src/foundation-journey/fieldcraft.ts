import type { State } from "../world";
import { combatUnit } from "../combat/index";
import { qiRouteCount, qiRoutePower } from "../qi-journey/preparation";

/** Earned medicine practice saves one auxiliary herb, never the protective pill. */
export function snowHerbSaving(s: State) {
  return qiRouteCount(s, "medicine") > 0 ? 1 : 0;
}

/** These bonuses already enter foundationPower; this projection grants nothing. */
export function inheritedFieldcraft(s: State) {
  const power = qiRoutePower(s), unit = combatUnit(s.realm);
  return [
    ...(power.medicine
      ? [`药谷护药实战：交锋气势上限 +${power.hp * unit}；自备雪线护寒辅草 2→1。`]
      : []),
    ...(power.sect ? [`宗门护送实战：交锋基础护甲 +${power.armor * unit}。`] : []),
    ...(power.wander ? [`散修勘阵实战：交锋基础伤害 +${power.damage * unit}。`] : []),
  ];
}
