import type { State } from "../world";
import { workshopLock } from "../workshop/rules";
import { qiNarrativeActive } from "../qi-journey/narrative";
import { pactActivity } from "../secret-pact/state";
import { controlCapacity, spiritReadiness, senseLimit, injureSpirit, restoreSpirit } from "./profile";
import { validSpiritData, type SpiritSource, type SpiritMove } from "./state";
import { spiritTrialContact, spiritTrialFailure } from "./trial-cues";
export type SpiritAction =
  | { kind: "enter"; source: SpiritSource; preparation: "self" | "herbs" }
  | { kind: "move"; move: SpiritMove }
  | { kind: "withdraw" | "study" | "refine" | "recover" };
export function spiritSite(s: State): SpiritSource | null {
  if (s.realm === 1 && s.foundationJourney.location === "ferry" && s.foundationJourney.won.includes("well")) return "well";
  if (s.realm === 2 && s.outerSea.location === "ferry" && s.conclave.location === "away" && s.conclave.depth === 2) return "tide";
  return null;
}
/** Shared exclusion; doesn't inspect this module's own trial. */
export function spiritInterruption(s: State): string {
  return workshopLock(s) || (s.ascension || s.nascentSoul.trial || s.nascentSoul.attempt || s.nascentSoul.thunder?.battle || s.lizhao.location !== "away" || qiNarrativeActive(s) || pactActivity(s.secretPact) || s.secretPact.site !== "away" || (s.treasures.auction?.entered && !s.treasures.auction.closed) ? "先处理当前行功、探索或拍卖" : "");
}
export function spiritQuote(s: State, a: SpiritAction) {
  let error = spiritInterruption(s), months = 0, herbs = 0;
  const p = s.spirit;
  if (!p) return { error: "神识记录尚未就绪", months, herbs };
  const need = (bad: boolean, text: string) => { if (bad && !error) error = text; };
  if (p.trial) need(!["move", "withdraw"].includes(a.kind), "先完成识海探阵或撤出");
  switch (a.kind) {
    case "enter": {
      need(!["well", "tide"].includes(a.source) || !["self", "herbs"].includes(a.preparation), "未知探阵准备");
      need(!!p.trial, "已在阵中");
      need(spiritSite(s) !== a.source, a.source === "well" ? "先击退沉井石偶，在无名渡内室探查" : "取得归潮深处拓本后，在外海古渡寻潮隙");
      need((a.source === "well" ? p.manual : p.jade) !== "none", "此处机缘已取得");
      need(p.trauma > 0, "先调息养神，恢复识海创伤");
      need(s.injury > 2, "先将伤势养至2以下或等于2");
      const threshold = a.source === "well" ? 12 : 24;
      need(a.preparation === "self" && spiritReadiness(s).effectiveSense < threshold, `自行探阵需神识${threshold}；也可备灵草4护神`);
      herbs = a.preparation === "herbs" ? 4 : 0;
      need(s.herbs < herbs, "护神需灵草4；也可凝神后自行探阵");
      months = a.source === "well" ? 3 : 6;
      break;
    }
    case "move": need(!p.trial || !["discern", "guard", "reach"].includes(a.move), "当前没有可应对的阵压"); break;
    case "withdraw": need(!p.trial, "当前未在识海探阵中"); break;
    case "study": need(p.manual !== "found", "先从沉井回声阵中取得分念诀残篇"); months = 3; break;
    case "refine": need(p.jade !== "found", "先在归潮拓本指引的潮隙中取得澄神玉髓"); months = 6; break;
    case "recover": need(!p.trauma, "识海无创伤，无需调息"); months = 3; break;
    default: error = "未知神识行动";
  }
  return { error, months, herbs };
}
export const spiritPressure = ["回声叠影", "逆潮冲识", "阵隙暂开", "逆潮冲识"] as const;
export function spiritTrialPreview(s: State, move: SpiritMove) {
  const t = s.spirit.trial;
  if (!t) return null;
  const p = spiritReadiness(s), surge = t.turn === 1 || t.turn === 3;
  const cost = move === "discern" ? 2 : move === "reach" ? 3 : 0;
  const progress = move === "discern" ? (t.turn === 0 ? 2 : 1) : move === "reach" ? 3 : surge ? 1 : 0;
  const rawLoss = move === "guard" ? 0 : move === "reach" ? (t.turn === 2 ? 1 : 4) : surge ? 3 : 1;
  const shortage = t.energy < cost;
  const main = s.journey.main;
  const practiced = main && s.growth.training[main];
  const cut = practiced && main === "blade" && move === "reach" && t.turn === 2;
  const rooted = practiced && main === "spring" && move === "guard" && surge;
  const observe = practiced && main === "breath" && move === "discern" && t.turn === 0;
  const loss = Math.max(0, rawLoss - p.resistance - (cut && !shortage ? 1 : 0)) + (shortage ? 4 : 0);
  const method = shortage ? "" : cut ? "剑意沿阵隙分开乱流。" : rooted ? "活根收回一缕余息。" : observe ? "分念看清重影，收回一缕余息。" : "";
  const recovery = (move === "guard" ? 2 : 0) + (!shortage && (rooted || observe) ? 1 : 0);
  const energyAfter = Math.min(12, Math.max(0, t.energy - cost) + recovery);
  return { method, pressure: spiritPressure[t.turn], cost, recovery, energyAfter, progress: shortage ? 0 : progress, loss, shortage };
}
export function runSpirit(input: State, a: SpiritAction, id: string, tick: (s: State) => State): State {
  if (!id || input.seen.includes(id)) return input;
  const quote = spiritQuote(input, a);
  if (quote.error) return input;
  let s = structuredClone(input);
  s.herbs -= quote.herbs;
  const record = (text: string) => {
    s.spirit.last = text;
    s.log.unshift({ month: s.month, kind: "story", text }); s.log = s.log.slice(0, 180);
  };
  for (let i = 0; i < quote.months; i++) {
    s = tick(s);
    if (s.status !== "alive" || s.pending || s.social.scene) {
      record("调息被眼前变故打断，本次准备的年月与药材已用去；尚未取得新成果，处理后可再来。");
      s.seen = [...s.seen, id].slice(-512); return s;
    }
  }
  const p = s.spirit;
  switch (a.kind) {
    case "enter":
      p.trial = { source: a.source, turn: 0, stability: Math.min(12, 8 + spiritReadiness(s).breakthroughBonus), energy: Math.min(12, 6 + Math.floor(spiritReadiness(s).effectiveSense / 12)), progress: 0 };
      record(a.source === "well" ? "你把归绳绕在腕上，手掌贴住井壁。石偶早已停下，掌心深处却还有三声轻响。" : "归潮拓本上的断线与古渡潮隙相合。一缕澄神玉髓伏在乱流之后：四轮内穿过六重纹路，护住心神才能取出；收念撤回不会丢失已有法门。");
      break;
    case "move": {
      const t = p.trial!, v = spiritTrialPreview(s, a.move)!;
      const contact = spiritTrialContact(t.source, t.turn, a.move, v.shortage);
      t.energy = v.energyAfter;
      t.stability = Math.max(0, t.stability - v.loss); t.progress += v.progress; t.turn++;
      record(`${contact}${v.method}辨开${v.progress}重，心神损耗${v.loss}，余${t.stability}，念力余${t.energy}，纹路${t.progress}/6。`);
      if (!t.stability || t.turn === 4) {
        if (t.stability > 0 && t.progress >= 6) {
          if (t.source === "well") p.manual = "found"; else p.jade = "found";
          record(t.source === "well" ? "回声归于一线，你亲手取出分念诀残篇。研修三月可拓展神识上限6，并增神识3；再试运沉井主法时，这番护神功夫会稳住逆流。" : "你护住最后一缕神念，将澄神玉髓收入玉匣。炼化半年可永久拓展神识上限6、增加神识6；圆满考验与凝婴时可抵御识海回震。");
        } else {
          injureSpirit(s);
          record(contact + spiritTrialFailure(t.source, t.stability, t.progress));
        }
        p.trial = null;
      }
      break;
    }
    case "withdraw": p.trial = null; record("你收拢神念，循已探明的退路离开。未添创伤；已用的准备年月与药材不返还，之后仍可重试。"); break;
    case "study": {
      const previousSense = s.sense;
      const previousLimit = senseLimit(s.realm, p);
      const previousResistance = spiritReadiness(s).resistance;
      p.manual = "learned";
      const limit = senseLimit(s.realm, p);
      s.sense = Math.min(limit, previousSense + 3);
      record(`三月后，你合起残篇，一念听水，一念守息。水声停了，腕间的灵流仍走得稳。神识${previousSense}→${s.sense}，永久上限${previousLimit}→${limit}，护神抗性${previousResistance}→${spiritReadiness(s).resistance}。`);
      break;
    }
    case "refine": {
      const previousSense = s.sense;
      const previousLimit = senseLimit(s.realm, p);
      const previousResistance = spiritReadiness(s).resistance;
      p.jade = "refined";
      const limit = senseLimit(s.realm, p);
      s.sense = Math.min(limit, previousSense + 6);
      const resistance = spiritReadiness(s).resistance;
      const ward = previousResistance === resistance ? `护神抗性仍为${resistance}` : `护神抗性${previousResistance}→${resistance}`;
      record(`半年炼化，澄神玉髓融入识海。神识${previousSense}→${s.sense}，永久上限${previousLimit}→${limit}。御器容量${controlCapacity(previousSense)}→${controlCapacity(s.sense)}，${ward}。`);
      break;
    }
    case "recover": restoreSpirit(s, 1); record("你在安全处调息三月，识海创伤减1。永久神识与已修法门丝毫未损。"); break;
  }
  s.seen = [...s.seen, id].slice(-512);
  return s;
}
export function validSpirit(s: State) {
  const p = s.spirit;
  if (!validSpiritData(p)) return false;
  if (p.manual !== "none" && (s.realm < 1 || !s.foundationJourney.won.includes("well"))) return false;
  if (p.jade !== "none") {
    const marks = s.high?.marks;
    const fromPalace = Array.isArray(marks) && marks.includes("frostPage") &&
      marks.includes("unsealed-undercurrent") && marks.includes(p.jade === "refined" ? "innerJade" : "heldJade");
    if (s.realm < 2 || (s.conclave.depth !== 2 && !fromPalace)) return false;
  }
  if (p.trial && (spiritSite(s) !== p.trial.source || spiritInterruption(s))) return false;
  return true;
}
