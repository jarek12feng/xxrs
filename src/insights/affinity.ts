import type { Vessel } from "./lessons";

// Only the weapon of the prepared form can resonate. The trigger uses
// public condition and health before the exchange, never the next roll.
type Condition =
  "opening" | "follow" | "pressed" | "finish" | "full" | "hurt" | "turn";
type Affinity = [string, Condition, number, number, number];
const names: Record<Condition, string> = {
  opening: "头两合",
  follow: "连用同招",
  pressed: "自身气势至多一半",
  finish: "敌势至多一半",
  full: "敌势尚足一半",
  hurt: "气势有损时",
  turn: "换招时",
};
const arts: Record<Vessel, Affinity> = {
  sword: ["鸣锋", "opening", 5, 0, 0],
  vial: ["回露", "hurt", 0, 0, 5],
  cord: ["回索", "turn", 2, -3, 0],
  bell: ["暮震", "follow", 3, -5, 0],
  mirror: ["双照", "turn", 4, -2, 0],
  tideBlade: ["断潮", "finish", 10, 0, 0],
  tideSeal: ["镇浪", "full", 1, -7, 0],
  spiritPearl: ["澄心", "hurt", 1, -3, 4],
  ringing: ["追声", "opening", 8, -2, 0],
  frostGlass: ["霜返", "turn", 6, -5, 0],
  spiritLamp: ["灯续", "pressed", 0, -5, 9],
  case: ["出匣", "full", 9, 2, 0],
  drum: ["擂潮", "turn", 11, 0, 3],
  banner: ["聚魂", "pressed", 6, -3, 6],
  jade: ["叠岳", "turn", 5, -9, 0],
  sky: ["越隙", "turn", 13, -3, 0],
};
export function affinityHint(id: Vessel) {
  const [name, condition, hit, guard, heal] = arts[id];
  return (
    name +
    " · " +
    names[condition] +
    "破招" +
    (hit ? "增伤" : "") +
    (guard < 0 ? "卸力" : guard > 0 ? "并受反震" : "") +
    (heal ? "回气" : "")
  );
}
export function affinity(
  id: Vessel,
  turn: number,
  prev: string,
  move: string,
  low: number,
  remain: number,
) {
  const [name, when, damage, incoming, recovery] = arts[id];
  const active = {
    opening: turn < 2,
    follow: move === prev,
    pressed: low >= 0.5,
    finish: remain <= 0.5,
    full: remain >= 0.5,
    hurt: low > 0,
    turn: !!prev && prev !== move,
  };
  if (active[when]) return { name, damage, incoming, recovery };
}
