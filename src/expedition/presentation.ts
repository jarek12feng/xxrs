import { escortRoute } from "./escort-route";
import type { State, Intent } from "../core";
import { encounters } from "./content";
import { readiness } from "../combat/game";
import { monthlyStudy, monthlyWorkIncome, preparationRates } from "../preparation-rates";
import { previewEquipment, relics, type Relic } from "../equipment";
import { activityInterruption } from "../scene-activity";
import { actionError } from "../world";
import { arrayApproaches } from "./array-current";
import { expeditionError } from "./rules";
import { treasureQuote } from "../treasures/rules";

/** Compare the current loadout with a voluntary equip, including any displaced main relic. */
export function escortRelicPreview(s: State, id: Relic) {
  const preview = previewEquipment(s, s.journey.relics[id]
    ? [{ kind: "equip", id }]
    : [{ kind: "acquire", id }, { kind: "equip", id }]);
  if (preview.error) return preview.error;
  const before = readiness(s);
  const after = readiness(preview.next);
  const change = [
    before.damage !== after.damage && `基础伤害 ${before.damage} → ${after.damage}`,
    before.armor !== after.armor && `基础减伤 ${before.armor} → ${after.armor}`,
  ].filter(Boolean).join(" · ");
  const use = id === "sword" ? "古阵截断主涌" : `古阵接住回流 · 耗灵草 ${arrayApproaches.return.herbs}`;
  return `装配后${change} · ${use}`;
}

export function arrayChoices(s: State) {
  const equipped = s.journey.equipped;
  const cart = escortRoute(s);
  return [
    ...Object.values(arrayApproaches).filter(plan => s.journey.relics[plan.relic]).map(plan => {
      const { relic, action } = plan;
      if (equipped === relic) return {
        label: plan.label, hint: plan.detail,
        intent: { type: "expedition", action } as const,
        error: expeditionError(s, action),
      };
      const error = treasureQuote(s, { kind: "deploy", item: relic }).error;
      return {
        label: `装配${relics[relic].name}${equipped ? " · 换下" + relics[equipped].name : ""}`,
        hint: error || escortRelicPreview(s, relic),
        intent: { type: "equipRelic", relic } as const,
        error,
      };
    }),
    ...(cart ? [{
      label: cart.label, hint: cart.hint,
      intent: { type: "expedition", action: "followCart" } as const,
      error: expeditionError(s, "followCart"),
    }] : []),
    ...([
      { action: "studyArray", label: "辨认阵纹 · 神识 6 / 心得 2" },
      { action: "healArray", label: "温养草根 · 消耗灵草 4" },
    ] as const).map(({ action, label }) => ({
      label, hint: "", intent: { type: "expedition", action } as const, error: expeditionError(s, action),
    })),
  ];
}

export function awaitingArrayOpening(s: State): boolean {
  const quest = s.expedition;
  const road = s.adventure.road;
  return road.stage === "pass" && !road.passed && s.realm === 1 &&
    quest.accepted && quest.cleared === 2 && !quest.duel;
}
export function preparationAdvice(s: State) {
  const q = s.expedition;
  if (!q.accepted || q.duel || q.cleared >= 3) return [];
  const advice: { text: string; label: string; intent: Extract<Intent, { type: "advance" }> }[] = [];
  if (s.injury)
    advice.push({
      text: `伤势 ${s.injury} · 交锋气势上限 ${readiness(s).hp} → ${readiness({ ...s, injury: Math.max(0, s.injury - preparationRates.healing) }).hp}`,
      label: `静养一月 · 伤势 −${preparationRates.healing}`,
      intent: { type: "advance", activity: "rest", months: 1 },
    });
  if (s.stones < encounters[q.cleared]!.cost)
    advice.push({
      text: `补给还差 ${encounters[q.cleared]!.cost - s.stones} 枚灵石`,
      label: `劳作一月 · 灵石 +${monthlyWorkIncome(s)}`,
      intent: { type: "advance", activity: "work", months: 1 },
    });
  if (q.cleared === 1 && s.herbs < 4) {
    if (s.study < 2)
      advice.push({
        text: `心得 ${s.study}/2`,
        label: `研读一月 · 心得 +${monthlyStudy(s.wisdom)}`,
        intent: { type: "advance", activity: "study", months: 1 },
      });
    if (s.sense < 6)
      advice.push({
        text: `神识 ${s.sense}/6`,
        label: "凝神一月 · 神识 +1",
        intent: { type: "advance", activity: "meditate", months: 1 },
      });
  }
  const interrupted = activityInterruption(s);
  return advice.map(tip => ({ ...tip, error: interrupted || actionError(s, tip.intent.activity) }));
}
export function battleMeters(s: State) {
  const q = s.expedition,
    e = encounters[Math.min(q.cleared, 2)]!;
  return { playerMax: readiness(s).hp, enemyMax: s.expedition.duel?.maxEnemy ?? e.hp };
}
