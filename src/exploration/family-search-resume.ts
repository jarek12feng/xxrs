import type { Place, State } from "../world";

const key = "xxrs-family-search-v1";
type StoragePort = Pick<Storage, "getItem" | "setItem" | "removeItem">;

// Keep the last open page tied to the committed save, including choices made in the same month.
function snapshot(s: State) {
  return JSON.stringify([s.name, s.life, s.realm, s.month, s.seed, s.seen.at(-1), s.journey.maps]);
}

export function readFamilySearch(s: State, storage: StoragePort): Place | null {
  if (s.status !== "alive" || s.pending || s.social.scene) return null;
  try {
    const value = JSON.parse(storage.getItem(key) || "null");
    if (value?.snapshot !== snapshot(s)) return null;
    const place = value.place;
    return place === "valley" || place === "peak" || place === "sea" ? place : null;
  } catch { return null; }
}

export function rememberFamilySearch(s: State, place: Place, storage: StoragePort) {
  try { storage.setItem(key, JSON.stringify({ snapshot: snapshot(s), place })); }
  catch { /* Browser preferences can be unavailable. */ }
}

export function forgetFamilySearch(storage: StoragePort) {
  try { storage.removeItem(key); }
  catch { /* Closing the view is still possible without browser preferences. */ }
}
