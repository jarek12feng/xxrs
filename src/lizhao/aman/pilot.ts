import type { State } from "../../world";
import type { Move } from "../../combat";
import { result } from "../../conclave/old-debt/record";

export type Line = "crew" | "knot" | "herb";
export const pilotArt = "/art/lizhao/aman.webp";
export const lines: Record<
  Line,
  { title: string; herbs: number; drain: number; power: number }
> = {
  crew: { title: "请三舟齐牵", herbs: 0, drain: 20, power: 0 },
  knot: { title: "借槐娘的活结", herbs: 0, drain: 0, power: 6 },
  herb: { title: "用灵草浸缆", herbs: 2, drain: 12, power: 0 },
};
export function availableLines(s: State): Line[] {
  const choice = s.conclave?.bell?.choice;
  if (choice === "carve") return ["crew"];
  if (choice === "send") return ["knot", "herb"];
  if (s.conclave?.rival && result(s) === "shared") return ["crew", "knot"];
  return ["herb"];
}
function hasPilot(s: State) {
  return (
    s.conclave?.stage >= 2 &&
    s.conclave.depth === 2 &&
    !!s.conclave.rival &&
    !!result(s) &&
    s.lizhao.outerCleared &&
    s.lizhao.preparation !== "none"
  );
}
export function pilotHere(s: State) {
  const l = s.lizhao;
  return (
    s.realm === 2 &&
    hasPilot(s) &&
    !l.cleared &&
    !l.duel &&
    (l.location === "outer" || l.location === "inner")
  );
}
export function validPilot(s: State) {
  return (
    !Object.hasOwn(s.lizhao, "pilot") ||
    (hasPilot(s) && availableLines(s).includes(s.lizhao.pilot!))
  );
}
export function keptOrder(s: State) {
  const l = s.lizhao;
  return !!l.pilot && (l.allocation === "share" || l.allocation === "private");
}
export function pullLine(s: State, move: Move) {
  const { duel: d, pilot } = s.lizhao;
  if (!pilot || d?.kind !== "inner" || move !== "strike") return;
  const a = lines[pilot];
  if (
    a.power
      ? d.turn !== 1 || d.effect !== "guard"
      : d.turn !== 4 || d.effect !== "strike"
  )
    return;
  return { bonus: a.power * (d.combatScale ?? 1), drain: a.drain };
}
