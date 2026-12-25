import type { BattleState, Move, TurnExchange } from "./types";

// A repeated spell counts as that spell, never as its underlying stance.
// Keep the actual identifiers stable across catalogue reorderings.
export function nextCadence(b: BattleState, move: Move, art?: string) {
  const recent = b.cadence ? b.cadence.split(".") : [];
  return [...recent, art || move].slice(-5).join(".");
}
export function readPattern(history?: string) {
  if (!history) return;
  const recent = history.split(".");
  if (recent.length < 4) return;
  // A change of stance buys one extra beat before a new pattern is read.
  const [a, b, c, d] = recent.slice(-4);
  if (a === c && b === d && (recent.length === 4 || recent[0] === b)) return a;
}
export function anticipated(b?: BattleState | null): Move | undefined {
  if (b?.flow) return;
  const move = readPattern(b?.cadence);
  if (!b || (move !== "guard" && move !== "strike" && move !== "discern"))
    return;
  // A single stance in these encounters already has its own consequence.
  if (
    ("toxin" in b || ("kind" in b && b.kind === "tribulation")) &&
    b.cadence?.split(".").every((id) => id === move)
  )
    return;
  return move;
}
export function readWarning(
  b: BattleState | null | undefined,
  move: Move,
  art?: unknown,
) {
  if (art || anticipated(b) !== move) return "";
  return "旧路已被封，换势或出招";
}
export function readBack<
  T extends TurnExchange & { note: string; correct: boolean },
>(b: BattleState, move: Move, art: unknown, q: T): T {
  if (art || move !== anticipated(b)) return q;
  // No kill, free recovery or herb use on a covered basic. A prepared
  // defence can still keep its damage reduction. Do not add a lethal hit.
  return {
    ...q,
    damage: 0,
    healing: 0,
    herbs: 0,
    correct: false,
    note: "对方已循前两势封住去路，旧招落空。换势或用功法、器物破局。",
  };
}
