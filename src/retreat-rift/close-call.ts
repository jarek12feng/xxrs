import { isChainArt, combatArts, moves, type CombatArt, type Move } from "../combat";
import { encounter, type Realm, type Run } from "./encounter";
import { isOpening, openings, type Opening } from "./tactics";

// Preserve just the closest victory brought back, not every turn or a log of unclaimed prizes.
export interface CloseCall {
  month: number;
  realm: Realm;
  seed: number;
  layer: number;
  hp: number;
  maxHp: number;
  turns: number;
  last: Move | CombatArt | Opening;
}
export function closerWin(
  old: CloseCall | undefined,
  r: Run,
  month: number,
  realm: Realm,
  seed: number,
) {
  const { hp, maxHp, turn } = r.battle;
  if (
    !maxHp ||
    hp <= 0 ||
    hp * 4 > maxHp ||
    r.outcome !== "win" ||
    (old && old.hp / old.maxHp <= hp / maxHp)
  )
    return;
  return {
    month,
    realm,
    seed,
    layer: r.layer,
    hp,
    maxHp,
    turns: turn,
    last: r.opener ?? r.art ?? (r.previous as Move),
  };
}
export function validCloseCall(c: CloseCall, month: number, realm: number) {
  return (
    !!c &&
    typeof c === "object" &&
    !Array.isArray(c) &&
    Object.keys(c).length === 8 &&
    [c.month, c.realm, c.seed, c.layer, c.hp, c.maxHp, c.turns].every(
      Number.isSafeInteger,
    ) &&
    c.month >= 0 &&
    c.month <= month &&
    c.realm >= 1 &&
    c.realm <= realm &&
    c.seed >= 1 &&
    c.seed <= 0xffffffff &&
    c.layer >= 0 &&
    c.layer <= 2 &&
    c.hp > 0 &&
    c.hp * 4 <= c.maxHp &&
    c.turns > 0 &&
    c.turns <= 6 &&
    typeof c.last === "string" &&
    (Object.hasOwn(moves, c.last) ||
      (Object.hasOwn(combatArts, c.last) && !isChainArt(c.last)) ||
      (isOpening(c.last) && c.realm >= 2 && c.layer > 0 && c.turns === 1))
  );
}
export function recall(c: CloseCall) {
  const enemy = encounter(c.realm, c.seed, c.layer);
  const move = isOpening(c.last)
    ? openings[c.last].name
    : Object.hasOwn(moves, c.last)
      ? moves[c.last as Move]
      : combatArts[c.last as CombatArt].name;
  return {
    title: "险胜 · " + enemy.name,
    line:
      "第" +
      c.turns +
      "合，以「" +
      move +
      "」击退" +
      enemy.name +
      "，余势 " +
      c.hp +
      " / " +
      c.maxHp +
      "。",
  };
}
