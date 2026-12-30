import type { Move } from "./types";

export const ascendants = {
  jade: {
    name: "山河砚",
    tier: "灵宝",
    art: "镇岳回澜",
    damage: 2,
    armor: 5,
    hint: "反击或辨影后转守，砚中青山卸去六成余劲，至多十二点基础伤害。反震多削四点基础气势，另加卸去的余劲。护婴时先攻后守，可封雷。",
  },
  sky: {
    name: "太虚梭",
    tier: "通天灵宝",
    art: "裂隙穿星",
    damage: 7,
    armor: 2,
    hint: "守势或辨影后反击，穿隙多削十点基础气势。破招时避开至多八点基础伤害，气势只剩三成或更低时，再避开余劲的一半。裂界时先辨后攻，可贯隙。",
  },
} as const;
export type Ascendant = keyof typeof ascendants;

export function atEscapeThreshold(hp: number, maxHp: number) {
  return maxHp > 0 && hp * 10 <= maxHp * 3;
}

export function ascendantTrigger(id: Ascendant, previous: string, move: Move): boolean {
  return id === "jade"
    ? move === "guard" && (previous === "strike" || previous === "discern")
    : id === "sky" && move === "strike" && (previous === "guard" || previous === "discern");
}

// Operate once in base units, after the chosen art and before realm pressure and spirit orders.
// Only the remaining force is available for reflection. Never borrow damage from a later hazard.
export function ascendantReaction(
  id: Ascendant | null | undefined,
  previous: string,
  move: Move,
  correct: boolean,
  incoming: number,
  hp: number,
  maxHp: number,
) {
  if (!id || !ascendantTrigger(id, previous, move)) return;
  const force = Math.floor(Math.max(0, incoming));
  const low = atEscapeThreshold(hp, maxHp);
  let blocked = 0;
  if (id === "jade") blocked = Math.min(12, Math.floor(force * 0.6));
  else if (correct) {
    blocked = Math.min(8, force);
    if (low) blocked += Math.floor((force - blocked) / 2);
  }
  const damage = id === "jade" ? 4 + blocked : 10;
  const item = ascendants[id];
  const note =
    "「" +
    item.name +
    "·" +
    item.art +
    "」" +
    (id === "sky" && correct && low ? "险中遁形，" : "") +
    (blocked ? (id === "jade" ? "镇浪" : "穿隙") + "承伤 −" + blocked + "，" : "") +
    "削势 +" +
    damage +
    "。";
  return { damage, blocked, note };
}
