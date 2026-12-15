import type { State } from "../../world";
import { result } from "./record";

export type Keeper = "player" | "both" | "he";
export type BellMove =
  "trace" | "skiff" | "tide" | "listen" | "cut" | "join" | "carve" | "send";
export interface BellRecord {
  entered: number;
  trace?: true;
  skiff?: true;
  tide?: true;
  listen?: true;
  choice?: "cut" | "join" | "carve" | "send";
  learned?: number;
}
export function keeper(s: State): Keeper {
  const r = result(s);
  return r === "won" ? "player" : r === "shared" ? "both" : "he";
}
export const bellMoves = [
  "trace",
  "skiff",
  "tide",
  "listen",
  "cut",
  "join",
  "carve",
  "send",
] as const;
export const isBellMove = (a: string): a is BellMove =>
  bellMoves.some((move) => a === move);

export function openBell(s: State) {
  const c = s.conclave;
  if (c.depth !== 1 || !c.rival || c.bell || !result(s)) return "";
  c.bell = { entered: s.month };
  return bellLead(s);
}
export function bellLead(s: State) {
  const b = s.conclave.bell;
  if (!b || b.choice) return "";
  if (keeper(s) === "player")
    return "分潮符贴着定神珠发烫，石龛里亮起一道潮线。";
  if (keeper(s) === "both")
    return "石龛前，贺崇手里那半张拓片和你袖中的一同响了起来。";
  return b.trace
    ? "石阶下传出钟声，脚边的水正往山腹里退。"
    : "贺崇已取走《截潮真诀》。空龛前，一串湿脚印同红绳分向两处。";
}
export function bellError(s: State, a: BellMove) {
  const c = s.conclave,
    b = c.bell;
  if (
    !b ||
    c.location !== "vault" ||
    c.depth !== 1 ||
    !c.supplies ||
    !c.attuned ||
    c.duel ||
    b.choice
  )
    return "此处已无可取的传承";
  const k = keeper(s);
  if (k !== "he")
    return a === (k === "player" ? "cut" : "join")
      ? ""
      : "手里的符纹与此法不合";
  if (a === "trace") return b.trace ? "已经找到暗阶" : "";
  if (!b.trace) return "先找出红绳的来路";
  if (a === "skiff" || a === "tide") return b[a] ? "已经看过此处" : "";
  if (a === "listen")
    return b.skiff && b.tide && !b.listen ? "" : "尚未听清水下的声音";
  return b.listen && (a === "carve" || a === "send")
    ? ""
    : "先弄清洞中留下的旧事";
}
export function takeBell(s: State, a: BellMove) {
  const b = s.conclave.bell!;
  if (a === "trace" || a === "skiff" || a === "tide" || a === "listen")
    b[a] = true;
  else {
    b.choice = a;
    b.learned = s.month;
  }
}
export function validBell(s: State) {
  const c = s.conclave,
    b = c.bell,
    r = c.rival;
  if (
    !b ||
    !r ||
    !result(s) ||
    c.depth < 1 ||
    (c.depth === 1 && !c.supplies) ||
    !c.attuned ||
    !Number.isSafeInteger(b.entered) ||
    b.entered < r.arrived ||
    b.entered > (r.answered ?? s.month)
  )
    return false;
  const k = keeper(s);
  for (const key of ["trace", "skiff", "tide", "listen"] as const)
    if (Object.hasOwn(b, key) && (k !== "he" || b[key] !== true)) return false;
  if (((b.skiff || b.tide) && !b.trace) || (b.listen && !(b.skiff && b.tide)))
    return false;
  if (!Object.hasOwn(b, "choice") && !Object.hasOwn(b, "learned")) return true;
  if (
    !Number.isSafeInteger(b.learned) ||
    b.learned! < b.entered ||
    b.learned! > (r.answered ?? s.month)
  )
    return false;
  return k === "player"
    ? b.choice === "cut"
    : k === "both"
      ? b.choice === "join"
      : !!b.listen && (b.choice === "send" || b.choice === "carve");
}
