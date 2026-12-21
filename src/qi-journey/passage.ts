import { qiRouteCount, repeatedPractice, type PreparationRoute } from "./preparation";
import { stoneLessons } from "./breath-stone";
import { bellActions, bellMove, bellPlan, isBellAction } from "./vault-bell";
import { floodPassage } from "./high-water";
import { springCord } from "./caravan";
import { isWeirAction, weirActions, weirPlan } from "./spring-weir";
import { flagStep } from "../arena/escort-flag";
import { settleResources } from "../economy";
import { quoteMedicineUse } from "../medicines";
import { hasEquippedRelic } from "../equipment";
import type { State } from "../world";
export const vaultPassages = ["herbs", "ward", "relic", "sense", "meridian", "force"] as const;
export const springPaths = ["cutWater", "drawRoots", "holdBreath", "readEddy", "mossStep", "baitSnake", "rootBridge"] as const;
export const practicePassages = ["findSpring", "escortRush", "followCircuit"] as const;
export const passageIds = [...practicePassages, ...vaultPassages, ...springPaths, "stoneBreath", "escortStep", "caravanCord", ...weirActions, ...bellActions] as const;
export type Passage = (typeof passageIds)[number];
export const passageHerbs = 3;
export function passagePlan(s: State, action: Passage, maxVigor: number) {
  const medicine = quoteMedicineUse("ward", { scene: "between-battles", count: s.workshop.ward, month: s.month });
  const trained = !!s.journey.main && s.growth.training[s.journey.main] >= 1;
  const spring = !s.qiJourney.gates && s.qiJourney.cultivation.middle && !s.qiJourney.trial;
  const step = flagStep(s);
  const cord = springCord(s);
  const stone = action === "stoneBreath" && s.qiJourney.breathStone
    ? stoneLessons[s.qiJourney.breathStone.action] : undefined;
  const practiced = (route: PreparationRoute, label: string, recovery: number, lead = 0) => ({
    label, cost: repeatedPractice[route], recovery, lead, injury: 0, herbs: 0, ward: 0,
    error: s.qiJourney.gates === 1 && !s.qiJourney.trial && qiRouteCount(s, route) === 2
      ? "" : "须在淬脉、凝元两次历练中走通此路",
  });
  const options = {
    findSpring: practiced("medicine", "药谷 · 引泉缠臂", maxVigor),
    escortRush: practiced("sect", "护送 · 抢步破甲", 0, 18),
    followCircuit: practiced("wander", "勘阵 · 循回声", 16),
    stoneBreath: {
      label: stone?.label ?? "听息行气", cost: stone?.cost ?? "",
      recovery: stone?.recovery ?? 0, lead: stone?.lead ?? 0,
      herbs: 0, ward: 0, injury: 0,
      error: stone && s.qiJourney.gates === 1 && !s.qiJourney.trial ? "" : "须在听息石旁悟法，方可借此过内府逆流",
    },
    readEddy: {
      label: "小周天 · 辨流引蟒", cost: "循浅流把青蟒引上石滩，不回气",
      recovery: 0, injury: 0, herbs: 0, ward: 0,
      error: spring && trained ? "" : "须贯通小周天，且当前主修已熟练",
    },
    caravanCord: {
      label: cord === "knotted" ? "攀双结绳" : "接药队的绳",
      cost: cord === "knotted" ? "顺着季衡留的绳结借力，不耗材" : "脚夫在对岸拽住绳头，不耗材",
      recovery: cord === "knotted" ? 16 : 10, injury: 0, herbs: 0, ward: 0,
      error: spring && cord ? "" : "此时泉边没有药绳",
    },
    escortStep: {
      label: step === "brace" ? "磐石步" : "横辙步",
      cost: step === "brace" ? "照巩砚所教抵住逆流，回气至多 20" : "借车辙横步绕到侧后，先削势 8",
      lead: step === "wheel" ? 8 : 0,
      recovery: step === "brace" ? 20 : 6, injury: 0, herbs: 0, ward: 0,
      error: step && !s.qiJourney.trial ? "" : "尚未与巩砚试成这步",
    },
    cutWater: {
      label: "截水断浪", cost: "先削势 16，不回气。首合破绽反击截住蛇首，连剑追斩须硬接扫尾", lead: 16,
      recovery: 0, injury: 0, herbs: 0, ward: 0,
      error: spring && s.journey.main === "blade" && trained ? "" : "须贯通小周天，主修熟练听松剑经",
    },
    drawRoots: {
      label: "引根汲露", cost: "灵草 1，回气至多 22。首合守势借根挡袭，不再耗草",
      recovery: 22, injury: 0, herbs: 1, ward: 0,
      error: !spring || s.journey.main !== "spring" || !trained ? "须贯通小周天，主修熟练长春诀" : s.herbs < 1 ? "需要一株灵草引根" : "",
    },
    holdBreath: {
      label: "听流蓄息", cost: "听清真身，首合可细算招式，发气刃打断暗袭",
      recovery: 8, injury: 0, herbs: 0, ward: 0,
      error: spring && s.journey.main === "breath" && trained ? "" : "须贯通小周天，主修熟练归元息",
    },
    mossStep: {
      label: "逆水步", cost: "踏雾林石纹绕后，先削势 6", lead: 6,
      recovery: 12, injury: 0, herbs: 0, ward: 0,
      error: spring && s.qiJourney.traces?.includes("moss") ? "" : "此处尚未认出落脚点",
    },
    rootBridge: {
      label: "回生 · 牵根搭桥", cost: "牵起岩獾踏松的活根，回气至多 14，先削势 6", lead: 6,
      recovery: 14, injury: 0, herbs: 0, ward: 0,
      error: spring && s.qiJourney.shadows?.badger?.best ? "" : "尚未破去岩獾的变招阵影",
    },
    baitSnake: {
      label: "撒药引蛇", cost: "灵草 2，诱它撞向石沿，先削势 12", lead: 12,
      recovery: 9, injury: 0, herbs: 2, ward: 0,
      error: !spring || !s.qiJourney.people.beastLesson ? "须习得许照岚的识兽手法" : s.herbs < 2 ? "需要两株灵草作饵" : "",
    },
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
      ...(action === "meridian" ? floodPassage(s) : undefined),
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
  const p = isBellAction(action) ? bellPlan(s, action)
    : isWeirAction(action) ? weirPlan(s, action) : options[action];
  const bell = isBellAction(action) ? bellMove(action) : undefined;
  // Injury reduces max vigor by five before entering the next fight.
  const injuryAfter = Math.min(6, s.injury + p.injury);
  const nextMax = maxVigor - (injuryAfter - s.injury) * 5;
  return {
    ...p, injuryAfter,
    lead: "lead" in p ? p.lead ?? 0 : 0,
    braced: action === "findSpring" || stone?.effect === "guard" || action === "holdBreath" || action === "drawRoots" || bell === "guard",
    discerned: action === "followCircuit" || stone?.effect === "discern" || action === "readEddy" || bell === "discern",
    struck: action === "escortRush" || stone?.effect === "strike" || isWeirAction(action) || action === "cutWater" || bell === "strike",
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
