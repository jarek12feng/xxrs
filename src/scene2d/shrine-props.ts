import { coveredArtworkPoint, groundScale } from "./stage-geometry";

const shrineWidth = 1536;
const shrineHeight = 1024;

export function shrineGateCenter(width: number, height: number) {
  return coveredArtworkPoint(width, height, shrineWidth, shrineHeight, { x: 59.4, y: 39 });
}

export function shrineGateArea(width: number, height: number) {
  const topLeft = coveredArtworkPoint(width, height, shrineWidth, shrineHeight, { x: 51, y: 24 });
  const bottomRight = coveredArtworkPoint(width, height, shrineWidth, shrineHeight, { x: 67, y: 60 });
  const left = Math.min(width - 44, Math.max(0, topLeft.x));
  const top = Math.min(height - 44, Math.max(0, topLeft.y));
  return {
    left,
    top,
    width: Math.max(44, Math.min(width, bottomRight.x) - left),
    height: Math.max(44, Math.min(height, bottomRight.y) - top),
  };
}

export function shrineHerbsArea(width: number, height: number, anchor: { x: number; y: number }) {
  const unit = Math.min(width / 1200, height / 760);
  const footY = (anchor.y / 100) * height;
  const spriteSize = 90 * unit * groundScale(footY, height);
  const hitSize = Math.max(44, spriteSize);
  return {
    left: (anchor.x / 100) * width - hitSize / 2,
    top: footY - (spriteSize + hitSize) / 2,
    width: hitSize,
    height: hitSize,
  };
}
