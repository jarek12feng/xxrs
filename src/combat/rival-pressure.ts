import type { Move } from "./types";

// Compare in battle units, including encounters whose displayed vigor is scaled.
export function rivalUnderPressure(remaining: number, maximum: number) {
  return remaining > 0 && remaining * 100 <= maximum * 35;
}

// Each opponent reads the last committed stance. The value is the response
// to the new attack, never a forced action on the player's behalf.
const press: Readonly<Record<Move, Move>> = {
  guard: "discern",
  discern: "strike",
  strike: "guard",
};
const draw: Readonly<Record<Move, Move>> = {
  guard: "strike",
  strike: "discern",
  discern: "guard",
};
export const rivalResponses = { press, draw } as const;
