import { settleResources } from "../economy";
import { quoteMedicineUse } from "../medicines";
import { hasEquippedRelic } from "../equipment";
import type { State } from "../world";
export const passageIds = ["herbs", "ward", "relic", "sense", "meridian", "force"] as const;
export type Passage = (typeof passageIds)[number];
export const passageHerbs = 3;
export function passagePlan(s: State, action: Passage, maxVigor: number) {
  const medicine = quoteMedicineUse("ward", { scene: "between-battles", count: s.workshop.ward, month: s.month });
  const trained = !!s.journey.main && s.growth.training[s.journey.main] >= 1;
  const options = {
    herbs: {
      label: "草药护脉",
      recovery: 18,
      injury: 0,
      herbs: passageHerbs,
      ward: 0,
      cost: `灵草 ${passageHerbs}`,
      error: s.herbs < passageHerbs ? `需要灵草 ${passageHerbs}；也可辨阵或强行通过` : "",
    },
    ward: {
      label: "服护脉丹",
      recovery: medicine.recovery,
      injury: 0,
      herbs: 0,
      ward: 1,
      cost: "护脉丹 1",
      error: medicine.error ? "需要护脉丹 1；可提前自炼、购买或委托" : "",
    },
    sense: {
      label: trained ? "运转熟练功法穿阵" : "辨阵绕行",
      recovery: trained ? 18 : 6,
      injury: 0,
      herbs: 0,
      ward: 0,
      cost: trained ? "神识 8、心得 2、已装配熟练主修；不耗材" : "神识 8、心得 2；不耗材",
      error: s.sense < 8 || s.study < 2 ? "需要神识 8、心得 2" : "",
    },
    relic: {
      label: "灵瓶护住灵脉", recovery: 12, injury: 0, herbs: 0, ward: 0,
      cost: "已装配一阶以上归元灵瓶；不耗材",
      error: !hasEquippedRelic(s, 1, "vial") ? "须在出发前装配归元灵瓶" : "",
    },
    meridian: {
      label: "淬脉行气直穿", recovery: 12, injury: 0, herbs: 0, ward: 0,
      cost: "淬脉已成；不耗材",
      error: s.qiJourney.gates < 1 ? "先在药谷取得凝露草并完成淬脉" : "",
    },
    force: {
      label: "强行通过",
      recovery: -12,
      injury: 1,
      herbs: 0,
      ward: 0,
      cost: "伤势 +1",
      error: "",
    },
  } as const;
  const p = options[action];
  // Injury reduces max vigor by five before entering the next fight.
  const injuryAfter = Math.min(6, s.injury + p.injury);
  const nextMax = maxVigor - (injuryAfter - s.injury) * 5;
  return {
    ...p, injuryAfter,
    vigor: Math.max(1, Math.min(nextMax, s.qiJourney.vigor + p.recovery)),
  };
}
export function settlePassage(s: State, action: Passage, maxVigor: number) {
  const p = passagePlan(s, action, maxVigor);
  if (p.error) return p;
  const paid = settleResources(s, { herbs: p.herbs, ward: p.ward });
  if (paid.error) return { ...p, error: paid.error };
  s.injury = p.injuryAfter;
  return p;
}
