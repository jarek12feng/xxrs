import type { State } from "../world";
import { combatUnit } from "../combat/index";
import { qiRouteCount, qiRoutePower } from "../qi-journey/preparation";

/** Earned medicine practice saves one auxiliary herb, never the protective pill. */
export function snowHerbSaving(s: State) {
  return qiRouteCount(s, "medicine") > 0 ? 1 : 0;
}

/** Just the routes actually completed in qi training, regardless of current main manual. */
export function originFieldcraft(s: State) {
  const craft = s.path === "wood" ? {
    route: "estate" as const, practice: "medicine" as const, name: "长春 · 以根引水",
    requirement: "在炼气药谷护药归来",
    result: "你把浮根一束束拢回浅水。水沿根须渗进干裂的药畦，露出能落脚的田埂。岑霁把刚取出的护脉丹收回了药匣。",
  } : {
    route: "frontier" as const, practice: "wander" as const, name: "青锋 · 听风定桩",
    requirement: "在炼气古阵击退铜卫",
    result: "古道上风声往回折了一转。你在回声最轻处打下三根木桩，归绳拉直，越过了脚下的裂缝。",
  };
  const count = qiRouteCount(s, craft.practice);
  return { ...craft, count, months: count === 2 ? 1 : 2 };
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
