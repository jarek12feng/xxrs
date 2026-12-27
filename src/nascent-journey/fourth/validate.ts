import { validSwordHistory } from "../sword-exchange";
import type { State } from "../../world";
import type { NascentJourney } from "../state";
import { readiness } from "../../combat/game";
import { noticeMonth, bond, oldLove } from "./record";
import { broken } from "./consequence";
import { challenger, LIMIT } from "./bout";
export const hasFourth = (s: State) =>
  Object.hasOwn(s.nascentJourney ?? {}, "fourth");
function exact(obj: unknown, keys: string[]) {
  return (
    !!obj &&
    typeof obj === "object" &&
    !Array.isArray(obj) &&
    Object.entries(obj).every(([k, v]) => keys.includes(k) && v !== undefined)
  );
}
export function validFourth(j: NascentJourney, s?: State) {
  if (!Object.hasOwn(j, "fourth")) return true;
  const f = j.fourth;
  if (
    !s ||
    !f ||
    j.ruan ||
    j.hearing ||
    s.ties?.loss ||
    !j.boat.landed ||
    s.nascentSoul?.ability !== "done" ||
    s.realm !== 3 ||
    !exact(f, [
      "accepted",
      "invitation",
      "tie",
      "reply",
      "tide",
      "duel",
      "result",
      "end",
      "decided",
      "returned",
    ])
  )
    return false;
  const since = noticeMonth(s);
  const date = (v: number | undefined, earliest: number) =>
    v !== undefined && Number.isSafeInteger(v) && v >= earliest && v <= s.month;
  if (
    since === undefined ||
    !date(f.accepted, since) ||
    bond(s, f.accepted) !== f.tie ||
    !["word", "oath", "race"].includes(f.invitation) ||
    (f.invitation === "word" && !oldLove(f.tie))
  )
    return false;
  if (
    f.reply !== undefined &&
    (f.tie !== "former" ||
      f.invitation !== "word" ||
      !["bless", "regret"].includes(f.reply))
  )
    return false;
  const arrival = f.accepted + 3;
  if (
    f.tide !== undefined &&
    (s.month < arrival ||
      !["hold", "seize", "both"].includes(f.tide) ||
      (f.tide === "both" && s.spirit?.manual !== "learned"))
  )
    return false;
  if (
    f.result !== undefined &&
    (!f.tide || !["won", "lost", "yielded"].includes(f.result))
  )
    return false;
  if (f.duel !== undefined) {
    const d = f.duel;
    if (
      !f.tide ||
      f.result ||
      f.end ||
      !exact(d, ["hp", "enemy", "turn", "previous", "rival"]) ||
      s.status !== "alive" ||
      j.location !== "furnace" ||
      j.travel ||
      j.starRecovery?.fight ||
      j.people?.duel ||
      j.ending.snapshot ||
      s.pending ||
      s.social?.scene
    )
      return false;
    const hp = readiness(s, 1).hp,
      enemy = challenger(s);
    if (
      !validSwordHistory(d, enemy.name, s.version) || ![d.hp, d.enemy, d.turn].every(Number.isSafeInteger) ||
      d.hp < 1 ||
      d.hp > hp ||
      d.enemy < 1 ||
      d.enemy > enemy.hp ||
      d.turn < 0 ||
      d.turn >= LIMIT ||
      (d.turn === 0 && (d.hp !== hp || d.enemy !== enemy.hp))
    )
      return false;
  }
  if (f.end === undefined)
    return f.decided === undefined && f.returned === undefined;
  if (!f.tide || !date(f.decided, arrival)) return false;
  if (
    f.returned !== undefined &&
    (!j.starRecovery?.core || !date(f.returned, f.decided!))
  )
    return false;
  if (f.end === "share")
    return !broken(f) && (!!f.result || f.invitation === "oath");
  if (f.end === "keep") return f.result === "won";
  return f.end === "apart" && (f.result === "lost" || f.result === "yielded");
}
