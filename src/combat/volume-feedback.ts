import { moves, type Move, type BattleState } from "./types";

import { chainHints, isChainArt } from "./chain";
import { herbCost } from "./herb-hints";

export interface ExchangeMotion {
  pauseForAim?: boolean;
  motion?: Move;
  motionArt?: string;
}

// Animate the selected move (including automatic fallbacks) without invoking
// its combat callback or predicting the outcome.
export function bindExchange<T extends { id: string; move: Move }, C extends ExchangeMotion>(
  add: (id: string, text: string, hint: string, run: () => void) => C,
  play: (option: T) => void,
) {
  return (id: string, text: string, hint: string, option: T) => {
    const choice = add(id, text, hint, () => play(option));
    choice.motion = option.move;
    if (option.id !== option.move) choice.motionArt = option.id;
    return choice;
  };
}

export type Readings = { reads?: Move[] };

export function validReadings(d: BattleState & Readings, version: number) {
  if (!Object.hasOwn(d, "reads")) return true;
  return (
    version >= 193 &&
    Array.isArray(d.reads) &&
    d.reads.length > 0 &&
    d.reads.length <= Math.min(d.turn, 3) &&
    d.reads.every((m) => typeof m === "string" && Object.hasOwn(moves, m)) &&
    new Set(d.reads).size === d.reads.length
  );
}

// Only remember a visible stance that was successfully countered. One battle,
// one opponent. A shell that restarts the encounter also resets these reads.
export function recordRead(
  d: BattleState & Readings,
  answer: Move,
  correct: boolean,
  hidden: boolean,
) {
  if (!d.turn) delete d.reads;
  else if (!hidden && correct && !d.reads?.includes(answer))
    (d.reads ??= []).push(answer);
}

type Prediction = {
  damage: number;
  incoming: number;
  herbs: number;
  healing: number;
  counterRisk: boolean;
  outcome: "win" | "loss" | "ongoing";
};

// Read the opening once for all three stances. The common range is public,
// never a per-move ranking. A veiled move stays veiled even with help open.
export function readExchange(
  choices: readonly { id: string; forecast: Prediction }[],
  hidden: boolean,
  turn: number,
  prepared: number,
  practiced: boolean,
  attuned: boolean,
  recognized: boolean,
) {
  const needed = 3 - Number(practiced) - Number(attuned);
  const clear = !hidden && (turn < prepared || (recognized && turn >= needed));
  const basic = choices.filter((a) =>
    ["guard", "strike", "discern"].includes(a.id),
  );
  function span(key: "damage" | "incoming") {
    const values = basic.map((c) => c.forecast[key]);
    const low = Math.min(...values),
      high = Math.max(...values);
    return low === high ? String(low) : low + "～" + high;
  }
  const outlook = hidden
    ? ""
    : clear
      ? (turn < prepared ? "先机在握" : "已拆过此势") + " · 可细推各式"
      : basic.length === 3
        ? "三式估势　破敌 " + span("damage") + "　承伤 " + span("incoming")
        : "";
  function describe(r: Prediction, move: Move, extra = "", id = "", formHint = "") {
    const risk =
      r.outcome === "loss" ? (turn === 11 ? "末合将败" : "气势将尽") : "";
    const cost = herbCost(id, r.herbs);
    const exact = [cost, formHint, forecastHint(r, hidden), !hidden && extra, risk]
      .filter(Boolean)
      .join(" · ");
    if (hidden || clear) return { hint: exact };
    const hint = [
      cost || formHint ||
        (isChainArt(id)
          ? chainHints[id].split("。")[0]
          : { guard: "卸正面重劲", strike: "抢回气空隙", discern: "辨虚实真身" }[
              move
            ]),
      r.healing && "回气 " + r.healing,
      r.counterRisk && "防反击",
      risk,
    ]
      .filter(Boolean)
      .join(" · ");
    return { hint, prediction: exact };
  }
  return { outlook, describe };
}

function forecastHint(r: Prediction, hidden: boolean) {
  if (hidden) return "待看虚实";
  return (
    "破敌 " +
    r.damage +
    " · 承伤 " +
    r.incoming +
    (r.healing ? " · 回气 " + r.healing : "") +
    (r.counterRisk ? " · 防反击" : "")
  );
}

export function defeatNote(
  d: BattleState,
  correct: boolean,
  expected: Move,
  skill?: string,
) {
  const last = skill || "这一招";
  return (
    (d.hp ? "十二合已尽" : "气势耗尽") +
    "，敌余 " +
    d.enemy +
    "。" +
    (!correct
      ? last + "可用" + moves[expected] + "拆解。"
      : d.hp
        ? "试着抢攻破阵。"
        : "下一战留力接末招。")
  );
}
