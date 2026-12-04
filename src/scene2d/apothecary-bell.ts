import type Phaser from "phaser";
import { soundCues } from "../sound-cues";
import { coveredArtworkPoint } from "./stage-geometry";

const artwork = { width: 1672, height: 941 };

// The lip of the hanging bell in apothecary-floor-v1.png.
export function bellPosition(width: number, height: number) {
  return coveredArtworkPoint(width, height, artwork.width, artwork.height, { x: 43.3, y: 27.1 });
}

/** Include the bell and its tassel while keeping a usable target in smaller windows. */
export function bellHitArea(width: number, height: number) {
  const topLeft = coveredArtworkPoint(width, height, artwork.width, artwork.height, { x: 41.2, y: 20.5 });
  const bottomRight = coveredArtworkPoint(width, height, artwork.width, artwork.height, { x: 45.4, y: 35.4 });
  const hitWidth = Math.max(44, bottomRight.x - topLeft.x);
  const hitHeight = Math.max(44, bottomRight.y - topLeft.y);
  return {
    left: (topLeft.x + bottomRight.x - hitWidth) / 2,
    top: (topLeft.y + bottomRight.y - hitHeight) / 2,
    width: hitWidth,
    height: hitHeight,
  };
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
