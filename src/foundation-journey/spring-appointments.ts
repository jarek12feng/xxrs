import { harvestMaterials, materialStock } from "../economy/realm";
import { estateChangedHands } from "./estate-shift";
import { activityInterruption } from "../scene-activity";
import type { State } from "../world";
import { victoryCultivation } from "./content";
import { foundationCap } from "./growth-state";
import type { BattleId } from "./state";
import { firstRosterEnds } from "../timeline/first-roster";

export const appointmentSites = ["estate", "snow"] as const;
export type AppointmentSite = typeof appointmentSites[number];
export interface SpringAppointments {
  firstMonth: number;
  attended: Record<AppointmentSite, number | null>;
}

const springInterval = 12;
const middleCultivation = 200;
const supplyLimit = 1e9;
export const springAppointmentDetails = {
  estate: {
    name: "春泉醒脉",
    title: "赴约 · 与许芦引泉醒脉",
    supplies: "灵蕴草 5 株",
    settled: "许芦捧着泉水，一直等到你指下的寒气散尽。青芽沿灵脉次第破土，她挑了五株灵蕴草给你。",
    missed: "泉边换了签。许芦领着弟子引了一夜地火，阵中已有新芽。",
  },
  snow: {
    name: "雪线定风",
    title: "赴约 · 与季衡定风眼",
    supplies: "护脉丹 1 瓶、灵蕴草 4 株",
    settled: "你放开神识，逆风点出三处气眼。季衡趁隙布下归阵，雪雾里终于亮起三点青光。他递来一瓶护脉丹和四株灵蕴草。",
    missed: "季衡带弟子重排了定风阵。雪线下新亮起三点青光。",
  },
} as const;

export function springDuty(site: AppointmentSite, month: number, game: State) {
  if (site === "estate" && estateChangedHands(game, month)) return {
    ...springAppointmentDetails.estate,
    title: "赴约 · 指点许家弟子引泉",
    settled: "你把灵元收去一半，许家弟子稳稳接住泉脉。她照旧册留出五株灵蕴草，双手奉上。",
    missed: "许家弟子循着旧册引泉醒脉，又添了一页新图。",
  };
  if (site !== "snow" || month < firstRosterEnds) return springAppointmentDetails[site];
  return {
    ...springAppointmentDetails.snow,
    title: "赴约 · 指点守门弟子定风",
    settled: "你以神识钉住风眼。弟子们各守一处，直到归阵亮起。领头的奉上一瓶护脉丹和四株灵蕴草。",
    missed: "守门弟子已重定风眼，阵图换了落款。",
  };
}

export function springAppointments(s: State): SpringAppointments | null {
  const q = s.foundationJourney;
  if (q.springAppointments) return q.springAppointments;
  if (s.status !== "alive" || s.realm !== 1 || q.ferry < 4 || !s.adventure.road.surveyed) return null;
  // The recorded road roll gives each journey a stable spring month, without a new RNG draw.
  const springMonth = 1 + s.adventure.road.roll % 2;
  const firstMonth = s.month + (springMonth - s.month % springInterval + springInterval) % springInterval;
  return { firstMonth, attended: { estate: null, snow: null } };
}

export function springAppointmentWatchError(s: State) {
  return !springAppointments(s) || s.realm !== 1 ? "目前没有可记下的春约"
    : s.foundationJourney.springAppointments ? "两处春约已经记下" : activityInterruption(s);
}

export function watchSpringAppointments(s: State) {
  const calendar = springAppointments(s)!;
  s.foundationJourney.springAppointments = calendar;
  s.foundationJourney.last = `你记下两处告示的日期。第 ${calendar.firstMonth} 月当期只赴一处，错过后可就地看告示上的交接。`;
}

export function validSpringAppointments(value: unknown, s: State): value is SpringAppointments {
  if (!value || typeof value !== "object" || s.realm < 1 || s.foundationJourney.ferry < 4 || !s.adventure?.road?.surveyed) return false;
  const { firstMonth, attended } = value as Partial<SpringAppointments>;
  if (typeof firstMonth !== "number" || !Number.isSafeInteger(firstMonth) || firstMonth < 1 ||
      firstMonth > s.month + springInterval || firstMonth % springInterval !== 1 + s.adventure.road.roll % 2 ||
      !attended || typeof attended !== "object" || Array.isArray(attended)) return false;
  const { estate, snow } = attended;
  return (estate === null || snow === null || estate !== snow) && appointmentSites.every(site => {
    const date = attended[site];
    return date === null || (Number.isSafeInteger(date) && date >= firstMonth && date < s.month && (date - firstMonth) % springInterval === 0);
  });
}

function earlyTrainingAvailable(s: State) {
  const q = s.foundationJourney;
  return q.cultivation < middleCultivation && appointmentSites.every(site =>
    !q.won.includes(site) && (q.springAppointments?.attended[site] ?? null) === null);
}

/** Either site's first trial can yield the one pre-middle improvement. */
export function firstTrialCultivation(s: State, battle: BattleId) {
  const q = s.foundationJourney;
  if ((battle === "estate" || battle === "snow") && q.cultivation < middleCultivation && !earlyTrainingAvailable(s)) return 0;
  return Math.max(0, Math.min(victoryCultivation, foundationCap(s) - q.cultivation));
}

export function nextSpringAppointment(calendar: SpringAppointments, atOrAfter: number) {
  return calendar.firstMonth + Math.max(0, Math.ceil((atOrAfter - calendar.firstMonth) / springInterval)) * springInterval;
}

export function springAppointmentQuote(s: State, site: AppointmentSite, month: number) {
  if (site !== "estate" && site !== "snow") return { error: "没有这处春约", cultivation: 0 };
  const q = s.foundationJourney;
  const calendar = springAppointments(s);
  const cultivation = earlyTrainingAvailable(s) ? firstTrialCultivation(s, site) : 0;
  const other = site === "estate" ? "snow" : "estate";
  const error = !calendar || s.realm !== 1 ? "本次春约尚未开放"
    : calendar.attended[site] !== null ? "已领过此地的春约谢礼"
    : calendar.attended[other] === month ? "这一期已经赴过另一处春约"
    : month !== s.month || month !== nextSpringAppointment(calendar, month) ? "须在告示所列的当月赴约"
    : q.location !== site || s.secretPact.site !== "away" ? "请到当地春约告示前赴约"
    : activityInterruption(s) || (s.age + 1 >= s.limit ? "余寿不足以完成一月春约"
      : materialStock(s, 1) + (site === "estate" ? 5 : 4) > supplyLimit || (site === "snow" && s.workshop.ward >= supplyLimit) ? "行囊已满，无法收下谢礼" : "");
  return { error, cultivation };
}

export function completeSpringAppointment(s: State, site: AppointmentSite, month: number, cultivation: number) {
  const q = s.foundationJourney;
  const calendar = q.springAppointments ??= { firstMonth: month, attended: { estate: null, snow: null } };
  calendar.attended[site] = month;
  harvestMaterials(s, site === "estate" ? 5 : 4);
  if (site === "snow") s.workshop.ward++;
  q.cultivation += cultivation;
  q.last = springDuty(site, month, s).settled + (cultivation ? `顺势行功，筑基修为 +${cultivation}。` : "");
}

export function springAppointmentTrace(s: State, site: AppointmentSite) {
  const calendar = s.foundationJourney.springAppointments;
  if (!calendar || s.month <= calendar.firstMonth) return "";
  const closed = nextSpringAppointment(calendar, s.month) - springInterval;
  if (calendar.attended[site] === closed) return `第 ${closed} 月的春约已做完，你在这处告示上留了一笔。`;
  return `第 ${closed} 月的春约已过。${springDuty(site, closed, s).missed}`;
}
