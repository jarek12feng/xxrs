import { adultAgeMonths } from "../hero-age";
import { withinPeerYears } from "./peer-dates";
import { peiExchange } from "./flag-rivals";
import type { State } from "../world";
import type { Stance, rivals } from "../social";

export interface EscortFlag {
  opened: number;
  won: number | null;
}

const practiceMonths = 6;
export const flagMonths = 12;

export function hasFlagRecord(s: State) {
  return Object.hasOwn(s.social?.arena ?? {}, "flag");
}

export function validFlag(s: State) {
  if (!hasFlagRecord(s)) return true;
  const a = s.social.arena, f = a.flag;
  if (Number(s.version) < 109 || !f || !Number.isSafeInteger(f.opened) ||
      f.opened < 0 || f.opened > s.month || s.age - (s.month - f.opened) < adultAgeMonths ||
      !a.scouted.includes(0) || (!s.realm && s.qi < 120)) return false;
  return a.wins === 0 ? f.won === null :
    f.won !== null && Number.isSafeInteger(f.won) && f.won > f.opened && f.won <= s.month;
}

export function canTakeFlag(s: State) {
  const a = s.social.arena;
  return s.status === "alive" && !s.pending && !s.social.scene && !a.flag && !a.duel &&
    s.realm === 0 && s.age >= adultAgeMonths && s.qi >= 120 && !s.qiJourney.node && !s.qiJourney.essence && s.qiJourney.gates < 2 && !a.wins;
}

export function flagStep(s: State) {
  const f = s.social.arena.flag;
  if (!f || f.won === null) return;
  return f.won <= f.opened + flagMonths ? "brace" : "wheel";
}

export function flagResult(s: State) {
  if (!withinPeerYears(s)) {
    if (flagStep(s) === "brace") return "药队旧簿上，头旗旁记着你的名字。药谷与内府可用磐石步。";
    if (flagStep(s) === "wheel") return "旧簿记着巩砚领过头旗。看清留影绕车辙的半步，药谷与内府可用横辙步。";
  }
  switch (flagStep(s)) {
    case "brace": return "巩砚把头旗按进你手里。「头车交给你。脚跟抵住这道辙，水再急也冲不动。」药谷与内府可用磐石步。";
    case "wheel": return "巩砚解开绑腿，指了指两道浅印。「那趟我领了头旗。你刚才绕过我的这半步，过水也使得。」药谷与内府可用横辙步。";
    default: return "";
  }
}

// Registration takes a month. During a duel time is frozen at the arrival date.
export function flagRace(s: State) {
  const f = s.social.arena.flag;
  if (!f || f.won !== null) return;
  const deadline = f.opened + flagMonths;
  const arrival = s.month + (s.social.arena.duel ? 0 : 1);
  return {
    deadline,
    trained: arrival >= f.opened + practiceMonths,
    missed: arrival > deadline,
    remaining: Math.max(0, deadline - s.month),
  };
}

const secondBout: Stance[] = ["endure", "discern", "break"];
const crossStep: Stance[] = ["endure", "break", "discern"];
const returnStep: Stance[] = ["discern", "endure", "break"];

export function arenaOpponent(s: State, rival: typeof rivals[number]) {
  const step = flagStep(s);
  if (rival.stage === 1 && step) return { ...rival, ...peiExchange(step, s.social.arena.duel) };
  const race = flagRace(s);
  if (rival.stage !== 0 || !race) return rival;
  // Before the first win all recorded losses (including concessions) belong to Gong.
  if (!race.trained) return s.social.arena.losses ? {
    ...rival, style: "抢辙回身", pattern: secondBout,
    opening: "上回咱俩比过了，今儿让我先出辙！",
    story: "巩砚擦去脚边半道车辙，踩过缺口抢身撞来。肩影一分为二，再合拢时，他又站回了原处。",
  } : rival;
  if (race.missed) return {
    ...rival, stage: 1, style: "回车换影", pattern: returnStep,
    opening: "上趟我扛的头旗。过了药谷，脚下多学了半步。你瞧仔细了。",
    story: "巩砚在辙边留下两道脚印，影子还在原地，肩头已向前撞去。撞过这一下，他又把中路封死了。",
  };
  return {
    ...rival, style: "横辙抢步", pattern: crossStep,
    opening: "这半年我把车辙挪窄了。再试试，可还推得动我？",
    story: "巩砚起步便抢出车辙，随后收肩站死中路。再抬脚时，石粉里竟留着两重影子。",
  };
}

export function flagOwner(s: State) {
  const step = flagStep(s);
  if (step === "brace") return "player";
  if (step === "wheel" || flagRace(s)?.missed) return "gong";
}

export function flagNotice(s: State) {
  const race = flagRace(s);
  if (race?.missed && !withinPeerYears(s)) return "已错过头旗。试剑石上还留着巩砚当年的回车换影。";
  if (!race) return !canTakeFlag(s) ? "" : withinPeerYears(s)
    ? "巩砚在试剑台挂了一面药车头旗。"
    : "试剑石旁挂着一面药车头旗。石上还留着巩砚当年的步法。";
  if (race.missed) return "头旗已归巩砚。他押车归来，练成了回车换影。";
  if (s.social.arena.duel) return "药车头旗 · 本场争旗";
  if (race.remaining === 1) return "最后一次登台争旗的机会，赴擂用一月。";
  return `药车头旗 · 还剩 ${race.remaining} 月（含赴擂一月）`;
}
