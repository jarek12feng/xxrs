import type { State } from "../world";
import { freshCovenant } from "../nascent-soul/covenant";
import { activityInterruption } from "../scene-activity";
import { companionPresent } from "../friend-journey/presence";
import { atPlatform } from "../conclave/old-debt/record";
import {
  earlyTide,
  eligible,
  ended,
  married,
  unbound,
  type TieAction,
} from "./record";
import { receipt } from "./story";

export function tieMoves(s: State): TieAction[] {
  if (!eligible(s)) return [];
  const t = s.ties,
    v = t?.voyage,
    l = t?.loss,
    n = s.nascentSoul;
  if (l) {
    if (l.heard === undefined) return ["deliver"];
    if (!l.proof) return ["record", "testify"];
    if (l.deed) return [];
    return l.cause === "betray" ? ["returnSeal"] : ["escort", "returnSeal"];
  }
  const out: TieAction[] = [];
  if (
    s.social.bonded &&
    companionPresent(s) &&
    !unbound(s) &&
    s.foundationJourney.bond !== "covenant" &&
    ["none", "solitary", "deferred"].includes(n.ceremony)
  ) {
    if (!t?.choice) out.push("wait");
    out.push("apart", "release");
  }
  if (v && !v.gift && !v.route) out.push("sendMap", "sendBoat");
  if (ended(s) && s.realm <= 2 && !t?.focus && !n.trialWon) out.push("listen");
  if (t?.focus === "listen") return ["steady", "follow", "withdrawMind"];
  if (married(s) && atPlatform(s) && s.conclave.rival?.answer === "refuse") {
    if (!t?.clash) out.push("defend", "challenge");
    else if (t.clash === "challenge") out.push("mercy", "betray");
  }
  return out;
}
export function tieCost(s: State, a: TieAction) {
  if (a === "sendBoat") return 3;
  if (a === "escort") return 2;
  if (a === "listen") return s.sense >= 18 ? 0 : 1;
  return 0;
}
export function tieError(s: State, a: TieAction) {
  if (!tieMoves(s).includes(a)) return "眼下没有这项约定";
  const stop = activityInterruption(s);
  if (stop) return stop;
  if (
    s.ascension ||
    s.sectContest.stage === "entered" ||
    s.nascentSoul.trial ||
    s.nascentSoul.attempt ||
    s.nascentSoul.thunder.battle ||
    (s.realm === 3 && !s.nascentSoul.emerged)
  )
    return "先结束眼前的试炼或出关";
  const need = tieCost(s, a) - s.herbs;
  return need > 0 ? "还需灵草 " + need : "";
}
export function runTie(input: State, a: TieAction, id: string) {
  if (!id || input.seen.includes(id) || tieError(input, a)) return input;
  const s = structuredClone(input),
    t = (s.ties ??= {});
  s.herbs -= tieCost(s, a);
  switch (a) {
    case "wait":
    case "apart":
    case "release":
      t.choice = a;
      t.decided = s.month;
      if (a !== "wait") {
        s.foundationJourney.bond = "none";
        s.nascentSoul.covenant = freshCovenant();
      }
      if (a === "release") s.social.bonded = false;
      break;
    case "sendMap":
    case "sendBoat":
      t.voyage!.gift = a;
      break;
    case "listen":
      t.focus = "listen";
      break;
    case "withdrawMind":
      delete t.focus;
      break;
    case "steady":
    case "follow":
      if ((a === "steady") === earlyTide(s)) t.focus = "learned";
      else delete t.focus;
      break;
    case "defend":
    case "challenge":
    case "mercy":
    case "betray":
      t.clash = a;
      break;
    case "deliver":
      t.loss!.heard = s.month;
      break;
    case "testify":
    case "record":
      t.loss!.proof = a;
      break;
    case "escort":
    case "returnSeal":
      t.loss!.deed = a;
      break;
  }
  if (!Object.keys(t).length) delete s.ties;
  s.log.unshift({ month: s.month, kind: "story", text: receipt(s, a) });
  s.log = s.log.slice(0, 180);
  s.seen = [...s.seen, id].slice(-512);
  return s;
}
