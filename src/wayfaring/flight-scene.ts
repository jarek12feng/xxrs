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
export function flightFrame(progress: number, landing = { x: 54, y: 78 }) {
  const p = clamp(progress);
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
    x: (30 + rise * 17 + approach * 7) * (1 - land) + landing.x * land,
    y: 76 - rise * 26 + land * (landing.y - 50),
    scale: 1 - rise * 0.2 + land * 0.08,
    landed: ease((p - 0.89) / 0.09),
    grounded: ease((p - 0.94) / 0.06),
    mist: Math.sin(Math.PI * p) * 0.65,
  };
}
