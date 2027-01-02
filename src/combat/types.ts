export const moves = {
  guard: "守势化劲",
  strike: "破绽反击",
  discern: "凝神辨影",
} as const;
export type Move = keyof typeof moves;
export interface BattleState {
  rival?: import("./rivals").RivalMemory;
  rhythm?: string;
  cadence?: string;
  flanks?: true | "watch";
  inscription?: import("./accord").AccordTool;
  flow?: "open" | "primed";
  combatScale?: number;
  enemyScale?: number;
  maxHp?: number;
  maxEnemy?: number;
  hp: number;
  enemy: number;
  turn: number;
}
export interface CombatPower {
  hp: number;
  damage: number;
  armor: number;
}
export interface CombatEncounter {
  realm?: 0 | 1 | 2 | 3;
  stage?: number;
  hp: number;
  attack: number;
  pattern: readonly Move[];
  coreOpen?: boolean;
  /** Visible encounter state may offer several valid responses instead of a fixed rotation. */
  responses?: readonly Move[];
}
export interface CombatProfile {
  artBonus?: { damage: number; protection: number; source: string };
  ascendant?: import("./ascendant").Ascendant;
  power: CombatPower;
  main: string | null;
  mainActive: boolean;
  lantern: boolean;
  herbs: number;
  equipment: { damage: number; incoming: number; note: string };
  pressure?: {
    damageFactor: number;
    incomingExtra: number;
    gap: number;
    description: string;
  };
}
export interface TurnExchange {
  damage: number;
  incoming: number;
  healing: number;
  herbs: number;
}
export type BattleOutcome = "ongoing" | "win" | "loss";

export type CombatEffect =
  | "realm-guard"
  | "array-discern"
  | "inheritance"
  | "blade-counter"
  | "spring-guard"
  | "circulation"
  | "pact-manual";

/** Ordered data contributions; chapters select conditions, the engine applies arithmetic. */
export type CombatAdjustment =
  | {
      phase: "power";
      damage?: number;
      armor?: number;
      hp?: number;
      note?: string;
    }
  | {
      phase: "exchange";
      recovery?: number;
      preserve?: boolean;
      damage: number;
      incoming: number;
      note: string;
      sourceArt?: string;
      effects?: readonly CombatEffect[];
      whenCorrect?: boolean;
      /** Fraction of the final blow that crosses a surviving formation. */
      penetration?: number;
      /** Maximum fraction of the opponent's starting health lost this turn. */
      damageLimit?: number;
    }
  | { phase: "afterHealing"; incoming: number; note?: string };

export function correctResponse(e: CombatEncounter, turn: number, move: Move) {
  return e.responses ? e.responses.includes(move) : move === e.pattern[turn % e.pattern.length];
}
