import type { Move } from "../combat";
import type { Run } from "./encounter";

// Every flash returns once. The two channels advance independently, so a
// linked art can repair a lost beat or finish before the second lightning lands.
export type Twin = {
  form: "blade" | "spring" | "breath";
  depth: [number, number];
};
export const thunderWays = {
  blade: {
    name: "听松 · 蓄锋",
    pairs: [
      ["guard", "strike"],
      ["discern", "strike"],
    ],
    link: "两路蓄锋后，以攻术一剑双斩",
    marks: ["未接", "蓄锋", "斩断"],
  },
  spring: {
    name: "长春 · 种灵",
    pairs: [
      ["discern", "guard"],
      ["strike", "guard"],
    ],
    link: "两路种灵后，以守术并根",
    marks: ["未种", "萌芽", "扎根"],
  },
  breath: {
    name: "归元 · 分念",
    pairs: [
      ["discern", "strike"],
      ["discern", "guard"],
    ],
    link: "起手用辨术，可同时照见两路",
    marks: ["未照", "留影", "归一"],
  },
} as const;
export const thunderNames = ["金雷", "青雷"] as const;
const flashes = ["0011", "0101", "0110", "1001", "1010", "1100"];
export function twinBeat(r: Run) {
  const t = r.crucible?.twin;
  if (!t) return;
  const order = flashes[(r.enemy.shift >>> 7) % flashes.length]!;
  const first = Number(order[r.battle.turn] ?? 0);
  const lane = (t.depth[first] === 2 ? 1 - first : first) as 0 | 1;
  const way = thunderWays[t.form];
  const expect = (i: number) => way.pairs[i]![t.depth[i]!];
  const direct = expect(lane) ?? "strike";
  return { way, order, lane, direct, link: direct === expect(1 - lane) };
}
export function twinExchange(r: Run, move: Move, art: boolean) {
  const t = r.crucible!.twin!,
    b = twinBeat(r)!;
  const hit = move === b.direct;
  const depth: [number, number] = [...t.depth];
  if (hit) {
    depth[b.lane]++;
    if (art && b.link) depth[b.lane === 0 ? 1 : 0]++;
  }
  const opened = [...r.crucible!.opened];
  if (hit && !opened.includes(move)) opened.push(move);
  const echo = hit
    ? (art && b.link ? "双雷同应" : thunderNames[b.lane]) +
      " · " +
      b.way.marks[depth[b.lane]]
    : thunderNames[b.lane] + "反噬";
  return { depth, hit, opened, reverse: false, cost: hit ? 0 : 35, echo };
}
