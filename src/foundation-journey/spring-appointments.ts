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
    name: "药庄春分药",
    title: "赴约 · 随许芦分药",
    supplies: "灵草 6 株",
    settled: "你与许芦沿水渠分清湿草与干料，把一季急用的药先送给等药的人。末了，许芦依约分给你六株灵草。",
    missed: "分药案旁的签换了姓名。许芦领着轮值药工分完了药，留给急用人家的药包记在案头。",
  },
  snow: {
    name: "雪线试归绳",
    title: "赴约 · 随季衡试归绳",
    supplies: "护脉丹 1 瓶",
    settled: "你在风转之前随季衡前后各走一趟，试出背药人能拉住的绳距。季衡把一瓶护脉丹交到你手里。",
    missed: "西门外绳头多了两道新结。季衡和轮值药工试完了归路，把背药人能握住的绳距留在木签上。",
  },
} as const;

export function springDuty(site: AppointmentSite, month: number, game: State) {
  if (site === "estate" && estateChangedHands(game, month)) return {
    ...springAppointmentDetails.estate,
    title: "赴约 · 随许家药工分药",
    settled: "许家药工把花篮搁到你面前。你们分出湿叶，先送走救急的药。她在旧册上添了你的名字，又数给你六株灵草。",
    missed: "分药案旁的签换了姓名。许家药工领着轮值药工分完了药，旧册后又续上一页。",
  };
  if (site !== "snow" || month < firstRosterEnds) return springAppointmentDetails[site];
  return {
    ...springAppointmentDetails.snow,
    title: "赴约 · 随守门弟子试归绳",
    settled: "你和守门弟子背着药篓来回试了两趟，照旧值簿记下绳距。弟子取出一瓶护脉丹交给你。",
    missed: "西门外绳头多了两道新结。木签换了落款，守门弟子把试过的绳距记在下面。",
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
      : (site === "estate" ? s.herbs + 6 : s.workshop.ward + 1) > supplyLimit ? "行囊已满，无法收下谢礼" : "");
  return { error, cultivation };
}

export function completeSpringAppointment(s: State, site: AppointmentSite, month: number, cultivation: number) {
  const q = s.foundationJourney;
  const calendar = q.springAppointments ??= { firstMonth: month, attended: { estate: null, snow: null } };
  calendar.attended[site] = month;
  if (site === "estate") s.herbs += 6;
  else s.workshop.ward++;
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
