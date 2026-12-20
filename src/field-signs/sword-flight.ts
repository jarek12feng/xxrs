// The sword begins over the river, then vanishes into the mist above the steps.
// Coordinates mark the blade, not the upper left corner of the sprite.
export function swordFlight(ms: number) {
  const t = Math.min(1, Math.max(0, (ms - 650) / 5000));
  // Project a constant retreat in depth. Distance, apparent speed and
  // silhouette diminish together as the rider approaches the vanishing point.
  const p = t / (.33 + .67 * t);
  const climb = p * p * (3 - 2 * p);
  const x = -.15 + .81 * p;
  const y = .643 - .45 * climb;
  const size = 1 - .925 * p;
  const angle = -4 - 18 * Math.sin(Math.PI * p);
  const opacity = Math.min(1, (1 - t) * 3.5);
  return { x, y, size, angle, opacity };
}

export type SwordGaze = { direction: 1 | -1; tilt: number };

/** A small lean about the planted knee follows the elevation of the sword.
 * Keep the final gaze on the ridge until the boy has finished speaking. */
export function swordGaze(x: number, y: number, aspect: number): SwordGaze {
  const direction = x < .4 ? -1 : 1;
  const elevation = Math.atan2(.63 - y, Math.abs(x - .4) * aspect);
  const tilt = Math.round(Math.max(-7, Math.min(5, 4 - elevation * 9)));
  return { direction, tilt: direction * tilt };
}
