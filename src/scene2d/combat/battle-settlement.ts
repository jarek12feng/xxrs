import { newVictoryText } from "../../equipment/victory-arts";
import { rescueGrowth } from "../../opening-combat/preparation";
import { flagResult } from "../../arena/escort-flag";
import { escortGiftLabel } from "../../learning";
import { computed, inject, type InjectionKey, type Ref } from 'vue';
import type { ActionReceipt } from '../../action-feedback';
import { encounters, expeditionHerbReward } from '../../expedition/content';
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
  } else if (field === 'expedition') {
    title = before.expedition.cleared === 0
      ? tone === 'success' ? '药车抵达青嶂关' : tone === 'neutral' ? '护送暂停' : '护送受阻'
      : tone === 'success' ? '战斗胜利 · 守阵已破' : tone === 'neutral' ? '撤离阵前' : '战败 · 守阵未破';
    next = tone === 'success' ? (after.expedition.cleared === 3 ? '与药队会合，查阅取出的转运册。' : '可在药队与行装处收下护送谢礼，再和郁青一起核对药签。')
      : after.expedition.cleared === 0 && after.injury ? '先在药队与行装处静养，再检查补给，决定何时继续护车。' : `回${after.adventure.road.stage === 'pass' ? '青嶂关' : '行营'}检查伤势与补给，准备好再出发。`;
  }
  const fallback = '查看本场所得与前路，确认后继续。';
  if (next.startsWith(fallback)) next = next.slice(fallback.length).trim();
  let breakdown = '';
  if (!resumed && before.qiJourney.node === 2 && contribution) {
    const combat = contribution.entries.reduce((sum, entry) => sum + entry.herbs, 0);
    const crossing = before.herbs - after.herbs - combat;
    if (crossing > 0) breakdown = `灵草 · 过水 ${crossing} 株 · 斗法 ${combat} 株`;
  }
  if (field === 'expedition' && before.expedition.cleared === 0 && after.expedition.cleared === 1) {
    const escort = encounters[0]!;
    if (!after.journey.learning.relic)
      next = "待领谢礼 · 回药队任选一件：" + escortGiftLabel(after) + "。";
    const healing = before.growth.medicines.healing;
    if (after.growth.medicines.healing > healing && !changes.some(row => row.label === "回春散"))
      changes.push({ label: "回春散", before: healing, after: after.growth.medicines.healing, good: true });
    const used = before.herbs + expeditionHerbReward - after.herbs;
    const stones = resumed || before.expedition.duel ? '' : `补给 −${escort.cost} · `;
    const herbs = used > 0 ? `用草 −${used} · ` : '';
    breakdown = `灵石　${stones}报酬 +${escort.reward}　／　灵草　${herbs}报酬 +${expeditionHerbReward}`;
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
