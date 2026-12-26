export const ferryPouchArt = "/art/initiation/ferry-herb-pouch.webp";

export const ferryCarryArt = "/art/initiation/youth-parcel.webp";

// From the puddle by the mooring to the raised strip in the middle of the quay.
export function ferryPouchPoint(landed: boolean) {
  return landed ? { x: 27.5, y: 85 } : { x: 45.5, y: 82 };
}

export function ferryArrivalFoot(landed = true) {
  const { x, y } = ferryPouchPoint(landed);
  return { x: x - 5.5, y };
}

// Anchors in the six 512px cells. The parcel is part of the drawing from
// the moment fingers wrap around the cloth until they release it.
const feet = [[236,480], [154,485], [196,478], [248,498], [217,498], [248,498]] as const;
const beats = [
  [160, 0], [370, 1], [530, 2],
  [680, 4], [880, 3], [1080, 4], [1280, 5], [1410, 4],
  [1560, 2], [1760, 1], [1920, 0],
] as const;

export function pouchLiftFrame(ms: number) {
  const beat = beats.find(([until]) => ms < until);
  const pose = beat?.[1] ?? 0;
  const [footX, footY] = feet[pose];
  const t = Math.min(1, Math.max(0, (ms - 500) / 910));
  const from = ferryArrivalFoot(true), to = ferryArrivalFoot(false);
  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t,
    pose, footX, footY, holding: pose !== 0, placed: t === 1, done: !beat,
  };
}
