// Scene plates are selected from the displayed location. The final blow can
// still be playing after the command has moved the player to the next room.
export const lizhaoLandscapes = {
  harbor: "/art/world-story/golden/tide-dike-council.webp",
  outer: "/art/secret-realms/divide.webp",
  inner: "/art/lizhao/lotus-pool.webp",
  chamber: "/art/world-story/lizhao/chamber.webp",
  bay: "/art/review-fixes/fuchao-bay.webp",
} as const;

export function returningTideHall(depth: number) {
  return depth > 0 ? "/art/secret-realms/mirror.webp" : "/art/secret-realms/pearl.webp";
}

export const qiTrialLandscapes = {
  medicine: "/art/secret-realms/herb-trail.webp",
  wander: "/art/secret-realms/bronze-pass.webp",
  sect: "/art/secret-realms/knife-yard.webp",
} as const;

export function qiPassage(gates: number, node: number, destination: string) {
  if (node !== 1) return destination;
  return gates === 0 ? "/art/secret-realms/badger.webp" : "/art/secret-realms/stone-gallery.webp";
}
