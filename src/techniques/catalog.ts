import { activeCombatScale, tacticalEffects } from "../combat";

// Keep inventory quantities, cultivation gains and mist odds independent of combat units.
const describe = {
  spring: (unit: number) => `学会后可采药；炼气吐纳基础收益 +3（受寿元影响）；守势受击存活时可耗灵草 ${tacticalEffects.spring.herbs} 恢复最多 ${tacticalEffects.spring.healing * unit} 气势`,
  blade: (unit: number) => `学会后可历练剑意；炼气历练每月额外 +4 修为；回合交锋反击伤害 +${tacticalEffects.blade.damage * unit}、承伤 +${tacticalEffects.blade.incoming * unit}`,
  breath: () => "炼气劳作每月额外 +4 修为；回合交锋辨影减伤，擅破傀儡阵核",
  herb: () => "学会后可采药；装配后采药每月额外 +1 灵草",
  guard: (unit: number) => `历练不新增伤势；回合交锋护体 +${tacticalEffects.support.guard * unit}，每阶研修再 +${unit}`,
  lantern: (unit: number) => `雾海识阵把握 +8，每阶研修再 +2；交锋辨影伤害 +${tacticalEffects.support.lantern * unit}；凝神同时得心得 1（上限 4）`,
};

export const techniques = {
  spring: {
    name: "长春诀",
    slot: "main",
    hint: describe.spring(1),
  },
  blade: {
    name: "听松剑经",
    slot: "main",
    hint: describe.blade(1),
  },
  breath: {
    name: "归元息",
    slot: "main",
    hint: describe.breath(),
  },
  herb: {
    name: "辨草录",
    slot: "support",
    hint: describe.herb(),
  },
  guard: {
    name: "护身诀",
    slot: "support",
    hint: describe.guard(1),
  },
  lantern: {
    name: "照夜篇",
    slot: "support",
    hint: describe.lantern(1),
  },
} as const;
export type Technique = keyof typeof techniques;

export const techniqueIds = Object.keys(techniques) as Technique[];

export function techniqueHint(s: { realm: number }, id: Technique) {
  return describe[id](activeCombatScale(s));
}
