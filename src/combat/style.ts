import { tacticalEffects as effects } from "./technique-effects";
import type { State } from "../world";
import { combatText } from "./format";
import { activeCombatScale } from "./scale";

/**
 * The bonus numbers below are authored in realm-0 base units; show them in the
 * scale the player actually settles, otherwise a "+8" description sits next to
 * "+80" damage in the same battle.
 */
export function combatStyle(s: State, unit = activeCombatScale(s)) {
  const style = pickStyle(s, unit);
  return { ...style, description: combatText(style.description, unit) };
}

function pickStyle(s: State, unit: number): { name: string; description: string } {
  if (s.conclave?.method === "still")
    return {
      name: "抱元守神法",
      description: `护体 +${effects.ward.still}，原主修招式与澄息攻守加成暂停；可在安全处改回。`,
    };
  if (s.outerSea?.method === "clear")
    return {
      name: "澄息篇 · 守中",
      description:
        `护体 +${effects.ward.clear}，原主修招式暂不触发；既有功法与研修保留，可在安全处改回。`,
    };
  if (s.journey.main === "blade")
    return {
      name: "听松剑经 · 抢攻",
      description:
        `反击额外伤害 +${effects.blade.damage}；若敌人未倒，本回合承伤 +${effects.blade.incoming}。可冒险抢攻，但无法替代所有防御。`,
    };
  if (s.journey.main === "spring")
    return {
      name: "长春诀 · 守中回春",
      description:
        `守势伤害 −${effects.spring.damagePenalty}；受击后仍存活时，消耗灵草 ${effects.spring.herbs} 恢复最多 ${effects.spring.healing * unit} 气势。无草则正常守势；击倒敌人不耗草，不可起死回生。`,
    };
  if (s.journey.main === "breath")
    return {
      name: "归元息 · 辨影破核",
      description:
        `辨影伤害 +${effects.breath.damage}、承伤 −${effects.breath.protection}；对蚀阵傀儡的阵核额外伤害改为 +${effects.breath.arrayDamage}。仍需权衡重击与破绽。`,
    };
  return {
    name: "基础应对",
    description:
      "正确应对可增伤减创。修习听松剑经、长春诀或归元息，便能换个打法；只是交锋中不能临时改换。",
  };
}
