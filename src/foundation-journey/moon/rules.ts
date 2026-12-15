import type { State } from "../../world";
import { activityInterruption } from "../../scene-activity";
import { spiritReadiness } from "../../spirit/profile";
import { grateful, late, poolHere, type MoonMove } from "./record";
import { observation } from "./story";

export function poolMoves(s: State): MoonMove[] {
  if (!poolHere(s) || s.foundationJourney.duel) return [];
  const m = s.foundationJourney.moon;
  if (!m) return ["reply"];
  if (m.prize) return [];
  if (m.wonAt !== undefined)
    return [m.lotus ? "bloom" : "dive", late(m, s.month) ? "echo" : "edge"];
  if (m.bank) return [];
  const out: MoonMove[] = [];
  if (!m.lamp) out.push("lamp");
  if (!m.mirror) out.push("mirror");
  if (m.lamp && m.mirror) {
    if (
      !m.measured &&
      (s.treasures.equipped.includes("mirror") ||
        (s.spirit.manual === "learned" &&
          spiritReadiness(s).effectiveSense >= 18))
    )
      out.push("measure");
    out.push("disc", "flame");
  }
  return out;
}
export const poolCost = (s: State, a: MoonMove) =>
  a === "echo" && !grateful(s) ? 3 : 0;
export function poolError(s: State, a: MoonMove) {
  return (
    activityInterruption(s) ||
    (s.ascension || s.sectContest.stage === "entered"
      ? "先结束眼前行功或大比"
      : !poolMoves(s).includes(a)
        ? "沉月台已无此路"
        : s.herbs < poolCost(s, a)
          ? "船队尚缺灵草 " + (poolCost(s, a) - s.herbs)
          : "")
  );
}
export function runPool(input: State, a: MoonMove, id: string) {
  if (!id || input.seen.includes(id) || poolError(input, a)) return input;
  const s = structuredClone(input),
    q = s.foundationJourney,
    m = (q.moon ??= { sent: s.month });
  s.herbs -= poolCost(input, a);
  switch (a) {
    case "reply":
      break;
    case "lamp":
    case "mirror":
      m[a] = true;
      break;
    case "measure":
      m.measured = s.treasures.equipped.includes("mirror") ? "mirror" : "sense";
      break;
    case "disc":
    case "flame":
      m.bank = a;
      break;
    case "dive":
      m.lotus = true;
      break;
    case "edge":
    case "echo":
    case "bloom":
      m.prize = a;
      break;
  }
  q.last = observation(s, a);
  s.log.unshift({ month: s.month, kind: "story", text: q.last });
  s.log = s.log.slice(0, 180);
  s.seen = [...s.seen, id].slice(-512);
  return s;
}
