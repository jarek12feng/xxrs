import { currents } from "./currents";
import { balance } from "./scales";
import { maze, solitaire } from "./grid";
import { voices, bridge } from "./echoes";
import type { Position, Puzzle, Board } from "./model";
import { order } from "./order";
import { numbers } from "./numbers";
import { water } from "./water";
import { rings } from "./rings";
export type { Board, Position, Puzzle } from "./model";
// The scene controls stakes and time. Here a move only changes the board.
export function puzzleBoard(spec: Puzzle, position: Position): Board {
  switch (spec.kind) {
    case "valves":
      return currents(position, spec.depth);
    case "balance":
      return balance(position);
    case "maze":
      return maze(position);
    case "solitaire":
      return solitaire(position);
    case "voices":
      return voices(position);
    case "bridge":
      return bridge(position);
    case "order":
      return order(position, spec.labels);
    case "numbers":
      return numbers(position);
    case "jars":
      return water(position, spec.labels);
    case "rings":
      return rings(position, spec.labels);
  }
}
export function validPosition(spec: Puzzle, p: Position) {
  if (
    !p ||
    !Number.isSafeInteger(p.seed) ||
    p.seed < 0 ||
    !Array.isArray(p.moves) ||
    p.moves.length > 11
  )
    return false;
  const moves: number[] = [];
  for (const i of p.moves) {
    if (
      !puzzleBoard(spec, { seed: p.seed, moves }).actions.some(
        (a) => a.id === i,
      )
    )
      return false;
    moves.push(i);
  }
  return true;
}
