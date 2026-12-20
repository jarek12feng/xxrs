export const ferryPouchArt = "/art/initiation/ferry-herb-pouch.webp";

/** Keep both ends within arm's reach of the same stone. */
export function ferryPouchPoint(landed: boolean) {
  return landed ? { x: 43.5, y: 84 } : { x: 45.5, y: 82 };
}

export function ferryArrivalFoot() {
  return { x: 40, y: 82 };
}

const ease = (v: number) => {
  const t = Math.min(1, Math.max(0, v));
  return t * t * (3 - 2 * t);
};

/** One clock for the character and the knot. Reach first, lift clear of the
 * stones, then release the weight before standing up. */
export function pouchLiftFrame(ms: number) {
  const reach = ease(ms / 200) - ease((ms - 880) / 220);
  const carry = ease((ms - 320) / 470);
  const lift = ease((ms - 240) / 260) - ease((ms - 530) / 290);
  const from = ferryPouchPoint(true), to = ferryPouchPoint(false);
  return {
    x: from.x + (to.x - from.x) * carry,
    y: from.y + (to.y - from.y) * carry - 2.3 * lift,
    reach, lift, carry, done: ms >= 1100,
  };
}
