import type { State } from "../world";
import { earlyRetreatSchedule } from "../early-retreat-schedule";
import { limitBySchedule } from "../timeline";
import { cultivationProjection, qiCap, remainingLifeMonths } from "../progression";
import { monthlyStudy } from "../preparation-rates";
import { terraceOpportunity } from "../qi-journey/traces";

export function atFirstGate(s: State) {
  return !s.realm && !s.qiJourney.cultivation.middle && s.qi >= qiCap(s);
}

export function circulationStudy(s: State) {
  if (s.realm || s.qiJourney.cultivation.middle || s.study >= 2 || !s.journey.learning.book ||
      s.status !== "alive" || s.pending || s.social.scene) return null;
  const gain = monthlyStudy(s.wisdom);
  const duration = Math.min(Math.ceil((2 - s.study) / gain), remainingLifeMonths(s) - 1);
  if (duration < 1) return null;
  const { months, event } = limitBySchedule(s.month, duration, earlyRetreatSchedule(s));
  return { months, gain: months * gain, due: !!event };
}

export function canReviewMain(s: State) {
  return !s.realm && !s.qiJourney.cultivation.middle && s.study >= 2 &&
    !!s.journey.learning.book && !!s.journey.main && !s.growth.training[s.journey.main];
}

export function firstBreathPlan(s: State) {
  if (s.realm || s.status !== "alive" || s.pending || s.story.stage === "unmet" ||
      !s.journey.learning.book || s.qiJourney.cultivation.middle || atFirstGate(s)) return null;
  const target = s.qi < 36 ? 36 : s.qi < 84 ? 84 : qiCap(s);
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

export function breathSign(s: State, previousQi = 0) {
  if (atFirstGate(s)) return "气行至肩井，迟迟过不去。再坐下去，丹田也盛不下更多灵息了。";
  if (s.qi >= 84) {
    if (s.expedition.cleared >= 2) {
      if (s.expedition.arrayApproach === "sever") return "指尖照着青嶂那一剑轻轻一划。两股灵息一前一后，已从腕间追到了肩头。";
      if (s.expedition.arrayApproach === "return") return "你将掌心微微一倾。灵息像那日流回瓶口的水，沿臂绕了半圈，停在肩头。";
      return "取药签那天，水沿着石阶的浅槽打了个弯。如今这股灵息也在肘下转了个弯。";
    }
    if (s.expedition.cleared === 1) {
      if (s.expedition.cargo === "guarded") return "指节微微一扣，像那天护车时按住篓绳。掌心一热，暖意沿臂直抵肩头。";
      if (s.expedition.cargo === "scattered") return "那日弯腰拾药，直起身来还得换一口气。今日俯身拂去膝头的松针，气息一直没断。";
    }
    return "隔着一重山，你听见了泉声。行到肩头的那一口气，随水声轻轻一荡。";
  }
  if (previousQi < 36 && terraceOpportunity(s)) return "雨停了，左边石沿还有一滴水，跟着你的吐息一升一落。";
  if (s.qi >= 36) {
    if (s.qiJourney.traces?.includes("listen")) return "那半行气诀已能一口气念完。尾音落下，檐水才滴进石槽。";
    if (s.qiJourney.traces?.includes("gather")) return "碎瓦下留的草根抽出两点新绿。你松开手，叶尖还在颤。";
    if (s.qiJourney.traces?.includes("mortar")) return "你照山祠石刻沉下肩膀。这回只吐了半口气，袖口已向外鼓起。";
    if (s.qiJourney.traces?.includes("moss")) return "檐下水光一闪，你循着雾林里那道逆纹收息，脚底也跟着暖了起来。";
    return "掌心渐暖。你翻过手来，指尖那点暖意也跟着转了过来。";
  }
  if (s.journey.equipped === "vial") return "你抬起手掌，灵瓶里的水也升起一线。";
  if (s.journey.equipped === "sword") return "收息时，鞘里的剑跟着轻轻一颤。";
  return "你吐尽一口气，膝前的落叶打了个旋。";
}

export function middleArt(s: State) {
  if (!s.journey.main || !s.growth.training[s.journey.main]) return "可随采药人进山，研修主诀后再试渡水。";
  switch (s.journey.main) {
    case "blade": return "在淬脉泉，能以听松剑经截水，先伤水下的青蟒，再横剑拦扑或追剑抢攻。";
    case "breath": return "在淬脉泉，能凭归元息听流蓄势，过水便可发出气刃打断暗袭。";
    case "spring": return "在淬脉泉，能用长春诀引动岸边草根，借一株灵草回气御敌，也可只取凝露草就走。";
    default: return "山道上的采药人已能带你去淬脉泉。";
  }
}
