/** Presentation-only route selection. No travel costs, RNG or saved state. */
export function hasRiverSnowFlight(from: string, to: string, mode: string) {
  return (
    mode === "flight" &&
    ((from === "estate" && to === "snow") ||
      (from === "snow" && to === "estate"))
  );
}
export const flightDuration = 9000;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const ease = (n: number) => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};

const swordLoadEnd = 0.065;
export function swordFlightPose(progress: number, practice: boolean) {
  const p = clamp(progress);
  const pulse = (start: number, peak: number, end: number) =>
    ease((p - start) / (peak - start)) - ease((p - peak) / (end - peak));
  const load = pulse(0, swordLoadEnd, 0.24);
  const upright = ease((p - 0.14) / 0.17);
  const gust = practice ? 1 : 0.48;
  const brace = gust * pulse(0.415, 0.475, 0.59);
  const weight = load + brace * 0.9 - upright;
  const pitch = -3.5 * pulse(swordLoadEnd, 0.17, 0.31)
    + gust * (3.8 * pulse(0.37, 0.43, 0.51) - 1.3 * pulse(0.46, 0.52, 0.60))
    + 1.8 * pulse(0.79, 0.85, 0.94);
  const wind = (0.26 * Math.sin(8 * Math.PI * p) + gust * pulse(0.43, 0.50, 0.64))
    * ease(p / 0.18) * (1 - ease((p - 0.80) / 0.14));
  // The map's red/green/blue channels weight torso, front knee and loose ends.
  const matrix = `${-0.46 * weight} ${-0.18 * weight} ${0.12 * wind} 0 .5
                  ${-0.22 * weight} ${-0.08 * weight} ${0.38 * wind} 0 .5
                  0 0 0 0 0
                  0 0 0 0 1`;
  const liftProgress = p < 0.2 ? 0.2 * clamp((p - swordLoadEnd) / (0.2 - swordLoadEnd)) : p;
  return { pitch, matrix, liftProgress };
}

/** One step on lift, two long strides aloft, then bring the trailing boot in. */
export function nascentStrideFrame(progress: number) {
  const p = clamp(progress);
  const steps = p < 0.2 ? p / 0.2
    : p < 0.82 ? 1 + (p - 0.2) / 0.31
    : 3 + Math.min(0.74, (p - 0.82) / 0.16);
  const beat = steps % 1;
  const row = Math.floor(steps) % 2;
  // Hold the planted foot during the glide, then draw the other knee through.
  const column = beat < 0.15 ? 0 : beat < 0.56 ? 1 : beat < 0.76 ? 2 : 3;
  const transfer = ease((beat - 0.08) / 0.32) * (1 - ease((beat - 0.48) / 0.52));
  const lift = Math.sin(Math.PI * ease((beat - 0.46) / 0.54));
  return { row, column, x: 4 * transfer, y: 1.2 * transfer - 1.8 * lift };
}

export function flightFrame(progress: number, landing = { x: 54, y: 78 }, airborne = true) {
  const p = clamp(progress);
  const cruise = airborne ? ease((p - .2) / .45) : 0;
  const rise = ease(p / 0.2),
    approach = ease((p - 0.65) / 0.24),
    land = ease((p - 0.82) / 0.18);
  return {
    phase:
      p >= 1
        ? "arrived"
        : p < 0.2
          ? "takeoff"
          : p < 0.65
            ? "cruise"
            : p < 0.86
              ? "approach"
              : "landing",
    departure: 1 - ease((p - 0.04) / 0.16),
    destination: approach,
    x: (30 + rise * 9 + cruise * 14 + approach) * (1 - land) + landing.x * land,
    y: 76 - rise * 26 - 5 * Math.sin(Math.PI * cruise) + land * (landing.y - 50),
    scale: 1 - rise * 0.2 + land * 0.08,
    landed: ease((p - 0.89) / 0.09),
    grounded: ease((p - 0.94) / 0.06),
    mist: Math.sin(Math.PI * p) * 0.65,
  };
}
