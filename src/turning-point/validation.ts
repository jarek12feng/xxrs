import { capabilities } from "./encounter";
import type { State } from "../world";
import { isSealUse } from "./borrow";

export function validEncounters(s: State, version: number) {
  const q = s.qiJourney,
    d = q?.duel,
    p = s.secretPact,
    fight = s.foundationJourney?.duel;
  const spring = Object.hasOwn(q ?? {}, "springFind");
  const vault = Object.hasOwn(q ?? {}, "vaultFind");
  const use = Object.hasOwn(q ?? {}, "sealUse");
  const chosen = Object.hasOwn(d ?? {}, "choice");
  const assisted = Object.hasOwn(fight ?? {}, "choice");
  const saved = Object.hasOwn(p ?? {}, "savedYe");
  if (!spring && !vault && !use && !chosen && !assisted && !saved) return true;
  if (version < 123 || s.social?.gender !== "male" || !q) return false;
  if (
    spring &&
    (!(q.gates >= 1 || q.essence) ||
      (q.springFind !== "stoneKey" && q.springFind !== "liftRoot" && q.springFind !== "traceEcho"))
  )
    return false;
  if (
    vault &&
    (!(q.gates === 2 || (q.gates === 1 && q.essence)) ||
      (q.vaultFind !== "cutPin" && q.vaultFind !== "readSeal"))
  )
    return false;
  if (use && (!q.originRoad || q.vaultFind !== "readSeal" || !q.sealUse || !isSealUse(q.sealUse)))
    return false;
  if (q.sealUse === "seal:stones" && (q.people?.core !== false || q.people.smithReward !== "none")) return false;
  if (chosen || assisted) {
    const { read, pry, key, joint } = capabilities(s);
    if (
      (d?.choice === "stoneKey" && !pry) ||
      (d?.choice === "traceEcho" && !read) ||
      (d?.choice === "readSeal" && !key) ||
      (fight?.choice === "splitFlow" && !joint)
    )
      return false;
  }
  if (
    chosen &&
    (!d?.combatScale ||
      d.turn < 1 ||
      q.node !== 3 ||
      q.trial ||
      (q.gates === 0
        ? !["liftRoot", "traceEcho", "stoneKey"].includes(d.choice!)
        : q.gates !== 1 || !["readSeal", "cutPin"].includes(d.choice!)))
  )
    return false;
  if (
    assisted &&
    (fight?.id !== "pactRival" ||
      !fight.combatScale ||
      fight.turn < 1 ||
      p?.stage !== "betrayed" ||
      p.aggressor !== "rival" ||
      p.trial !== "division" ||
      !["saveYe", "breakSword", "splitFlow"].includes(fight.choice!))
  )
    return false;
  return !saved || (p.savedYe === true && p.trial === "complete" &&
    (p.outcome === "won" || (version>=170 && s.second?.flags?.caughtYe===true && ["seized","retreated"].includes(p.outcome))));
}
