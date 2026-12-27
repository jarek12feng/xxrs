import { validSwordHistory } from "../sword-exchange";
import type { State } from "../../world";
import type { NascentJourney } from "../state";
import { readiness } from "../../combat/game";
import { cause, opponent, usedArray } from "./record";
import { fateLetterId } from "../../conclave/old-debt/fate";
export function hasRuan(s: State) {
  return Object.hasOwn(s.nascentJourney ?? {}, "ruan");
}
function fields(o: unknown, keys: string[]) {
  return (
    !!o &&
    typeof o === "object" &&
    !Array.isArray(o) &&
    Object.entries(o).every(([k, v]) => keys.includes(k) && v !== undefined)
  );
}
export function validRuan(j: NascentJourney, s?: State) {
  if (!Object.hasOwn(j, "ruan")) return true;
  const r = j.ruan;
  if (
    !r ||
    !s ||
    !j.boat.landed ||
    s.nascentSoul?.ability !== "done" ||
    !fields(r, ["opened", "trace", "bout", "duel", "end", "decided"])
  )
    return false;
  const c = cause(s);
  const letters = s.correspondence?.letters;
  if (!Array.isArray(letters)) return false;
  const invite = letters.find((l) => l?.id === "ruan:invite");
  const since =
    c === "duel" ? j.war?.closed : s.ties?.loss?.at ?? letters.find((l) => l?.id === fateLetterId)?.received;
  if (
    !c ||
    (c === "duel" && (s.version < 157 || j.hearing !== undefined)) ||
    since === undefined ||
    !Number.isSafeInteger(r.opened) ||
    r.opened < since ||
    (invite && r.opened < invite.received) ||
    r.opened > s.month
  )
    return false;
  if (
    r.bout !== undefined &&
    !(["won", "lost", "left"] as const).includes(r.bout)
  )
    return false;
  if (
    r.trace !== undefined &&
    r.trace !== "wax" &&
    !(r.trace === "sword" && (r.bout !== undefined || (r.duel?.turn ?? 0) >= 2))
  )
    return false;
  if (r.duel !== undefined) {
    const d = r.duel;
    if (
      !fields(d, ["hp", "enemy", "turn", "previous", "rival"]) ||
      j.location !== "ferry" ||
      j.travel ||
      j.boat.lifted ||
      s.status !== "alive" ||
      s.pending ||
      s.social?.scene ||
      j.ending.snapshot ||
      j.starRecovery?.fight ||
      j.people?.duel ||
      r.end ||
      r.bout === "won" ||
      !validSwordHistory(d, opponent(s).name, s.version) || ![d.hp, d.enemy, d.turn].every(Number.isSafeInteger) ||
      d.hp < 1 ||
      d.hp > readiness(s, 1).hp ||
      d.enemy < 1 ||
      d.enemy > opponent(s).hp ||
      (d.turn === 0 &&
        (d.hp !== readiness(s, 1).hp || d.enemy !== opponent(s).hp)) ||
      d.turn < 0 ||
      d.turn >= 6
    )
      return false;
  }
  if (r.end === undefined)
    return r.decided === undefined && !!(r.duel || r.bout || r.trace);
  if (
    !Number.isSafeInteger(r.decided) ||
    r.decided! < r.opened ||
    r.decided! > s.month
  )
    return false;
  return (
    r.end === "part" ||
    (r.end === "ally" && !!r.trace && c !== "betray" && !usedArray(s)) ||
    (r.end === "admit" && !!r.trace && (c === "betray" || usedArray(s))) ||
    (r.end === "solo" && r.bout === "won")
  );
}
