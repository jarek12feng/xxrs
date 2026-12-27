import { activeCombatScale, tacticalEffects } from "../combat";

export const breathWorkTenths = { learned: 6, trained: 8 } as const;

// Keep inventory quantities, cultivation gains and mist odds independent of combat units.
const describe = {
  spring: (unit: number) => `洞府机缘可采药培根，追索途中也能增长修为。学会后可采药；主修时吐纳积气更快，未满一点的修为留至下月；守势受击存活时可耗灵草 ${tacticalEffects.spring.herbs} 恢复最多 ${tacticalEffects.spring.healing * unit} 气势`,
  blade: (unit: number) => `洞府机缘磨剑后仅留三个月，金丹前及时收功多得五成。剑意金丹可携破敌之势收功，与同阶段收剑入定共用一次剑势。学会后可历练剑意；主修时，回合交锋反击伤害 +${tacticalEffects.blade.damage * unit}，若对手仍站稳，本合承伤 +${tacticalEffects.blade.incoming * unit}。筑基研修至通达，可用追风连剑赶在退敌落脚前封住回身`,
  breath: () => `洞府机缘可借劳作或开阵调息，出资协力使追索行期减半。主修时炼气劳作可兼积修为。修为达 240 后，领工钱仍有清修的 ${breathWorkTenths.learned * 10}% 进境，研修后达 ${breathWorkTenths.trained * 10}%。辨影减伤，擅破傀儡阵核`,
  herb: () => "学会后可采药；作为辅修，每月多采 1 株灵草，每阶研修再多采 1 株。双方斗法时，辨影后可耗灵力 2、灵草 1 使「引香截脉」，破势回气",
  guard: (unit: number) => `历练不新增伤势；回合交锋护体 +${tacticalEffects.support.guard * unit}，每阶研修再 +${unit}。双方斗法时，抢攻后可耗灵力 2 使「叠罡护体」，收势挡重击`,
  lantern: (unit: number) => `雾海识阵把握 +8，每阶研修再 +2；交锋辨影伤害 +${tacticalEffects.support.lantern * unit}；凝神同时得心得 1（上限 4）。双方斗法时，守势后可耗灵力 2 使「照夜分影」，追击虚影后的真身`,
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
