import type Phaser from "phaser";
import { coveredArtworkPoint } from "./stage-geometry";

export type FerryPhase = "bells" | "path" | "call" | "answer" | "waiting" | "notice" | "approach" | "landed";

const thirdBell = 860;
const stairsMs = 1440;
const descentMs = stairsMs + 3600;
const atBoat = thirdBell + descentMs;
const answer = atBoat + 2400;
const answered = answer + 3800;
const approach = answered + 1500;
const approachMs = 1200;
const bend = stairsMs / descentMs;

function phaseAt(ms: number, searched: boolean): FerryPhase {
  if (ms === Infinity) return "landed";
  if (ms < thirdBell) return "bells";
  if (ms < atBoat) return "path";
  if (ms < answer) return "call";
  if (ms < answered) return "answer";
  if (!searched) return "waiting";
  if (ms < approach) return "notice";
  return ms < approach + approachMs ? "approach" : "landed";
}

export function ferryStep(ms: number, searched = false) {
  const phase = phaseAt(ms, searched);
  const toBasket = phase === "approach" || phase === "landed";
  const elapsed = ms - (toBasket ? approach : thirdBell);
  const t = Math.max(0, Math.min(1, elapsed / (toBasket ? approachMs : descentMs)));
  return {
    phase, t, toBasket,
    flip: toBasket || t >= bend,
    frame: phase === "path" || phase === "approach" ? Math.floor(elapsed / 120) % 8 : null,
    alpha: Math.max(0, Math.min(1, (ms - thirdBell) / 480)),
    scale: toBasket ? .78 + .22 * t : .43 + .35 * t,
  };
}

type Point = { x: number; y: number };
function cubic(a: Point, b: Point, c: Point, d: Point, t: number) {
  const u = 1 - t;
  return {
    x: u*u*u*a.x + 3*u*u*t*b.x + 3*u*t*t*c.x + t*t*t*d.x,
    y: u*u*u*a.y + 3*u*u*t*b.y + 3*u*t*t*c.y + t*t*t*d.y,
  };
}

export function approachFerry(
  guide: Phaser.GameObjects.Image,
  shadow: Phaser.GameObjects.Ellipse,
  width: number, height: number,
  report: (phase: FerryPhase) => void,
) {
  // Feet follow the painted steps in herb-ferry-arrival.webp. The railing
  // ends on the left, so both curves share a vertical tangent at the bend.
  const art = (x: number, y: number) =>
    coveredArtworkPoint(width, height, 1920, 1080, { x: x / 1920 * 100, y: y / 1080 * 100 });
  const start = art(1212, 469), upper = art(1212, 485), lower = art(1274, 506);
  const corner = art(1274, 532), landing = art(1274, 597), quay = art(955, 608);
  const boat = { x: width * .38, y: height * .60 };
  const { x, y, displayHeight } = guide;
  const offset = y - shadow.y;
  let elapsed = 0;
  let noticed = false;
  let last: FerryPhase | undefined;
  function advance(delta: number, searched = false) {
    // Once the cloth has flashed, further player movement cannot rewind it.
    if (searched && elapsed + delta >= answered) noticed = true;
    // Wait for the saved inspection, even if the player takes time to read.
    if (last === "waiting" && !noticed && delta !== Infinity) return false;
    elapsed += delta;
    if (!noticed && delta !== Infinity) elapsed = Math.min(elapsed, answered);
    const { phase, t, toBasket, frame, flip, alpha, scale } = ferryStep(elapsed, noticed);
    const { x: left, y: foot } = toBasket
      ? { x: boat.x + (x - boat.x) * t, y: boat.y + (y - boat.y) * t }
      : t < bend
        ? cubic(start, upper, lower, corner, t / bend)
        : cubic(corner, landing, quay, boat, (t - bend) / (1 - bend));
    if (frame === null) guide.setTexture("luchi");
    else guide.setTexture("luchi-walk", frame);
    guide.setOrigin(.5, frame === null ? 1 : .96).setFlipX(flip)
      .setScale(displayHeight * scale / guide.height).setPosition(left, foot)
      .setDepth(foot).setAlpha(alpha);
    shadow.setScale(scale).setPosition(left, foot - offset * scale)
      .setDepth(foot - 2).setAlpha(alpha);
    if (phase !== last) report(phase);
    last = phase;
    return phase === "landed";
  }
  advance(0);
  return advance;
}
