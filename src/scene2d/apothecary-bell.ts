import type Phaser from "phaser";
import { soundCues } from "../sound-cues";
import { coveredArtworkPoint } from "./stage-geometry";

// The lip of the hanging bell in apothecary-floor-v1.png.
export function bellPosition(width: number, height: number) {
  return coveredArtworkPoint(width, height, 1672, 941, { x: 43.3, y: 27.1 });
}

const strikes = soundCues["apothecary-bell"].starts.map(seconds => seconds * 1000);

export function drawBellResonance(
  ink: Phaser.GameObjects.Graphics, bell: { x: number; y: number }, unit: number, elapsed: number,
) {
  for (const strike of strikes) {
    const t = (elapsed - strike) / 780;
    if (t < 0 || t >= 1) continue;
    ink.lineStyle(2 * unit, 0xf2ce83, .72 * (1 - t));
    ink.strokeEllipse(bell.x, bell.y, (32 + 68 * t) * unit, (10 + 26 * t) * unit);
  }
}
