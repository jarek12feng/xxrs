import type { State } from "./world";

/** An acquired manual may already be equipped by the learning command. */
export function techniqueReceiptAction(before: State, after: State) {
  const learned = after.journey.known.filter(
    (id) => !before.journey.known.includes(id),
  );
  if (!learned.length) return undefined;
  return learned.every(
    (id) => id === after.journey.main || id === after.journey.support,
  )
    ? "查看已装配功法与研习"
    : "比较并装配新功法";
}
