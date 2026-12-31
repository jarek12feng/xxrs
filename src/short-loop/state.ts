// The five volumes reserve this field in the shared state but never issue jobs.
export const freshShortLoops = () => ({
  work: null,
  completed: {},
  availableAt: {},
  fatigue: 0,
  fatigueAt: 0,
  last: "",
});
export type ShortLoops = ReturnType<typeof freshShortLoops>;

function emptyMap(value: unknown) {
  return !!value && typeof value === "object" &&
    Object.prototype.toString.call(value) === "[object Object]" && !Object.keys(value).length;
}

export function validShortLoops(value: unknown): value is ShortLoops {
  if (!value || typeof value !== "object" || Object.keys(value).length !== 6) return false;
  const s = value as ShortLoops;
  return s.work === null && emptyMap(s.completed) && emptyMap(s.availableAt) &&
    s.fatigue === 0 && s.fatigueAt === 0 && s.last === "";
}
