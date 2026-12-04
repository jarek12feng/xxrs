export const ferryPouchArt = "/art/initiation/ferry-herb-pouch.webp";

/** Foot positions on the near bank, expressed as percentages of the opening stage. */
export function ferryPouchPoint(landed: boolean) {
  return landed ? { x: 40, y: 83 } : { x: 50, y: 79 };
}

export function ferryArrivalFoot(landed: boolean) {
  const pouch = ferryPouchPoint(landed);
  return { x: pouch.x - 5, y: pouch.y + 1 };
}
