import { places, findingHere } from "../field-signs/places";
import { readSign } from "../field-signs/reading";
import type { Finding } from "../field-signs/signs";
import { quoteSettlement, settleResources } from "../economy";
import type { State } from "../world";

export const terraceHerbs = { herbs: 2 } as const;
export const traces = {
  ...places,
  moss: {
    action: "循长痕引一滴水",
    result: "水珠在石纹尽头逆行了三寸。你顺着它走了一遍，鞋面竟没沾水。记下了逆水步，遇到回水还可再试。",
  },
  mortar: {
    action: "借灯斜照石缝",
    result: "「若猛兽当面扑来，沉肩，让它撞上这一口气。」你照着石刻试了一回，灯焰被震得向外一偏。学会伏肩劲，能借扑势反震。",
  },
  listen: {
    action: "听水入定",
    result: "你把一呼一吸拖得和水声一般长。卷里读不通的那半行气诀，终于接上了。心得 +1。",
  },
  gather: {
    action: "循水翻开苔根",
    result: "沿着湿痕拨开一块碎瓦，两株灵草并生在瓦下。你把根留在土中。灵草 +2。",
  },
} as const;
export type Trace = keyof typeof traces;
export type TraceAction = `entry:${Trace}`;
export function isTraceAction(a: string): a is TraceAction {
  return a.startsWith("entry:") && Object.hasOwn(traces, a.slice(6));
}
export function validTraces(value: unknown) {
  return Array.isArray(value) && value.length > 0 && value.length <= Object.keys(traces).length - 1 &&
    value.every(k => typeof k === "string" && Object.hasOwn(traces, k)) &&
    new Set(value).size === value.length && !(value.includes("listen") && value.includes("gather"));
}
export function terraceOpportunity(s: State) {
  return !s.realm && s.status === "alive" && !s.pending && s.adventure.step === "done" &&
    !!s.journey.learning.book && s.qi >= 36 && !s.qiJourney.cultivation.work && !s.qiJourney.cultivation.middle &&
    !s.qiJourney.traces?.some(t => t === "listen" || t === "gather");
}
export function traceError(s: State, trace: Trace) {
  if (s.realm || s.qiJourney.traces?.includes(trace)) return "这道印记已经看过了";
  if (Object.hasOwn(places,trace)) return findingHere(s,trace as Finding) ? "" : "此处已经看不见那道痕迹";
  if (trace === "moss") return s.adventure.step === "forest" ? "" : "石纹在雾林里";
  if (trace === "mortar") return ["shrine", "home"].includes(s.adventure.step) ? "" : "灯灰在山祠里";
  if (!terraceOpportunity(s)) return "檐下已无水声";
  if (trace === "listen") return s.study >= 4 ? "心得已满" : "";
  return quoteSettlement(s, {}, terraceHerbs).error;
}
export function rememberTrace(s: State, trace: Trace) {
  (s.qiJourney.traces ??= []).push(trace);
}
export function takeTrace(s: State, trace: Trace, account?: string) {
  if (trace === "listen") s.study++;
  if (trace === "gather") settleResources(s, {}, terraceHerbs);
  rememberTrace(s, trace);
  const text = account ?? traces[trace].result + (Object.hasOwn(places,trace) ? readSign(s,trace as Finding) : "");
  s.log.unshift({ month: s.month, kind: "story", text });
  s.log = s.log.slice(0, 180);
  return text;
}
