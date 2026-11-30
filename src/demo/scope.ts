import type { State } from "../core";
import { build } from "../feedback/build";

export function demoBoundary(game: State | null) {
  if (build.edition !== "demo" || !game) return null;
  if (game.realm > 1) return "beyond";
  return game.status === "alive" && game.realm === 1 && game.wayfaring.swordFlight === "learned"
    ? "arrived"
    : null;
}
