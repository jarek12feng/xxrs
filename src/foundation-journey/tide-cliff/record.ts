import { adultAgeMonths } from "../../hero-age";
import { learnedSkill, skillKeys, type GateSkill } from "./preparation";
import type { State } from "../../world";

export type TideChoice = "rope" | "he" | "scroll";
export type CliffMove =
  | "thread"
  | "print"
  | "wait"
  | "race"
  | "probe"
  | "ledger"
  | "rubbing"
  | "upper"
  | "lower"
  | "amendSeal"
  | "pass"
  | "tamper"
  | "ebb"
  | "rise"
  | TideChoice
  | "returnMap"
  | "reprint"
  | "silence";
export interface Cliff {
  token?: "thread" | "print";
  word?: "wait" | "race";
  rival?: "fair" | "player" | "rival";
  ledger?: true;
  rubbing?: true;
  spring?: true;
  entry?: "amendSeal" | "pass" | "tamper";
  gate?: "ebb" | "rise";
  skill?: GateSkill;
  held?: true;
  turns?: TideChoice[];
  end?: "returnMap" | "reprint" | "silence";
}
export function dispute(s: State) {
  const p = s.secretPact;
  return p.settled || p.aggressor === "none" ? "fair" : p.aggressor;
}
export const flow = (s: State) =>
  s.foundationJourney.heroine.map === "public" ? "ebb" : "rise";
export const vein = (s: State) =>
  s.foundationJourney.heroine.route === "snow" ? "upper" : "lower";
export const beats = (c: Cliff) => (c.held ? 3 : 2);
export const exhausted = (c: Cliff) => c.turns?.length === beats(c);
export const rescued = (c: Cliff) => c.turns?.includes("rope") ?? false;
export const kept = (c: Cliff) =>
  c.word !== "wait" || !c.turns || c.turns[0] === "rope";
// A broken promise and a second decision to let go are distinct steps.
export function breaches(c: Cliff) {
  const faults: string[] = [];
  if (c.rival === "player") faults.push("照玄先毁了约");
  if (c.entry === "tamper") faults.push("剪了我的印");
  if (!kept(c)) faults.push("答应先接绳却没来");
  if (exhausted(c) && !rescued(c)) faults.push("到潮头过了也没接绳");
  return faults;
}
export const estranged = (c: Cliff) => breaches(c).length >= 2;
export function parting(s: State) {
  const c = s.foundationJourney?.cliff;
  return !!c?.end && (c.end === "silence" || estranged(c));
}
export function trialPending(s: State) {
  const q = s.foundationJourney,
    c = q?.cliff;
  return !!c && !!(c.entry || c.word) && !c.end;
}
export function romanceDelay(s: State) {
  const q = s.foundationJourney;
  if (s.social.gender !== "male" || s.social.bonded || !q?.reunion) return "";
  if (s.ties?.choice==="release")return "约书已还，曾经的心意留作旧事。";
  if (s.social.answers?.pledge === "friends")
    return "你们约好此生只作同道。仍可结伴出行。";
  if (parting(s)) return q.cliff?.end === "silence"
    ? "底稿已焚。往后只作同道，仍可一道勘路。"
    : "副图已经重印。她收起了船票，往后只作同道。";
  if (q.rescue < 4 && s.social.scene?.kind !== "pledge")
    return "她还没有应下这桩心意。先与她一道走完古道，平安归来。";
  if (trialPending(s))
    return "断潮崖的旧图还没交还。回听松行前居或云外古道，和她把那一页摊开。";
  return "";
}
export function cliffFightAvailable(s: State) {
  const q = s.foundationJourney;
  return (
    s.realm === 1 &&
    q.location === "frontier" &&
    q.rescue === 3 &&
    !!q.cliff?.entry &&
    s.secretPact.site === "away" &&
    !q.won.includes("sluice")
  );
}
export function cliffDebt(s: State) {
  const c = s.foundationJourney.cliff;
  return !!c && breaches(c).length > 0;
}
export function validCliff(s: State) {
  const q = s.foundationJourney,
    c = q.cliff,
    won = q.won.includes("sluice");
  if (!Object.hasOwn(q, "cliff")) return !won && q.duel?.id !== "sluice";
  if (
    !c ||
    typeof c !== "object" ||
    Array.isArray(c) ||
    !Object.keys(c).length ||
    s.realm < 1 ||
    s.social?.gender !== "male" ||
    !s.social.met ||
    s.age < adultAgeMonths ||
    !q.heroine ||
    q.heroine.meeting === "none"
  )
    return false;
  const allowed: Record<Exclude<keyof Cliff, "turns">, readonly unknown[]> = {
    token: ["thread", "print"],
    word: ["wait", "race"],
    rival: ["player", "rival", "fair"],
    ledger: [true],
    rubbing: [true],
    spring: [true],
    entry: ["amendSeal", "pass", "tamper"],
    gate: ["ebb", "rise"],
    skill: skillKeys,
    held: [true],
    end: ["returnMap", "reprint", "silence"],
  };
  for (const k of Object.keys(c) as (keyof Cliff)[]) {
    if (k === "turns") {
      if (!Array.isArray(c.turns) || !c.turns.length) return false;
      continue;
    }
    if (!Object.hasOwn(allowed, k) || !allowed[k].includes(c[k])) return false;
  }
  if (c.token && q.heroine.purpose === "none") return false;
  if (!q.reunion && Object.keys(c).some((k) => k !== "token")) return false;
  if (c.rival) {
    if (
      !s.secretPact ||
      s.secretPact.trial !== "complete" ||
      (c.rival === "fair"
        ? dispute(s) !== "fair"
        : s.secretPact.aggressor !== c.rival) ||
      !(c.ledger || c.rubbing)
    )
      return false;
  } else if (c.ledger || c.rubbing || c.entry) return false;
  if (
    (c.spring && !c.ledger) ||
    (c.entry === "amendSeal" && !(c.ledger && c.rubbing))
  )
    return false;
  if (
    q.duel?.id === "sluice" &&
    (!cliffFightAvailable(s) || q.duel.ruleset !== 2)
  )
    return false;
  if (
    (won && (!c.entry || q.rescue < 3 || !q.won.includes("frontier"))) ||
    (!won && (c.gate || c.turns))
  )
    return false;
  if (
    !!c.held !==
    !!(c.gate && c.gate === flow(s) && c.entry === "amendSeal" && c.spring)
  )
    return false;
  if (
    c.skill &&
    (!won || c.entry !== "amendSeal" || !c.spring || !learnedSkill(s, c.skill))
  )
    return false;
  if (c.gate && !c.skill) return false;
  const t = c.turns ?? [];
  if (
    t.length > beats(c) ||
    new Set(t).size !== t.length ||
    t.some((x) => !["rope", "he", "scroll"].includes(x))
  )
    return false;
  if (won && q.rescue === 4 && !exhausted(c)) return false;
  if (c.end && (q.rescue !== 4 || !(c.word || c.entry))) return false;
  if (
    c.end &&
    ((c.end === "returnMap") === cliffDebt(s) ||
      (parting(s) && s.social.bonded))
  )
    return false;
  return !(
    trialPending(s) &&
    (s.social.bonded ||
      s.social.answers?.pledge === "friends" ||
      s.social.scene?.kind === "pledge")
  );
}
