import type { State } from "../../world";
import type { Move } from "../../combat";
import { mirrorOwner } from "../../foundation-journey/moon/record";

export type WickChoice = "retain" | "teach" | "petition";
type Probe = "inner" | "outer" | "paired";
export type WickMove = "edict" | Probe | WickChoice;
export interface Wick {
  opened: number;
  scorched?: true;
  solved?: Probe;
  choice?: WickChoice;
  decided?: number;
}
export const wickActions: Record<WickMove, string> = {
  edict: "翻开压在灯下的宗令",
  inner: "收内灯",
  outer: "收外灯",
  paired: "分念诀 · 两灯同照",
  retain: "独留回灯谱",
  teach: "与贺崇各拓一份",
  petition: "让阮芷带宗令上堂",
};
export const wickMove = (a: string): a is WickMove =>
  Object.hasOwn(wickActions, a);
export function lamp(s: State) {
  return mirrorOwner(s) === "he" ? "outer" : "inner";
}
export function paired(s: State) {
  return (
    s.spirit.manual === "learned" &&
    (s.sense >= 32 || !!s.conclave.bell?.choice)
  );
}
export function wickCost(s: State, a: WickMove) {
  if (a === "teach") return 2;
  return s.conclave.rival?.wick?.scorched &&
    (a === "inner" || a === "outer" || a === "paired")
    ? 1
    : 0;
}
export function wickError(s: State, a: WickMove) {
  const w = s.conclave.rival?.wick;
  if (!w) return a === "edict" ? "" : "先看清宗令";
  if (w.choice || a === "edict") return "灯谱已动过";
  if (a === "inner" || a === "outer" || a === "paired") {
    if (w.solved) return "灯路已通";
    if (a === "paired" && !paired(s))
      return "须习得分念诀，并有神识 32 或石龛传承";
    if (w.scorched && a !== "paired" && a !== lamp(s)) return "那条路已经烧断";
  } else if (!w.solved) return "先分清阵中的两道火";
  const need = wickCost(s, a) - s.herbs;
  return need > 0 ? "还需灵草 " + need : "";
}
export function takeWick(s: State, a: WickMove) {
  const r = s.conclave.rival!;
  s.herbs -= wickCost(s, a);
  if (a === "edict") {
    r.wick = { opened: s.month };
    return;
  }
  const w = r.wick!;
  if (a === "inner" || a === "outer" || a === "paired") {
    if (a === "paired" || a === lamp(s)) w.solved = a;
    else w.scorched = true;
    return;
  }
  w.choice = a;
  w.decided = s.month;
  if (a === "petition") {
    r.answer = "petition";
    r.answered = s.month;
  }
}
export function hasWickSave(s: State) {
  const r = s.conclave?.rival;
  return !!r && (Object.hasOwn(r, "wick") || r.answer === "petition");
}
export function validWick(s: State) {
  const r = s.conclave.rival!,
    w = r.wick;
  if (!Object.hasOwn(r, "wick")) return r.answer !== "petition";
  if (
    !w ||
    typeof w !== "object" ||
    Array.isArray(w) ||
    !s.nascentSoul?.thunder?.discovered ||
    s.conclave.depth !== 2
  )
    return false;
  if (
    Object.keys(w).some(
      (k) =>
        !["opened", "solved", "scorched", "choice", "decided"].includes(k) ||
        w[k as keyof Wick] === undefined,
    )
  )
    return false;
  const end = r.answered ?? s.month;
  if (!Number.isSafeInteger(w.opened) || w.opened < r.arrived || w.opened > end)
    return false;
  if (w.scorched !== undefined && w.scorched !== true) return false;
  if (
    w.solved !== undefined &&
    w.solved !== lamp(s) &&
    !(w.solved === "paired" && s.spirit?.manual === "learned" && paired(s))
  )
    return false;
  if ((r.answer === "petition") !== (w.choice === "petition")) return false;
  if (!w.choice) return w.choice === undefined && w.decided === undefined;
  return (
    !!w.solved &&
    ["retain", "teach", "petition"].includes(w.choice) &&
    Number.isSafeInteger(w.decided) &&
    w.decided! >= w.opened &&
    w.decided! <= end &&
    (w.choice !== "petition" || w.decided === r.answered)
  );
}

export function wickArt(s: State, choice = s.conclave.rival?.wick?.choice) {
  if (choice === "petition")
    return {
      move: "strike",
      power: 5,
      name: "空桩引雷",
      label: "破开雷脉",
    } as const;
  if (choice === "retain")
    return {
      move: "guard",
      power: 8,
      name: "独照回灯",
      label: "护体承雷",
    } as const;
  if (choice === "teach")
    return {
      move: "discern",
      power: 6,
      name: "双灯回照",
      label: "辨势导雷",
    } as const;
}
export function lighting(s: State) {
  const b = s.nascentSoul.thunder.battle;
  if (b?.kind !== "tribulation" || b.wave !== 1) return false;
  // Reading the false bolt cannot also spend the stake. Only the immediate
  // counter can use it, and a first-turn strike never gets a second bonus.
  return b.turn === 0 || (b.ruleset === 3 && b.turn === 1 && b.effect === "discern" &&
    s.conclave.rival?.wick?.choice === "petition");
}
export const counterForce = 3;
export function wickEffect(s: State, move: Move) {
  if (!lighting(s)) return [];
  const art = wickArt(s);
  if (!art) return [];
  const enemy =
    s.conclave.rival?.wick?.choice === "teach" &&
    s.conclave.rival.answer === "contest";
  if (enemy)
    return [
      {
        phase: "exchange" as const,
        damage: 0,
        incoming: move === "discern" ? 0 : counterForce,
        note:
          move === "discern"
            ? "两边同时回灯，灯火相消。"
            : "贺崇使出你传的回灯式，减伤前承伤 +" + counterForce + "。",
      },
    ];
  return move === art.move
    ? [
        {
          phase: "exchange" as const,
          damage: art.power,
          incoming: 0,
          note: art.name + "，削雷 +" + art.power + "。",
        },
      ]
    : [];
}
