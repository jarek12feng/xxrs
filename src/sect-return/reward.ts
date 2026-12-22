import type { State } from "../world";
import type { Move } from "../combat";
export const vaultPool = {
  book: ["vaultFang", "vaultVeil"],
  artifact: ["vaultSeal", "vaultPearl"],
} as const;
export const treasures = {
  vaultFang: {
    name: "追印剑诀",
    tool: null,
    damage: 7,
    block: 0,
    shape: "cut",
    art: "items/manual-blade",
  },
  vaultVeil: {
    name: "藏峰真诀",
    tool: null,
    damage: 3,
    block: 5,
    shape: "wave",
    art: "items/manual-spring",
  },
  vaultSeal: {
    name: "镇潮印·摧山",
    tool: "tideSeal",
    damage: 9,
    block: 0,
    shape: "peak",
    art: "treasures/seal",
  },
  vaultPearl: {
    name: "定神珠·回照",
    tool: "spiritPearl",
    damage: 4,
    block: 6,
    shape: "eye",
    art: "items/spirit-lantern",
  },
} as const;
export type VaultKey = keyof typeof treasures;
export function vaultPrize(s: State) {
  const fact = s.proofChronicle?.entries.find((e) =>
    Object.hasOwn(treasures, e.fact),
  )?.fact;
  return fact && treasures[fact as VaultKey];
}
export function vaultNote(s: State) {
  const p = vaultPrize(s);
  if (!p) return "";
  const on = !p.tool || s.treasures.artifacts.includes(p.tool);
  return (
    p.name +
    (p.tool ? (on ? " · 法宝已出战" : " · 须派原法宝出战") : " · 自动习得") +
    "。第二合换招破势，伤害 +" +
    p.damage * 1000 +
    (p.block ? "，最多减伤 " + p.block * 1000 : "") +
    "。三宗争地按阵中计数，增伤 " +
    p.damage +
    (p.block ? "、减伤至多 " + p.block : "") +
    "。"
  );
}
export function vaultTurn(
  s: State,
  turn: number,
  previous: string,
  move: Move,
) {
  if (
    s.realm !== 3 ||
    turn !== 1 ||
    previous === move ||
    !["discern", "strike", "guard"].includes(previous)
  )
    return;
  const p = vaultPrize(s);
  if (p && (!p.tool || s.treasures.artifacts.includes(p.tool))) return p;
}
