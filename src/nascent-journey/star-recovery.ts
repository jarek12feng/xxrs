import { validRival, moves, validSpirit, type RivalMemory, type Move, type SpiritPool } from "../combat";
import type { NascentJourney } from "./state";
export interface StarFight {
  rival?: RivalMemory;
  mode: "recovery" | "spar";
  previous?: Move;
  step: number;
  turn: number;
  hp: number;
  maxHp: number;
  shell: number;
  stability: number;
  tide: "near" | "far";
  carried: boolean;
  spirit: SpiritPool;
}
export interface StarRecovery {
  core: boolean;
  side: boolean;
  fight?: StarFight;
}
const int = (n: number, min: number, max: number) =>
  Number.isSafeInteger(n) && n >= min && n <= max;
const crane = "守桥云鹤";
export function validStar(j: NascentJourney, version = 163) {
  const r = j.starRecovery;
  if (r === undefined) return true;
  if (
    !r || !j.boat?.landed ||
    typeof r !== "object" ||
    typeof r.core !== "boolean" ||
    typeof r.side !== "boolean" ||
    (r.side && !r.core)
  )
    return false;
  const f = r.fight;
  if (f === undefined) return true;
  const growth = j.growth?.cultivation ?? -1;
  return (
    !!f &&
    j.location === "furnace" &&
    !j.travel &&
    ["spar", "recovery"].includes(f.mode) &&
    int(f.step, 0, 8) &&
    int(f.turn, 0, 79) &&
    (!Object.hasOwn(f, "previous") || (f.mode === "spar" && f.turn > 0 &&
      typeof f.previous === "string" && Object.hasOwn(moves, f.previous))) &&
    (f.mode === "spar" ? validRival(version, { ...f, enemy: f.shell }, crane, f.previous) : !Object.hasOwn(f, "rival")) &&
    f.step <= f.turn &&
    int(f.maxHp, 1, 100000) &&
    int(f.hp, 1, f.maxHp) &&
    ["near", "far"].includes(f.tide) &&
    int(f.shell, f.mode === "spar" ? 1 : 0, f.mode === "spar" ? 145 : 42) &&
    (f.mode !== "spar" ||
      (f.step === 0 &&
        f.stability === 100 &&
        !f.carried &&
        f.spirit?.field === 0)) &&
    int(f.stability, 1, 100) &&
    typeof f.carried === "boolean" &&
    (!f.carried || (f.mode === "recovery" && f.step >= 6 && f.turn > f.step)) &&
    validSpirit(f.spirit) &&
    (!f.spirit.echo || growth >= 600) &&
    (!f.spirit.field || growth >= 1200) &&
    (f.turn > 0 ||
      (f.spirit.points === 4 &&
        !f.spirit.echo &&
        !f.spirit.field &&
        f.hp === f.maxHp &&
        f.stability === 100))
  );
}
