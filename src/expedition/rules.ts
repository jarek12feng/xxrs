import { escortRoute } from "./escort-route";
import { rememberWin } from "../field-signs/shadow-record";
import { roadPractice } from "../qi-cultivation/road-insight";
import {escortTellMove} from "./cargo";
import { validRival } from "../combat/rivals";
import { isChainArt } from "../combat";
import { grantTechnique } from "../techniques";
import type { CombatArt } from "../combat";
import type { State } from "../world";
import { expeditionIntermission } from "./progression";
import { departurePause, readArrayTag, escortStory, expeditionHerbReward, encounters, escortResponses, type Move } from "./content";
import { roadGuide } from "./road-guide";
import { expeditionArtContext, expeditionBattle, expeditionRound } from "./combat";
import { arrayCues } from "./array-cues";
import { gameArtError, readiness } from "../combat/game";
import { grantMarginReward } from "../battle-margin";
import { escortOpening, cargoBeat, cargoDelivery, type EscortCargo } from "./cargo";
import { arrayApproachFor, arrayApproaches, arrayRelicError, type ArrayApproach, type ArrayRelicAction } from "./array-current";
export interface Expedition {
  cargo?: EscortCargo;
  arrayApproach?: ArrayApproach;
  accepted: boolean;
  cleared: number;
  attempts: number;
  duel: import("../combat").BattleState & { hp: number; enemy: number; turn: number } | null;
  last: string;
  effect: "none" | "guard" | "strike" | "discern" | "hurt" | "win" | "loss";
}
export type ExpeditionAction =
  "accept" | "enter" | "withdraw" | "studyArray" | "healArray" | "followCart" | ArrayRelicAction | Move;
export const freshExpedition = (): Expedition => ({
  accepted: false,
  cleared: 0,
  attempts: 0,
  duel: null,
  last: "",
  effect: "none",
});
export function expeditionError(s: State, a: ExpeditionAction): string {
  const q = s.expedition;
  if (
    s.status !== "alive" ||
    s.pending ||
    s.social.scene ||
    s.social.arena.duel
  )
    return "先处理眼前之事";
  if (
    s.adventure.step !== "done" ||
    !s.adventure.road.map ||
    !["pass", "camp"].includes(s.adventure.road.stage)
  )
    return "补齐航图后，在青嶂关或行营接取";
  if (a === "accept")
    return q.accepted
      ? "已接取委托"
      : s.adventure.road.passed
        ? "已完成此段委托，不重复领取"
        : "";
  if (!q.accepted || q.cleared === 3) return "当前没有待完成的关卡";
  if (q.duel)
    return ["guard", "strike", "discern", "withdraw"].includes(a)
      ? ""
      : "先结束当前交锋";
  if (["guard", "strike", "discern", "withdraw"].includes(a))
    return "尚未开始交锋";
  if (s.injury >= 3) return "伤势过重，先静养至 2 以下";
  if (q.cleared === 1) {
    const approach = arrayApproachFor(a);
    if (!approach && !["studyArray", "healArray", "followCart"].includes(a)) return "先决定怎样取出药签";
    if (approach) {
      const error = arrayRelicError(s, approach);
      if (error) return error;
    }
    if (a === "followCart" && !escortRoute(s)) return "须有整根篓绳和护根之法，或曾带回成株救治渡口伤者";
    if (a === "studyArray" && (s.sense < 6 || s.study < 2))
      return "需要神识 6、心得 2；可回洞府凝神、研读";
    if (a === "healArray" && s.herbs < 4)
      return `需要灵草 4，还缺 ${4 - s.herbs} 株；坊市药铺分拣潮药可得四株，也可采药或购买`;
  } else {
    if (a !== "enter") return "此处需要交锋";
    if (q.cleared === 2 && s.realm < 1)
      return "守阵交锋需筑基；先回洞府修行、突破";
  }
  return s.stones < encounters[q.cleared]!.cost
    ? `补给还差 ${encounters[q.cleared]!.cost - s.stones} 枚灵石。可在山下劳作，或去坊市兴和堂接药单。`
    : "";
}
export function expeditionBlocksPass(s: State) {
  return s.expedition?.accepted && s.expedition.cleared < 3
    ? "先完成护送、寻踪与守阵交锋，再决定山口的归路"
    : "";
}
// The caller supplies the existing monthly clock, so story hooks and death retain priority.
export function runExpedition(
  input: State,
  a: ExpeditionAction,
  id: string,
  tick: (s: State) => State,
  art?:CombatArt,
): State {
  if (art !== undefined && (typeof art !== "string" || !art ||
      !["guard", "strike", "discern"].includes(a) || gameArtError(expeditionArtContext(input), a as Move, art))) return input;
  if (expeditionError(input, a)) return input;
  let s = structuredClone(input);
  if (a === "accept") {
    s.expedition.accepted = true;
    s.expedition.last =
      "接下护送委托。先护住药车，再调查古阵；前两关炼气即可完成。阵核深处需筑基护体，届时药队撤回坊市、封阵休整，约定筑基后再会合。每次行前准备耗去一月与一份补给；小关一旦打通，便长久留着。";
  } else if (a === "withdraw") {
    if (s.expedition.cleared === 0) delete s.expedition.cargo;
    s.expedition.duel = null;
    s.expedition.effect = "loss";
    s.expedition.last =
      `主动撤回${s.adventure.road.stage === "pass" ? "青嶂关" : "山口行营"}，没有新增伤势。已用的时间与补给不退，已通的小关仍在。`;
  } else if (!s.expedition.duel) {
    s = tick(s);
    if (s.status !== "alive" || s.pending) {
      s.expedition.last = s.status !== "alive"
        ? "筹备未竟，未扣补给灵石，也未计入挑战。"
        : s.pending?.kind === "meeting" ? departurePause.meeting : departurePause.other;
    } else {
      const q = s.expedition,
        e = encounters[q.cleared]!;
      s.stones -= e.cost;
      q.attempts++;
      q.effect = "none";
      if (q.cleared === 1) {
        const approach = arrayApproachFor(a);
        if (a === "healArray") s.herbs -= 4;
        if (approach) {
          s.herbs -= arrayApproaches[approach].herbs;
          q.arrayApproach = approach;
        }
        const cart = a === "followCart" && escortRoute(s);
        complete(s);
        if (cart) q.last = cart.result + q.last;
      } else {
        q.duel = expeditionBattle(s, e);
        if (q.cleared === 0) q.cargo = "tied";
        q.last = q.cleared === 0 ? `车把式刚勒住车。蒙面人越过钱袋，刀尖点向${roadGuide(s)}怀里的账册。` : escortStory(s, q.cleared);
      }
    }
  } else {
    const q = s.expedition;
    const turn = expeditionRound(s, a as Move, art);
    if (!turn) return input;
    const { correct, damage, incoming, healing, herbs, note } = turn.exchange;
    const usedArrayOpening = "arrayResponse" in turn.exchange && turn.exchange.arrayResponse;
    const arrayContact = q.cleared === 2 && !correct && incoming > 0 && !usedArrayOpening
      ? arrayCues[q.duel!.turn % arrayCues.length]!.miss
      : "";
    const follow = escortOpening(q)?.move === a;
    const escortResponse = !follow && q.cleared === 0 && !art && (correct || incoming > 0)
      ? escortResponses[escortTellMove(q)] : undefined;
    const d = turn.battle;
    q.duel = d;
    s.herbs = turn.remainingHerbs;
    // A landed hit and the stance we committed are independent. Even a missed strike leaves pursuit to shed.
    q.effect = a as Move;
    const crossed = "crossed" in turn.exchange;
    q.last = `${crossed ? note : arrayContact}第 ${d.turn} 合：${correct ? "看破招式" : q.cleared === 2 ? "变招应对" : "未能化解来招"}，敌方气势 −${damage}。${crossed ? "" : note}`;
    if (escortResponse) q.last = (correct ? escortResponse.met : escortResponse.missed) + q.last;
    if (turn.exchange.cargo) {
      q.cargo = turn.exchange.cargo;
      q.last = cargoBeat[q.cargo] + ` 敌方气势 −${damage}。` + (art && isChainArt(art) ? note : turn.exchange.resultText ? " " + turn.exchange.resultText : "");
    }
    if (turn.outcome === "win") {
      if (!q.cleared) rememberWin(s,"raider",d.turn);
      complete(s);
      if ("cartCounter" in turn.exchange || crossed) q.last = note + " " + q.last;
      if (usedArrayOpening) q.last = arrayApproaches[usedArrayOpening].opening + " " + q.last;
      if (herbs) q.last += `本合消耗灵草 ${herbs}。`;
    } else {
      if (incoming) q.last += `自身气势 −${incoming}。`;
      if (herbs) q.last += `消耗灵草 ${herbs}${healing ? `，恢复气势 ${healing}` : ""}。`;
      if (turn.outcome === "loss") {
        if (q.cleared === 0) delete q.cargo;
        q.duel = null;
        q.effect = "loss";
        s.injury = Math.min(6, s.injury + 1);
        q.last +=
          "撤退，伤势 +1。先静养；留意敌人蓄力提示，凝神、研读或固本都能增强下次应对。已过小关保留。";
      }
    }
  }
  s.seen = [...input.seen, id].slice(-512);
  return s;
}
function complete(s: State) {
  const q = s.expedition,
    e = encounters[q.cleared]!;
  const margin = q.duel ? grantMarginReward(s, q.duel, readiness(s).hp, 12) : "";
  s.stones += e.reward;
  s.herbs += expeditionHerbReward;
  q.cleared++;
  q.duel = null;
  q.effect = "win";
  q.last = `${e.name}完成：灵石 +${e.reward}、灵草 +${expeditionHerbReward}；本关不可重复领奖。`;
  if (q.cleared === 1) {
    q.last = (q.cargo && q.cargo !== "tied" ? cargoDelivery[q.cargo] + " " : "") + q.last;
    q.last += "药队备下听松灵剑与归元灵瓶，请你择一作为谢礼。";
    s.growth.medicines.healing++;
    q.last +=
      "另获回春散一份，可在储物袋疗伤。袭击者遗落的药签却印着旧阵的纹样。";
  }
  if (q.cleared === 2) {
    if (q.arrayApproach) {
      q.last = arrayApproaches[q.arrayApproach].result + " " + q.last + readArrayTag(s);
    } else q.last += escortStory(s, 1);
    q.last += expeditionIntermission(s);
  }
  if (q.cleared === 3) {
    // The approach remains in the journal. At the pass, show the new road
    // choices instead of reporting a guardian that was just defeated.
    if (s.adventure.road.stage === "pass") s.adventure.road.result = "";
    if (grantTechnique(s, "guard")) {
      q.last += "习得护身诀（可于功法中装配）。";
    } else {
      s.stones += 12;
      q.last += "已掌握护身诀，折为研修资材：灵石 +12。";
    }
    q.last +=
      "阵核下压着一本转运册，末页还在。拿去和药签上的名字一对，就知道当年谁领了药。青嶂往旁边让了半步：“救草，开山，还是修阵？你看过那些名字再答我。”";
  }
  const practice = roadPractice(s, q.cleared);
  if (practice) {
    s.qi += practice.gain;
    const text = practice.sign + `修为 +${practice.gain}。`;
    q.last += text;
    s.log.unshift({ month: s.month, kind: "story", text: e.name + " · " + text });
    s.log = s.log.slice(0, 180);
  }
  q.last += margin;
}
export function validExpedition(s: State): boolean {
  const q = s.expedition;
  const int = (n: unknown, max: number) =>
    Number.isSafeInteger(n) && Number(n) >= 0 && Number(n) <= max;
  if (
    !q ||
    typeof q.accepted !== "boolean" ||
    !int(q.cleared, 3) ||
    !int(q.attempts, 1e9) ||
    typeof q.last !== "string" ||
    q.last.length > 3000 ||
    !["none", "guard", "strike", "discern", "hurt", "win", "loss"].includes(
      q.effect,
    )
  )
    return false;
  if (
    !q.accepted &&
    (q.cleared || q.attempts || q.duel || q.last || q.effect !== "none")
  )
    return false;
  if (
    q.accepted &&
    (!s.adventure.road.map ||
      s.adventure.step !== "done" ||
      q.attempts < q.cleared)
  )
    return false;
  if (q.accepted && s.adventure.road.passed && q.cleared < 3) return false;
  if (
    q.arrayApproach !== undefined &&
    (!q.accepted || q.cleared < 2 || typeof q.arrayApproach !== "string" || !Object.hasOwn(arrayApproaches, q.arrayApproach))
  )
    return false;
  if (q.cargo !== undefined) {
    if (!q.accepted || !["tied", "guarded", "pursued", "stopped", "scattered"].includes(q.cargo)) return false;
    if (q.cargo === "tied" ? q.cleared !== 0 || q.duel?.turn !== 0 :
        q.cleared === 0 && (!q.duel || q.duel.turn < 1)) return false;
  }
  if (q.duel === null) return true;
  const d = q.duel;
  return (
    !!d &&
    q.accepted &&
    (q.cleared === 0 || q.cleared === 2) &&
    q.attempts > q.cleared &&
    s.status === "alive" &&
    !s.pending &&
    !s.social.scene &&
    !s.social.arena.duel &&
    ["pass", "camp"].includes(s.adventure.road.stage) &&
    (q.cleared !== 2 || s.realm >= 1) &&
    int(d.hp, 60) &&
    d.hp > 0 &&
    int(d.enemy, encounters[q.cleared]!.hp) &&
    d.enemy > 0 &&
    int(d.turn, 11) && validRival(s.version,d,encounters[q.cleared]!.foe,q.effect)
  );
}
