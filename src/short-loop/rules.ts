import type { State } from "../world";
import { advanceMonths } from "../timeline";
import {
  quoteSettlement,
  settleResources,
  type ResourceAmounts,
} from "../economy";
import { activityInterruption } from "../scene-activity";
import {
  acceptsMarketJobs,
  loopDef,
  loopStepOptions,
  loopPlaces,
  placeNames,
  type LoopDef,
  type LoopOption,
} from "./content";
import {
  currentFatigue,
  SHORT_LOOP_FATIGUE_MAX,
  SHORT_LOOP_STUDY_MAX,
} from "./state";
export type ShortLoopAction =
  | `accept:${string}`
  | `step:${string}`
  | "leave";
export const isShortLoopAction = (a: string): a is ShortLoopAction =>
  a === "leave" || a.startsWith("accept:") || a.startsWith("step:");

export interface ShortLoopQuote {
  error: string;
  months: number;
  cost: ResourceAmounts;
  reward: ResourceAmounts;
  def?: LoopDef;
  option?: LoopOption;
}
const none = (): ShortLoopQuote => ({ error: "", months: 0, cost: {}, reward: {} });

function workable(def: LoopDef, s: State) {
  if (!loopPlaces[def.place](s))
    return `先回${placeNames[def.place]}，才能接这桩活计`;
  if (def.requires && !def.requires(s)) return def.locked ?? "这桩活计还没派到你手上";
  return "";
}

/** Every step is quoted before it happens: months, materials and the strain it adds. */
export function shortLoopQuote(s: State, action: ShortLoopAction): ShortLoopQuote {
  const out = none();
  out.error = activityInterruption(s);
  const work = s.shortLoops.work;
  if (action === "leave") {
    if (!work) out.error ||= "眼前没有接下的活计";
    return out;
  }
  if (action.startsWith("accept:")) {
    const def = loopDef(action.slice(7));
    if (!def) return { ...out, error: out.error || "没有这桩活计" };
    if (!acceptsMarketJobs(s)) out.error ||= "坊市杂务已交给炼气弟子";
    out.def = def;
    out.months = def.acceptMonths;
    out.cost = { ...(def.acceptCost ?? {}) };
    if (work) out.error ||= "手头还有一桩活计，先做完或交还";
    out.error ||= workable(def, s);
    if (s.month < (s.shortLoops.availableAt[def.id] ?? 0))
      out.error ||= `下一趟同名活计要等到第${s.shortLoops.availableAt[def.id]}月`;
  } else {
    const id = action.slice(5);
    if (!work) return { ...out, error: out.error || "眼前没有接下的活计" };
    const def = loopDef(work.def);
    if (!def) return { ...out, error: out.error || "这桩活计已不在册" };
    out.def = def;
    const step = def.steps[work.step];
    const option = step && loopStepOptions(s, step).find((o) => o.id === id);
    if (!option)
      return { ...out, error: out.error || "此时此地做不了这一步" };
    out.option = option;
    out.months = option.months;
    out.cost = { ...(option.cost ?? {}) };
    if (work.step + 1 === def.steps.length && currentFatigue(s) + (option.strain ?? 0) < def.failedAt) {
      out.reward = { ...def.reward };
      if (option.lesson?.gain === "herbs") out.reward.herbs = (out.reward.herbs ?? 0) + option.lesson.amount;
    }
    out.error ||= workable(def, s);
  }
  out.error ||= quoteSettlement(s, out.cost, out.reward).error;
  return out;
}

export function runShortLoop(
  input: State,
  action: ShortLoopAction,
  id: string,
  tick: (s: State) => State,
): State {
  if (!id || input.seen.includes(id)) return input;
  const q = shortLoopQuote(input, action);
  if (q.error) return input;
  let s = structuredClone(input);
  // Months spent away from an open job heal its pressure too. Settle before
  // the action's own months pass, then use the settled value for failure,
  // continuation and hand-back alike.
  if (s.shortLoops.work) {
    const strain = currentFatigue(s);
    s.shortLoops.work.strain = strain;
    s.shortLoops.fatigue = strain;
    s.shortLoops.fatigueAt = s.month;
  }
  const elapsed = advanceMonths(s, q.months, {
    tick,
    interrupt: activityInterruption,
  });
  s = elapsed.state;
  const note = (text: string) => {
    s.shortLoops.last = text;
    s.log.unshift({ month: s.month, kind: "story", text });
    s.log = s.log.slice(0, 180);
    s.seen = [...input.seen, id].slice(-512);
    return s;
  };
  if (elapsed.stopped && q.months > 0) {
    const w = s.shortLoops.work;
    if (w) {
      w.strain = Math.max(0, w.strain - elapsed.elapsed);
      s.shortLoops.fatigue = w.strain;
      s.shortLoops.fatigueAt = s.month;
    }
    return note("活计被眼前的事打断：年月已记入寿元，这单仍等你回来续做。");
  }
  if (settleResources(s, q.cost).error) return input;
  const loop = s.shortLoops;
  if (action === "leave") {
    if (loop.work) {
      loop.fatigue = loop.work.strain;
      loop.fatigueAt = s.month;
    }
    loop.work = null;
    return note("你把没做完的活计交还回去，不领工钱，日后还可再来。");
  }
  const def = q.def!;
  if (action.startsWith("accept:")) {
    const fatigue = currentFatigue(s);
    loop.fatigue = fatigue;
    loop.fatigueAt = s.month;
    loop.work = { def: def.id, step: 0, strain: fatigue };
    return note(def.brief);
  }
  const work = loop.work!;
  const option = q.option!;
  work.strain += option.strain ?? 0;
  if (work.strain >= def.failedAt) {
    loop.work = null;
    loop.fatigue = Math.max(
      0,
      Math.min(SHORT_LOOP_FATIGUE_MAX, work.strain - elapsed.elapsed),
    );
    loop.fatigueAt = s.month;
    if (def.injuryOnFail) s.injury = Math.min(6, s.injury + 1);
    return note((option.failure ?? "") + def.failed + (def.injuryOnFail ? " 伤势+1。" : ""));
  }
  work.strain = Math.max(0, work.strain - elapsed.elapsed);
  loop.fatigue = work.strain;
  loop.fatigueAt = s.month;
  work.step += 1;
  if (work.step < def.steps.length) return note(option.line);
  if (settleResources(s, {}, q.reward).error) return input;
  const lesson = option.lesson;
  if (lesson && lesson.gain !== "herbs") s[lesson.gain] += lesson.amount;
  let studyResult = "";
  if (def.bonus?.study) {
    const beforeStudy = s.study;
    s.study = Math.min(SHORT_LOOP_STUDY_MAX, s.study + def.bonus.study);
    const gained = s.study - beforeStudy;
    studyResult = gained > 0
      ? `你对药性字句又熟了一层。心得 +${gained}。`
      : "心得已满，本次未增加心得。";
  }
  loop.completed[def.id] = Math.min(1e9, (loop.completed[def.id] ?? 0) + 1);
  loop.availableAt[def.id] = s.month + def.cooldown;
  loop.work = null;
  return note(lesson
    ? option.line + lesson.benefit + "。车把式递过工钱和竹签：“山口也有三道短线，草一低，就贴内弯走。”"
    : def.done + studyResult);
}
