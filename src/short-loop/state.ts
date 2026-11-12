/** A repeatable short loop: take a job, work it in a few on-site steps, collect. */
export interface ShortLoopWork {
  def: string;
  step: number;
  strain: number;
}
export interface ShortLoops {
  work: ShortLoopWork | null;
  completed: Record<string, number>;
  availableAt: Record<string, number>;
  /** Pressure carried into the next job, 0..SHORT_LOOP_FATIGUE_MAX. */
  fatigue: number;
  /** Month when fatigue was last settled; later months heal one point each. */
  fatigueAt: number;
  last: string;
}
export const SHORT_LOOP_FATIGUE_MAX = 4;
/** Study is an existing 0–4 ability value; repeat work never raises it past the cap. */
export const SHORT_LOOP_STUDY_MAX = 4;
export const freshShortLoops = (): ShortLoops => ({
  work: null,
  completed: {},
  availableAt: {},
  fatigue: 0,
  fatigueAt: 0,
  last: "",
});
/**
 * Pressure still carried at the current month, without mutating the save.
 * An open job's strain is the operative value; otherwise the stored cross-job
 * fatigue is. Both settle at the same `fatigueAt`, so idle months heal either.
 */
export function currentFatigue(s: {
  month: number;
  shortLoops: ShortLoops;
}): number {
  const sl = s.shortLoops;
  const work = sl.work;
  const fatigue =
    work && Number.isSafeInteger(work.strain)
      ? work.strain
      : Number.isSafeInteger(sl.fatigue)
        ? sl.fatigue
        : 0;
  const at = Number.isSafeInteger(sl.fatigueAt) ? sl.fatigueAt : s.month;
  return Math.max(
    0,
    Math.min(
      SHORT_LOOP_FATIGUE_MAX,
      fatigue - Math.max(0, s.month - at),
    ),
  );
}
/** Validation only needs the parts of a loop definition that bound saved work. */
export interface ShortLoopDefLike {
  readonly id: string;
  readonly steps: readonly unknown[];
  readonly failedAt: number;
}
export function validShortLoops(
  x: unknown,
  defs: readonly ShortLoopDefLike[],
  requireFatigue = true,
): x is ShortLoops {
  if (!x || typeof x !== "object") return false;
  const v = x as ShortLoops;
  const known = (id: string) => defs.find((d) => d.id === id);
  const count = (map: unknown) =>
    !!map &&
    typeof map === "object" &&
    Object.entries(map as Record<string, unknown>).every(
      ([key, n]) =>
        !!known(key) &&
        typeof n === "number" &&
        Number.isSafeInteger(n) &&
        n >= 0 &&
        n <= 1e9,
    );
  if (
    typeof v.last !== "string" ||
    v.last.length > 2000 ||
    !count(v.completed) ||
    !count(v.availableAt)
  )
    return false;
  const raw = v as { fatigue?: unknown; fatigueAt?: unknown };
  const hasFatigue = raw.fatigue !== undefined;
  const hasFatigueAt = raw.fatigueAt !== undefined;
  // v61 saves predate fatigue and carry neither field; v62 saves carry both.
  if (
    requireFatigue
      ? !hasFatigue || !hasFatigueAt
      : hasFatigue !== hasFatigueAt
  )
    return false;
  if (
    hasFatigue &&
    (!Number.isSafeInteger(raw.fatigue) ||
      (raw.fatigue as number) < 0 ||
      (raw.fatigue as number) > SHORT_LOOP_FATIGUE_MAX)
  )
    return false;
  if (
    hasFatigueAt &&
    (!Number.isSafeInteger(raw.fatigueAt) ||
      (raw.fatigueAt as number) < 0 ||
      (raw.fatigueAt as number) > 1e9)
  )
    return false;
  if (v.work === null) return true;
  const w = v.work;
  if (!w || typeof w !== "object") return false;
  const def = known(w.def);
  // A saved step must point at a real step, and pressure must still be below
  // the failure mark: reaching it clears the job in the rules layer.
  return (
    !!def &&
    Number.isSafeInteger(w.step) &&
    w.step >= 0 &&
    w.step < def.steps.length &&
    Number.isSafeInteger(w.strain) &&
    w.strain >= 0 &&
    w.strain < def.failedAt
  );
}
