import { adultAgeMonths } from "../../hero-age";
import { companionPresent, suNewsPastLimit } from "../../friend-journey/presence";
import type { State } from "../../world";
import { activityInterruption } from "../../scene-activity";
import {
  cliffDebt,
  dispute,
  exhausted,
  flow,
  vein,
  type Cliff,
  type CliffMove,
} from "./record";
import { gateSkill } from "./preparation";
import { receipt } from "./story";

export function cliffPlace(s: State) {
  const q = s.foundationJourney,
    c = q.cliff;
  if (
    s.social.gender !== "male" ||
    s.age < adultAgeMonths ||
    suNewsPastLimit(s) ||
    !s.social.met ||
    !q.heroine ||
    q.heroine.meeting === "none" ||
    (s.social.bonded && !c?.end) ||
    s.secretPact.site !== "away" ||
    s.outerSea.location !== "home" ||
    q.duel
  )
    return;
  if (
    q.rescue === 4 && companionPresent(s) &&
    (c?.word || c?.entry) &&
    ["frontier", "home"].includes(q.location)
  )
    return "return";
  if (s.realm !== 1) return;
  if (!q.reunion) {
    if (
      q.whereabouts === "home" &&
      q.heroine.purpose !== "none" &&
      ((q.location === "ferry" && q.ferry <= 1) ||
        (q.location === "home" && q.heroine.map !== "none"))
    )
      return "early";
    return;
  }
  if (q.location === "home" && !q.rescue && !q.heroine.expedition)
    return "window";
  if (
    q.location !== "frontier" ||
    q.rescue === 4 ||
    s.secretPact.trial !== "complete"
  )
    return;
  return q.won.includes("sluice") ? "flood" : "trace";
}
export function cliffLabel(s: State) {
  const c = s.foundationJourney.cliff;
  switch (cliffPlace(s)) {
    case "early":
      return c?.token ? "苏婉宁 · 旧物" : "苏婉宁 · 尺绳的另一头";
    case "window":
      return "窗下 · 谁送来的青玉盘";
    case "trace":
      return c?.entry ? "断潮崖 · 守闸石傀" : "断潮崖 · 失踪的药引";
    case "flood":
      return exhausted(c!) ? "断潮崖 · 回看潮痕" : "断潮崖 · 水要涨了";
    case "return":
      return c?.end ? "旧图 · 两人的归处" : "苏婉宁 · 归还副图";
  }
}
export const jointCost = (c: Cliff) => (c.held ? 0 : c.token ? 3 : 4);
export function herbsFor(s: State, a: CliffMove) {
  if (a === "pass" || a === "probe") return 2;
  if (a === "reprint") return 4;
  const c = s.foundationJourney.cliff;
  if (
    c?.turns &&
    ((a === "rope" && c.turns.includes("scroll")) ||
      (a === "scroll" && c.turns.includes("rope")))
  )
    return jointCost(c);
  return 0;
}
export function cliffMoves(s: State): CliffMove[] {
  const c = s.foundationJourney.cliff ?? {};
  switch (cliffPlace(s)) {
    case "early":
      return c.token ? [] : ["thread", "print"];
    case "window":
      return c.word ? [] : ["wait", "race"];
    case "trace": {
      if (c.entry) return [];
      const out: CliffMove[] = [];
      if (!c.ledger && !c.rubbing && (gateSkill(s) || s.foundationJourney.won.includes("moon"))) out.push("probe");
      if (!c.rubbing) out.push("rubbing");
      if (!c.ledger) out.push("ledger");
      else if (!c.spring) out.push("upper", "lower");
      if (c.ledger && c.rubbing) out.push("amendSeal");
      if (c.rival) out.push("pass", "tamper");
      return out;
    }
    case "flood": {
      if (exhausted(c)) return [];
      const out: CliffMove[] = [];
      if (!c.turns && !c.gate && c.skill) out.push("ebb", "rise");
      for (const a of ["rope", "he", "scroll"] as const)
        if (!c.turns?.includes(a)) out.push(a);
      return out;
    }
    case "return":
      return c.end ? [] : cliffDebt(s) ? ["reprint", "silence"] : ["returnMap"];
    default:
      return [];
  }
}
export function cliffError(s: State, a: CliffMove) {
  const cost = herbsFor(s, a);
  return (
    activityInterruption(s) ||
    (s.ascension || s.sectContest.stage === "entered"
      ? "先了结眼前行功或大比"
      : !cliffMoves(s).includes(a)
        ? "此刻不能再动这一处"
        : s.herbs < cost
          ? "还缺灵草 " + (cost - s.herbs)
          : "")
  );
}
export function runCliff(input: State, a: CliffMove, id: string) {
  if (!id || input.seen.includes(id) || cliffError(input, a)) return input;
  const s = structuredClone(input),
    q = s.foundationJourney,
    c: Cliff = (q.cliff ??= {});
  s.herbs -= herbsFor(input, a);
  switch (a) {
    case "thread":
    case "print":
      c.token = a;
      break;
    case "wait":
    case "race":
      c.word = a;
      break;
    case "probe":
      c.rival = dispute(s);
      c.ledger = c.rubbing = c.spring = true;
      break;
    case "ledger":
    case "rubbing":
      c.rival ??= dispute(s);
      c[a] = true;
      break;
    case "upper":
    case "lower":
      if (a === vein(s)) c.spring = true;
      break;
    case "amendSeal":
    case "tamper":
    case "pass":
      c.entry = a;
      break;
    case "rise":
    case "ebb":
      c.gate = a;
      if (a === flow(s)) c.held = true;
      break;
    case "rope":
    case "he":
    case "scroll":
      (c.turns ??= []).push(a);
      break;
    case "returnMap":
    case "reprint":
    case "silence":
      c.end = a;
      break;
  }
  q.last = receipt(s, a);
  s.log.unshift({ kind: "story", month: s.month, text: q.last });
  s.log = s.log.slice(0, 180);
  s.seen = [...s.seen, id].slice(-512);
  return s;
}
