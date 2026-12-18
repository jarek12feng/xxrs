import { hasArrived, flightStep, type FlightArchive } from "./flight-archives";
import type { State } from "../core";
import { build } from "../feedback/build";

export function demoBoundary(game: State | null) {
  if (build.edition !== "demo" || !game) return null;
  if (game.realm > 1) return "beyond";
  return hasArrived(game) ? "arrived" : null;
}

// Only dispatched actions may create archives. Imports and slot loads never start a journey.
export function flightArchive(before: State, after: State): FlightArchive | undefined {
  if (build.edition !== "demo") return;
  const flight = flightStep(before, after);
  if (flight) return { before, flight };
}
