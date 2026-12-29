import { adultAgeMonths } from "../hero-age";
import { withdrew } from "../nascent-journey/fourth/consequence";
import { oathBroken, suGrief, suAbsentAtDuel } from "../nascent-journey/war/record";
import type { State } from "../world";
import { parting } from "../foundation-journey/tide-cliff/record";

export const courierMonths = 7; // Six months to leave seclusion, then one month to meet the next boat.
export type PromiseChoice = "wait" | "apart" | "release";
export type Passage = "school" | "crew" | "married";
export type Reckoning = "challenge" | "defend" | "mercy" | "betray";
export type Cause = "pact" | "defend" | "betray" | "storm";
export type TieAction =
  | PromiseChoice
  | "sendMap"
  | "sendBoat"
  | "listen"
  | "steady"
  | "follow"
  | "withdrawMind"
  | Reckoning
  | "record"
  | "testify"
  | "deliver"
  | "escort"
  | "returnSeal";
export interface Ties {
  choice?: PromiseChoice;
  decided?: number;
  voyage?: { start: number; gift?: "sendBoat" | "sendMap"; route?: Passage };
  focus?: "listen" | "learned";
  clash?: Reckoning;
  loss?: {
    at: number;
    cause: Cause;
    heard?: number;
    proof?: "record" | "testify";
    deed?: "escort" | "returnSeal";
  };
}
export function former(s: State) {
  return s.ties?.choice === "release";
}
export function unbound(s: State) {
  return s.ties?.choice === "apart";
}
export function ended(s: State) {
  return former(s) || s.social.answers?.pledge === "friends" || parting(s);
}
export function chartNight(s: State) {
  return s.social.gender === "male" && ended(s);
}
export const chartLines = [
  "雨里那段空阶，已有三拨人绕过了。",
  "还缺一张留在山脚，给夜里上山的人。",
];
export function eligible(s: State) {
  const q = s.foundationJourney;
  return (
    s.realm >= 1 &&
    s.social.gender === "male" &&
    s.social.met &&
    s.age >= adultAgeMonths &&
    q?.reunion &&
    q.rescue === 4 &&
    q.target === "companion" &&
    !!q.heroine?.expedition
  );
}
export const married = (s: State) => s.ties?.voyage?.route === "married";
// At the ferry she witnesses the duel. Only deaths on the northern platform need a courier.
// 北台和古渡都不改写当年的结契记录。新局只收公图，旧档已约好的同行照旧。
export const publicChartsOnly = (s: State) => s.nascentJourney?.war?.origin === "thunder" && married(s);
export const bereaved = (s: State) => suGrief(s) || s.ties?.loss?.heard !== undefined;
export const trained = (s: State) =>
  s.ties?.focus === "learned" && !s.social.bonded;
export const earlyTide = (s: State) =>
  s.foundationJourney.heroine.map === "public";
export function routeFor(s: State, v: NonNullable<Ties["voyage"]>): Passage {
  if (s.high) return Array.isArray(s.high.marks) && s.high.marks.includes("suHe") ? "married" : earlyTide(s) ? "crew" : "school";
  // The signed chart and the second boat are independent. Only use facts fixed before the voyage.
  const saved = s.foundationJourney.cliff?.turns?.includes("he");
  const kept =
    s.secretPact.aggressor !== "rival" ||
    saved ||
    s.foundationJourney.moon?.prize === "echo";
  const credit = earlyTide(s) || v.gift === "sendMap";
  if (!credit || s.secretPact.trial !== "complete") return "school";
  const crew =
    !!saved ||
    s.foundationJourney.moon?.prize === "echo" ||
    v.gift === "sendBoat" ||
    (v.gift === "sendMap" && s.foundationJourney.contact === "letters") ||
    s.secretPact.aggressor === "none";
  return kept && crew ? "married" : "crew";
}
export function pilotHelp(s: State) {
  const t = s.ties,
    l = t?.loss;
  if (!t?.voyage?.route) return "";
  if (l)
    return l.deed === "escort"
      ? l.proof === "testify"
        ? "阮芷带伤船先行"
        : "药船留下了侧岸水尺"
      : "";
  if (t.voyage.route === "school") return "学舍弟子先立测杆";
  if (t.voyage.route === "crew") return "两家船队各领一路";
  return "苏婉宁的双舟图已传到船队";
}
export function soloCrew(s: State) {
  const w = s.nascentJourney?.war;
  return s.realm === 3 && s.ties?.voyage?.route === "crew" &&
    (!!properCause(s) || (w?.origin === "thunder" && (!w.north || !!w.feud)));
}
export function tieTitle(s: State) {
  if (suGrief(s) && suAbsentAtDuel(s)) return "苏婉宁 · 近讯未至";
  if (suGrief(s)) return oathBroken(s) ? "苏婉宁 · 古渡绝交" : "苏婉宁 · 丧夫，公渡交班";
  const t = s.ties,
    l = t?.loss;
  if (l?.heard !== undefined) {
    if (!l.proof) return "苏婉宁 · 待核北台旧事";
    if (l.cause === "betray") return s.nascentJourney.hearing?.decision ? "苏婉宁 · 案结分舟" : "苏婉宁 · 交宗门公议";
    if (l.cause === "storm") return "苏婉宁 · 故人守丧";
    if (l.cause === "defend" && l.deed === "escort") return "苏婉宁 · 只托公事";
    return "苏婉宁 · 事毕分舟";
  }
  if (l) return "北台噩耗 · 尚未送达";
  const f=s.nascentJourney?.fourth;
  if(f&&withdrew(f)) return married(s)?"苏婉宁与贺崇 · 道侣，与你只托公事":f.tie==="beloved"?"苏婉宁 · 旧约仍在，护航牌已收回":"苏婉宁 · 只托公事";
  if (married(s)) return "苏婉宁与贺崇 · 道侣";
  if (soloCrew(s))
    return "苏婉宁 · 自领勘船";
  if (t?.voyage?.route === "school") return "苏婉宁 · 测潮学舍";
  if (t?.voyage?.route === "crew") return "苏婉宁与贺崇 · 同船勘路";
  if (t?.voyage) return "苏婉宁 · 出海勘路";
  if (former(s)) return "旧情已别";
  if (unbound(s)) return "相许 · 各修其道";
  if (s.social.gender === "male" && s.foundationJourney.bond !== "covenant" &&
      (s.nascentSoul.ceremony === "deferred" ||
        (t?.choice === "wait" && ["none", "solitary"].includes(s.nascentSoul.ceremony))))
    return "相许 · 暂缓结契";
  return "";
}
export function properCause(s: State): Cause | undefined {
  if (s.conclave.rival?.answer === "intercept") return "betray";
  if (s.conclave.rival?.answer === "contest") return "pact";
  const c = s.ties?.clash;
  if (c === "defend" || c === "betray") return c;
}

export function contactBoundary(s: State) {
  if (suGrief(s) && suAbsentAtDuel(s)) return "贺崇战死在北台。渡房只存着当年的双舟图，未收到苏婉宁的回信。";
  if (suGrief(s))
    return oathBroken(s)
      ? "古渡阵起，贺崇身亡。她退回了你的护航牌。往后只经渡工交接。"
      : "你撤阵应战，贺崇死在古渡。她谢绝私信，公船缺人时仍肯让你护船。";
  const f=s.nascentJourney?.fourth;
  if(withdrew(f))return "第四舟以后，她将护航牌收回，只由公岸交班。";
  if(f?.end&&f.tie!=="absent")return "她在回星墟留了白标。换眼失误时，归索最多挽回 10 刻。";
  const l = s.ties?.loss;
  if (!l || l.heard === undefined) return "";
  if (!l.proof) return "她在等原簿或目击者的证词，暂不见私客。";
  const hearing=s.nascentJourney.hearing;
  if (l.cause === "betray" && hearing?.decision)
    return (hearing.served?"伤船的欠账已清，追雷一案仍记在两宗名册上。":"两宗已判你赔补伤船，澄渊宗扣下了渡牌。")+"她只收公船的消息，不再与你同舟。";
  if (l.cause === "betray" && s.nascentJourney.ruan?.end==="admit")
    return "阮芷将你签过名的供词送到了两宗。苏婉宁签收了副本，呈书未撤，仍只由公船交接。";
  if (l.cause === "pact" && s.nascentJourney.ruan?.end==="ally")
    return "阮芷与你合署了剑谱。苏婉宁退回船票，仍谢绝私信。可以各自护送伤者。";
  if (l.cause === "betray")
    return "撤印在先，追雷在后。两宗受理了她的呈书。往后由公船交接，不再同行。";
  if (l.cause === "pact")
    return "两人都签了生死帖。她收下遗物，谢绝私信。仍可各自护送伤者。";
  if (l.cause === "storm")
    return "两台缆绳早已分开。她独自守丧，只收公船的消息。";
  return l.deed === "escort"
    ? "她托你护送公船，允许在旧驿协作。私人约定不再恢复。"
    : "公簿证实贺崇先越界。她愿意听证词，尚不愿再同舟。";
}
/** Only an explicit parting or a public handoff changes how they address each other. */
export function formalSuExchange(s: State) {
  return former(s) || parting(s) || married(s) || bereaved(s) || withdrew(s.nascentJourney?.fourth);
}
export function privateEscort(s: State) {
  const f=s.nascentJourney?.fourth;
  if(withdrew(f))return false;
  const l = s.ties?.loss;
  return !bereaved(s) || (l?.cause === "defend" && l.deed === "escort");
}
