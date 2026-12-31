import { type War } from "./record";
export function prize(w: War) {
  return (["gate", "furnace", "trialBank", "steles", "valley"] as const).find(
    (k) => w.claims[k],
  )!;
}
export function closeFeud(
  w: War,
  month: number,
  result: NonNullable<War["feud"]>,
) {
  w.closed = month;
  w.feud = result;
  if (result === "exile" || result === "defeated") w.losses.furnace = month;
}
