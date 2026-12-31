import { newVictoryText } from "../../equipment/victory-arts";
import { rescueGrowth } from "../../opening-combat/preparation";
import { flagResult } from "../../arena/escort-flag";

import { computed, inject, type InjectionKey, type Ref } from 'vue';
import type { ActionReceipt } from '../../action-feedback';

import type { State } from '../../core';
import type { BattleContribution } from './battle-contribution';

export type SettlementField = 'rescue' | 'expedition' | 'arena' | 'story' | 'panel';

export function settlementReceipt(field: SettlementField, receipt: ActionReceipt, before: State, after: State, resumed: boolean, contribution?: BattleContribution) {
  const totals = [
    ['灵石', 'stones'], ['灵草', 'herbs'], ['伤势', 'injury'], ['修为', 'qi'],
  ] as const;
  const changes = receipt.changes.filter(change => !totals.some(([label]) => label === change.label));
  for (const [label, key] of totals) {
    if (before[key] !== after[key]) changes.push({ label, before: before[key], after: after[key], good: key === 'injury' ? after[key] < before[key] : after[key] > before[key] });
  }
  const priorDose = before.lizhao.reagent;
  const dose = after.lizhao.reagent;
  if (priorDose !== dose && !changes.some(change => change.label === "定性辅药")) {
    changes.push({ label: "定性辅药", before: priorDose, after: dose, good: dose > priorDose });
  }
  const { tone } = receipt;
  let unlocks = receipt.unlocks;
  let { title, next } = receipt;
  if (field === 'rescue') {
    if (tone === "success") {
      const method = after.adventure.method;
      const learned = after.qiJourney.traces?.includes("mortar") && !before.qiJourney.traces?.includes("mortar");
      unlocks = [...(unlocks ?? []), ...(learned ? ["亲悟伏肩劲 · 可借扑势反震"] : []),
        method !== "none" ? "处置药圃归来后，"+rescueGrowth(after,method).text : "守祠者把篓绳交到了你手中"];
    }
    title = tone === 'success' ? '药工脱险' : tone === 'neutral' ? '沿绳撤回' : '营救受阻';
    next = tone === 'success' ? '走到药工身边，看看石阶旁的成株如何处置。' :
      tone === 'warning' ? '可在祠门再试稳阵，也可循绳退回药庐。' : '回药庐调整救援手法，准备好再入山。';
  } else if (field === 'arena') {
    const wins = after.social.arena.wins;
    title = tone === 'success' ? (wins === 1 ? '擂台取胜 · 初登试剑榜' : wins === 3 ? '听松炼气组魁首' : '擂台取胜') :
      tone === 'neutral' ? '主动认负' : '战败 · 退下擂台';
    next = tone === 'success' ? '本场胜绩已记入听松试剑榜。' : tone === 'neutral' ? '可观摩来招或重新整备，再决定是否登台。' : '先回山居养伤，整备后再登台。';
    if (wins === 1 && tone === 'success' && after.social.arena.flag) next = flagResult(after);
  }
  const fallback = '查看本场所得与前路，确认后继续。';
  if (next.startsWith(fallback)) next = next.slice(fallback.length).trim();
  let breakdown = '';
  if (!resumed && before.qiJourney.node === 2 && contribution) {
    const combat = contribution.entries.reduce((sum, entry) => sum + entry.herbs, 0);
    const crossing = before.herbs - after.herbs - combat;
    if (crossing > 0) breakdown = `灵草 · 过水 ${crossing} 株 · 斗法 ${combat} 株`;
  }
  const earned=newVictoryText(before,after);
  if(earned)unlocks=[earned,...(unlocks??[])];
  return { ...receipt, title, next, unlocks, changes, breakdown, contribution, months: after.month - before.month,
    gainsLabel: (resumed ? '本场得失 · 续战后' : '本场得失') + (breakdown ? ' · 净收支' : '') };
}

type FieldReceipt = ReturnType<typeof settlementReceipt>;

export const battleSettlementKey: InjectionKey<{
  current: Readonly<Ref<{ field: SettlementField; receipt: FieldReceipt; nextLabel: string } | null>>;
  activeField: Readonly<Ref<SettlementField | null>>;
  continueBattle: () => void;
}> = Symbol('battle settlement');

export function useBattleSettlement(field: SettlementField) {
  const context = inject(battleSettlementKey, null);
  return {
    result: computed(() => context?.current.value?.field === field ? context.current.value : null),
    holding: computed(() => context?.activeField.value === field),
    continueBattle: () => context?.continueBattle(),
  };
}
