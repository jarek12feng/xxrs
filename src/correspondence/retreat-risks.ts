import { tideLetter } from "../progression/tide-letters";
import { echoPractice } from "../progression/echo-practice";
import type { State, Intent } from "../world";
import { commitments, lastDepartureMonth } from "./view";
import { floodError } from "../qi-journey/high-water";
import { earlyRetreatSchedule } from "../early-retreat-schedule";
import { limitBySchedule } from "../timeline";
import { monthlyStudy, preparationRates } from "../preparation-rates";
import { senseLimit } from "../spirit";
import { foundationRetreatQuote } from "../foundation";
import { workshopQuote } from "../workshop/rules";
import { currentPractice, practiceSafeUntil } from "../progression/field-practice";

export interface RetreatRisk {
  id: string;
  last: number;
  warning: string;
  practice?: string;
}

/** Check known opportunities only. Reading a letter does not fulfil it. */
export function retreatRisks(s: State, months: number, intent?: Intent): RetreatRisk[] {
  if (
    s.status !== "alive" ||
    s.pending ||
    s.social.scene ||
    !Number.isSafeInteger(months) ||
    months < 1
  )
    return [];
  const end = s.month + months;
  const crosses = (last: number) => s.month <= last && end > last;
  const risks: RetreatRisk[] = [];
  const offer = currentPractice(s);
  const activity = !intent ? "cultivate" : intent.type === "advance" ? intent.activity
    : intent.type === "queueTick" ? s.journey.queue[0]?.action ?? "" : "";
  const lastSafe = practiceSafeUntil(offer, s.month, activity, intent?.type === "advance" && intent.spiritArray);
  if (offer && lastSafe !== undefined && crosses(lastSafe)) {
    const name = offer.path.name;
    const reason = !offer.months ? "来不及收功或追索。"
      : offer.p.form === "spring" ? "采药后还得等药熟。再迟就赶不上了。"
      : offer.p.form === "blade" ? "磨剑后最多留三个月，剑鸣一散便错过了。"
      : "须先劳作或用灵阵调息，再迟就赶不上了。";
    risks.push({ id: "practice:" + s.realm, practice: name, last: lastSafe, warning: name + " · " + reason });
  }
  for (const c of commitments(s)) {
    const last = lastDepartureMonth(c);
    if (last === null || !crosses(last)) continue;
    const warning =
      c.id === "stone:ask"
        ? "温蘅还在药车旁等你。再迟，巩砚就会运走听息石。"
        : c.id.startsWith("su-agenda:")
          ? "再迟就赶不上苏婉宁，她会独自勘测近壁。"
          : c.window?.kind === "tide"
            ? `再迟就赶不上「${c.title}」这趟探查与返渡。`
            : `再迟就赶不上「${c.title}」。`;
    risks.push({ id: c.id, last, warning });
  }
  if (!s.realm && !s.qiJourney.highWater) {
    const flood = s.correspondence.letters.find((l) => l.id === "flood:ford");
    if (flood?.expires && crosses(flood.expires - 1) && !floodError(s))
      risks.push({
        id: flood.id,
        last: flood.expires - 1,
        warning: "郁青还在等人修桥。山路一通，药队便会改走山脊。",
      });
  }
  return risks.sort((a, b) => a.last - b.last);
}

export function riskTiming(month: number, last: number, practice?: string) {
  if (practice) return last === month ? "本月就要处理" : `这次最多可用 ${last - month} 个月`;
  return last === month
    ? "只剩本月"
    : `最迟第${last}月动身（含本月余${last - month + 1}月）`;
}

/** The long-retreat and array controls already quote their own batch sizes.
 * The one/three-month shortcuts and auto clock can stop earlier. */
export function practiceDuration(s: State, intent: Intent) {
  if (intent.type === "tideLetter") {
    const visit = tideLetter(s);
    if (!visit?.ready || visit.stage !== intent.stage || visit.form !== intent.form) return 0;
    return visit.options.find(o => o.choice === intent.choice && !o.error)?.months ?? 0;
  }
  if (intent.type === "echoPractice") {
    const echo = echoPractice(s);
    return echo?.ready && echo.options.some(o => o.choice === intent.choice && !o.error) ? echo.months : 0;
  }
  if (intent.type === "queueTick") {
    const task = s.journey.queue[0];
    if (!task) return 0;
    if (task.action === "refine") {
      const quote = workshopQuote(s, {
        product: "foundation",
        method: "craft",
      });
      return quote.error ? 0 : quote.months;
    }
    return 1;
  }
  if (intent.type === "prepare" && intent.kind === "retreat")
    return foundationRetreatQuote(s).months;
  if (intent.type !== "advance") return 0;
  const months = limitBySchedule(
    s.month,
    intent.months,
    earlyRetreatSchedule(s),
  ).months;
  switch (intent.activity) {
    case "rest":
      return Math.min(months, Math.ceil(s.injury / preparationRates.healing));
    case "meditate":
      return Math.min(months, senseLimit(s.realm, s.spirit) - s.sense);
    case "study":
      return Math.min(
        months,
        Math.ceil((4 - s.study) / monthlyStudy(s.wisdom)),
      );
    case "train":
      return Math.min(months, 12 - s.mastery);
    default:
      return months;
  }
}
