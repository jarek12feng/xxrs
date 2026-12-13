import type { State } from "../world";

export function worldSeason(month: number) {
  return (["spring", "summer", "autumn", "winter"] as const)[Math.floor(month % 12 / 3)]!;
}

export function quayPosts(s: State) {
  const since = s.outerSea.notice;
  const relief = since != null && s.month >= since && Math.floor((s.month - since) / 3) % 2 === 1;
  return relief ? { gu: 57, ye: 42 } : { gu: 43, ye: 57 };
}

export function ferryLandscape(s: State) {
  const since = s.outerSea.notice;
  return since != null && s.month - since >= 20 * 12
    ? "/art/world-evolution/quay-renewed-v1.webp" : "/art/outer-sea/ferry.webp";
}
