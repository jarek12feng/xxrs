import type { State } from "../world";
import { earlyRetreatSchedule } from "../early-retreat-schedule";
import { limitBySchedule } from "../timeline";
import { cultivationProjection } from "../progression";
import { terraceOpportunity } from "../qi-journey/traces";

export function firstBreathPlan(s: State) {
  if (s.realm || s.status !== "alive" || s.pending || s.story.stage === "unmet" ||
      !s.journey.learning.book || s.qiJourney.cultivation.middle || s.qi >= 119) return null;
  const target = s.qi < 36 ? 36 : s.qi < 84 ? 84 : 119;
  const limit = limitBySchedule(s.month, 120, earlyRetreatSchedule(s));
  const plan = cultivationProjection(s, target, limit.months);
  if (!plan.batchMonths) return null;
  return {
    months: plan.batchMonths,
    gain: plan.batchGain,
    remaining: plan.remainingMonths - plan.batchMonths,
    due: limit.event && limit.months === plan.batchMonths,
  };
}

export function breathSign(s: State) {
  if (s.qi >= 119) return "气行至肩井，迟迟过不去。再坐下去，丹田也盛不下更多灵息了。";
  if (terraceOpportunity(s)) return "雨停了，左边石沿还有一滴水，跟着你的吐息一升一落。";
  if (s.qi >= 84) return "隔着一重山，你听见了泉声。等小周天贯通，便能沿那条药道进山。";
  if (s.journey.equipped === "vial") return "你抬起手掌，灵瓶里的水也升起一线。";
  if (s.journey.equipped === "sword") return "收息时，鞘里的剑跟着轻轻一颤。";
  return "你吐尽一口气，膝前的落叶打了个旋。";
}

export function middleArt(s: State) {
  if (!s.journey.main || !s.growth.training[s.journey.main]) return "可随采药人进山，研修主诀后再试渡水。";
  switch (s.journey.main) {
    case "blade": return "在淬脉泉，能以听松剑经截水，先伤水下的青蟒。";
    case "breath": return "在淬脉泉，能凭归元息听流蓄势，过水便可发出气刃。";
    case "spring": return "在淬脉泉，能用长春诀引动岸边草根，只需一株灵草便能回气。";
    default: return "山道上的采药人已能带你去淬脉泉。";
  }
}
