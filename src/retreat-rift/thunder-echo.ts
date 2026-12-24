import { combatArts, moves, type CombatArt, type Move } from "../combat";
import type { State } from "../world";

// The last cast leaves a trace across layers. Only a successful basic
// response releases it. Repeating the cast spends it on backlash instead.
const repeat = { damage: -44, incoming: 24 };
const rootPower = 48;
const imprints = {
  swordRush: { sign: "雷丝缠上剑尾", release: "收剑断雷", damage: 12 },
  springBind: { sign: "电光沿根须倒流", release: "松根引电", damage: 54 },
  qiWave: { sign: "云底响起第二声气刃", release: "听回声散雷", damage: 12 },
} as const;
const block = 6;
export type Imprint = keyof typeof imprints;

function remembers(s: State) {
  return s.realm === 3 && s.version >= 139 && (s.rift?.phase !== "active" || s.rift.rules === 4 || s.rift.rules === 5 || s.rift.rules === 6 || s.rift.rules === 7 || s.rift.rules === 8);
}

export function canRoot(s: State) {
  return remembers(s) && s.journey.main === "spring";
}

export function thunderEcho(s: State, held: Imprint | undefined, art: CombatArt | undefined, counter: Move | undefined) {
  if (!remembers(s)) return;
  if (held && held === art)
    return { next: undefined, ...repeat, effect: "劫雷循招反噬" };
  if (!art && held && combatArts[held].move === counter) {
    const { damage, release } = imprints[held];
    return { next: undefined, damage, incoming: -block, effect: release };
  }
  const next = art && Object.hasOwn(imprints, art) ? art as Imprint : held;
  // Apply before the binding's 0.65 multiplier. A borrowed knot already
  // retains its full force and does not get this main-technique bonus.
  if (art === "springBind" && counter === "guard" && canRoot(s))
    return { next, damage: rootPower, incoming: 0, effect: "青根接雷" };
  return { next, damage: 0, incoming: 0, effect: "" };
}

export function thunderWarning(held: Imprint, scale: number) {
  const cast = combatArts[held];
  const { sign, damage } = imprints[held];
  return sign + "。再用" + cast.name + "，基础削势 −" + (-repeat.damage * scale) +
    "、承伤 +" + (repeat.incoming * scale) + "。以「" + moves[cast.move] + "」破招可散雷，削势 +" +
    (damage * scale) + "、承伤 −" + (block * scale) + "。";
}
