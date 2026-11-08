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
  last: string;
}
export const freshShortLoops = (): ShortLoops => ({
  work: null,
  completed: {},
  availableAt: {},
  last: "",
});
export function validShortLoops(
  x: unknown,
  known: readonly string[],
): x is ShortLoops {
  if (!x || typeof x !== "object") return false;
  const v = x as ShortLoops;
  const count = (map: unknown) =>
    !!map &&
    typeof map === "object" &&
    Object.entries(map as Record<string, unknown>).every(
      ([key, n]) =>
        known.includes(key) &&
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
  if (v.work === null) return true;
  const w = v.work;
  return (
    !!w &&
    typeof w === "object" &&
    known.includes(w.def) &&
    Number.isSafeInteger(w.step) &&
    w.step >= 0 &&
    Number.isSafeInteger(w.strain) &&
    w.strain >= 0 &&
    w.strain <= 99
  );
}
