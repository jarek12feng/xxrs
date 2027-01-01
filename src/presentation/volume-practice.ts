import { cultivationStageIndex } from "../progression/cultivation";
import type { State } from "../world";
import { isRetreat } from "../high-realms/retreat";
import { wage } from "../economy/livelihood";
import type { RetreatTimeline } from "./retreat/timeline";

type Activity = "cultivate" | "study" | "rest" | "work" | "gather" | "meditate";
export interface DailyAction {
  id: string;
  activity: Activity;
  label: string;
  image: string;
  timeline: RetreatTimeline;
  step: number;
}

function activityFor(s: State, id: string): Activity | undefined {
  if (s.high) {
    if (isRetreat(id) || id === "settleSoul") return "cultivate";
    if (/^work\d+$/.test(id) || id === "saveForBone" || id === "commissionArt") return "work";
    if (id === "rest") return "rest";
  } else if (s.second && s.realm === 1) {
    if (id === "practice" || id === "quick") return "cultivate";
    if (id === "work1" || id === "work3" || id === "fundCore") return "work";
    if (id === "gather" || id === "gatherBrew") return "gather";
    if (id === "train") return "study";
    if (id === "mind") return "meditate";
    if (id === "rest" || id === "heal") return "rest";
  } else if (!s.realm) {
    if (s.qiJourney.volume?.scene === "home") {
      if (id === "learn") return "study";
      if (id === "sit" || id === "base") return "cultivate";
      if (id === "rest") return "rest";
    }
    if (s.qiJourney.volume?.scene === "work") {
      if (id === "pick") return "gather";
      if (/^job[148]$/.test(id) || id === "cutKit") return "work";
    }
    if (id === "fundBottle") return "work";
  }
}

// Only a new, persisted volume step can supply a clock. In particular 筑基的
// “practice” can also start a fight, and an equipment receipt is not a promotion.
export function dailyAction(before: State, after: State, id: string, start = before, title?: string): DailyAction | undefined {
  const v = after.qiJourney.volume;
  if (!v || !before.qiJourney.volume || v.step !== before.qiJourney.volume.step + 1 ||
      before.life !== after.life || before.realm !== after.realm || after.status !== "alive" ||
      after.month <= before.month || after.pending || after.social.scene ||
      v.scene === "duel" || after.second?.duel || after.high?.duel ||
      cultivationStageIndex(before) !== cultivationStageIndex(after)) return;
  const activity = activityFor(before, id);
  if (!activity) return;
  const main = before.journey.main;
  const job = activity === "work";
  const image = activity === "gather" ? "/scenes/mist-herb-garden.jpg"
    : job && main === "spring" && before.realm < 2 ? "/art/practice/spirit-field-v1.webp"
    : job && before.realm === 2 ? "/art/nascent-journey/forge-terrace.webp"
    : job && before.realm === 3 ? "/art/secret-realms/bell-ruin.webp"
    : job && before.realm === 1 ? "/scenes/cloud-frontier.jpg"
    : job ? (main === "blade" || id === "cutKit" ? "/scenes/mist-path.jpg" : "/scenes/mist-herb-garden.jpg")
    : "/scenes/moon-terrace.png";
  const months = after.month - start.month;
  const label = job ? (id === "cutKit" || id === "commissionArt" ? title : wage(before).job)
    : activity === "study" ? (id === "learn" ? "初研功法" : "研修本脉")
    : activity === "gather" ? (before.realm ? "采灵蕴草" : "循坡采药")
    : activity === "rest" ? "静养疗伤" : activity === "meditate" ? "分念观照"
    : id === "base" ? "闭关固本" : "静坐行功";
  return {
    id, activity, label: label || "受托行功", image, step: v.step,
    timeline: { startMonth: start.month, startAge: start.age, months, requestedMonths: months,
      gender: start.social.gender, realm: start.realm },
  };
}
