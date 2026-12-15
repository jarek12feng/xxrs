import {closedBridge,detourCost} from "../fourth/consequence";
import type { State } from "../../world";
import type { NascentJourney } from "../state";
import { cause } from "../ruan/record";

export type Decision = "cleared" | "limited" | "penitent" | "barred";
export type Prize = "cord" | "herbs" | "both";
export interface Hearing {
  opened: number;
  su?: "record" | "testify";
  imprint?: "trace" | "paste";
  decision?: Decision;
  decided?: number;
  served?: "medicine" | "labor";
  repaired?: number;
  lock?: "frozen" | "open";
  prize?: Prize;
  taken?: number;
}
const court = {
  callRuan: "请阮芷陈述",
  callSu: "请苏婉宁出证",
  sealProof: "合验北台印痕",
  issueRuling: "请两宗落印",
  offerRemedy: "交药补偿",
  workRemedy: "替渡工补索",
} as const;
const vault = {
  drawEast: "引东槽",
  drawWest: "引西槽",
  thawProof: "循苏婉宁的水纹破冰",
  thawHerb: "药汁化霜",
  thawTime: "等炉火回温",
  weaveCord: "取丝编副索",
  pickHerbs: "移栽星草",
  splitCurrent: "分念双引",
} as const;
export const labels = { ...court, ...vault };
export type HearingMove = keyof typeof labels;
export const isHearing = (k: string): k is HearingMove =>
  Object.hasOwn(labels, k);
export const hearingSites = Object.fromEntries(
  Object.keys(labels).map((k) => [
    k,
    [Object.hasOwn(court, k) ? "ferry" : "furnace"],
  ]),
) as Record<HearingMove, ["ferry" | "furnace"]>;
export function judgment(s: State): Decision {
  const { ruan, hearing: h } = s.nascentJourney;
  if (cause(s) === "betray")
    return ruan?.end === "admit" ? "penitent" : "barred";
  return h?.su || h?.imprint || ruan?.end === "ally" ? "cleared" : "limited";
}
export function owes(h?: Hearing) {
  return (h?.decision === "penitent" || h?.decision === "barred") && !h.served;
}
export function pass(h?: Hearing) {
  if (!h?.decision || owes(h)) return;
  return h.decision === "cleared" ? "inner" : "outer";
}
export const remedyMonths = (decision?: Decision) =>
  decision === "barred" ? 2 : 1;
export const cordRate = (h?: Hearing) => (pass(h) === "inner" ? 16 : 24);
export const herbCount = (h?: Hearing) => (pass(h) === "inner" ? 4 : 2);
export function cordCost(j: NascentJourney) {
  if(closedBridge(j.fourth))return detourCost;
  const h = j.hearing;
  return h?.prize === "cord" || h?.prize === "both" ? cordRate(h) : 32;
}
export function hasHearing(s: State) {
  return Object.hasOwn(s.nascentJourney ?? {}, "hearing");
}
const keys: (keyof Hearing)[] = [
  "opened",
  "su",
  "imprint",
  "decision",
  "decided",
  "served",
  "repaired",
  "lock",
  "prize",
  "taken",
];
export function validHearing(j: NascentJourney, s?: State, found = false) {
  if (!Object.hasOwn(j, "hearing")) return true;
  const h = j.hearing,
    r = j.ruan;
  if (
    !s ||
    !r?.end ||
    !h ||
    typeof h !== "object" ||
    Array.isArray(h) ||
    Object.entries(h).some(
      ([k, v]) => !keys.includes(k as keyof Hearing) || v === undefined,
    )
  )
    return false;
  const date = (n: number | undefined, since: number) =>
    n !== undefined && Number.isSafeInteger(n) && n >= since && n <= s.month;
  if (!date(h.opened, r.decided!)) return false;
  if (
    h.su !== undefined &&
    (s.ties?.loss?.heard === undefined ||
      h.su !== s.ties.loss.proof ||
      (h.decided !== undefined && h.decided < s.ties.loss.heard))
  )
    return false;
  if (
    h.imprint !== undefined &&
    (h.imprint !== (r.trace ? "trace" : "paste") ||
      r.end === "ally" ||
      cause(s) === "betray")
  )
    return false;
  if (h.decision === undefined)
    return (
      h.decided === undefined &&
      h.served === undefined &&
      h.repaired === undefined &&
      h.lock === undefined &&
      h.prize === undefined &&
      h.taken === undefined
    );
  if (!date(h.decided, h.opened) || h.decision !== judgment(s)) return false;
  if (h.served !== undefined) {
    if (h.decision !== "penitent" && h.decision !== "barred") return false;
    if (h.served !== "medicine" && h.served !== "labor") return false;
    if (
      !date(
        h.repaired,
        h.decided! + (h.served === "labor" ? remedyMonths(h.decision) : 0),
      )
    )
      return false;
  } else if (h.repaired !== undefined) return false;
  if (
    h.lock !== undefined &&
    (!found || !pass(h) || !["frozen", "open"].includes(h.lock))
  )
    return false;
  if (h.prize === undefined) return h.taken === undefined;
  return (
    h.lock === "open" &&
    date(h.taken, h.repaired ?? h.decided!) &&
    (h.prize === "herbs" ||
      h.prize === "cord" ||
      (h.prize === "both" &&
        pass(h) === "inner" &&
        s.spirit?.manual === "learned"))
  );
}
