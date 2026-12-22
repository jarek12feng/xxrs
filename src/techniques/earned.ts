import type { State } from "../world";
import type { Move } from "../combat";
import type { Fact } from "../proof-chronicle/content";

export const crownPool = ["crownBlade", "crownWard", "crownSense"] as const;
export const earnedArts = {
  crownBlade: {
    name: "惊潮剑诀",
    hint: "第三合换招破势，前后两招中有反击",
    move: "strike",
    damage: 10,
    block: 0,
  },
  crownWard: {
    name: "玄岳镇身诀",
    hint: "第三合换招破势，前后两招中有守势",
    move: "guard",
    damage: 4,
    block: 7,
  },
  crownSense: {
    name: "照隙真经",
    hint: "第三合换招破势，前后两招中有辨影",
    move: "discern",
    damage: 7,
    block: 4,
  },
  bloodEdge: {
    name: "折锋诀",
    hint: "第四合起，守势后反击破招",
    move: "strike",
    damage: 7,
    block: 0,
  },
  bloodInk: {
    name: "照墨诀",
    hint: "第四合起，反击后辨影破招",
    move: "discern",
    damage: 3,
    block: 5,
  },
} as const;
export type EarnedArt = keyof typeof earnedArts;
export function prizeArts(s: State) {
  return (
    s.proofChronicle?.entries.flatMap((e) =>
      Object.hasOwn(earnedArts, e.fact)
        ? [earnedArts[e.fact as EarnedArt]]
        : [],
    ) ?? []
  );
}
export function crownArt(s: State) {
  const key = crownPool.find((id) =>
    s.proofChronicle?.entries.some((e) => e.fact === id),
  );
  return key && earnedArts[key];
}
export function prizeHint(art: (typeof earnedArts)[EarnedArt], unit: number) {
  return (
    art.name +
    " · " +
    art.hint +
    "，伤害 +" +
    art.damage * unit +
    (art.block ? "、承伤 −" + art.block * unit : "")
  );
}
export function earnedTurn(
  s: State,
  turn: number,
  previous: string,
  move: Move,
  correct: boolean,
) {
  if (
    !correct ||
    turn < 2 ||
    previous === move ||
    s.realm < 2 ||
    !["strike", "guard", "discern"].includes(previous)
  )
    return;
  const has = (id: Fact) =>
    s.proofChronicle?.entries.some((e) => e.fact === id);
  if (turn === 2) {
    const key = crownPool.find(has);
    if (key && [move, previous].includes(earnedArts[key].move))
      return earnedArts[key];
    return;
  }
  if (previous === "guard" && move === "strike" && has("bloodEdge"))
    return earnedArts.bloodEdge;
  if (previous === "strike" && move === "discern" && has("bloodInk"))
    return earnedArts.bloodInk;
}
export function earnedName(note: string) {
  return note.match(/(?:功诀·|法宝·)([^，。]+)/)?.[1] ?? note.match(/照玄·[^，。]+/)?.[0];
}
