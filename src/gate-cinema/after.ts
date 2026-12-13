import {
  type Context,
  ease,
  light,
  mist,
  plate,
} from "../horizon-cinema/layers";
import { type actor, air } from "./threshold";

export function homeward(
  c: Context,
  path: HTMLImageElement,
  cloud: HTMLImageElement,
  draw: ReturnType<typeof actor>,
  t: number,
) {
  const u = Math.max(0, (t - 15.9) / 9.1);
  const distance = 1 - (1 - u) ** 1.66;
  const walk = u * 8,
    step = Math.sin(walk * Math.PI);
  const x = 676 - 157 * distance + 49 * Math.sin(distance * 5.7);
  const y = 838 - 338 * distance;
  const h = 422 - 308 * distance;
  const z = 1.44 - 0.42 * ease(t, 11.5, 25);
  c.save();
  c.translate(815 * (1 - z), 481 * (1 - z));
  c.scale(z, z);
  plate(c, path, 1);
  mist(c, cloud, 498 + (t - 12) * 32, 389, 996, 0.4);
  mist(c, cloud, 1514 - (t - 12) * 21, 338, 969, 0.42);
  light(c, 1080, 177, 524, 0.31 + 0.06 * Math.sin(t));
  for (const [lx, ly] of [
    [1254, 405],
    [1440, 493],
    [1473, 379],
    [968, 497],
  ])
    light(c, lx, ly, 64, 0.43 + 0.13 * Math.sin(t * 3 + lx));
  draw(
    Math.abs(step) < 0.23 ? 1 : step > 0 ? 2 : 3,
    x + step * h * 0.022,
    y - step * step * h * 0.016,
    h,
  );
  c.restore();
  // Separate planes of autumn leaves drift at different speeds past the camera.
  for (let i = 0; i < 31; i++) {
    const age = (i * 0.3751 + t * (0.075 + (i % 5) * 0.024)) % 1;
    const r = 4 + (i % 6) * 1.7;
    c.save();
    c.translate(
      1630 - i * 47 - age * 620 + 80 * Math.cos(age * 12 + i),
      -90 + 1060 * age,
    );
    c.rotate(i + age * 5.7);
    c.scale(r, r * Math.cos(i + age * 9.1));
    c.fillStyle = i % 3 === 0 ? "#a93217d4" : "#ce611bba";
    c.beginPath();
    c.moveTo(-1, 0);
    c.quadraticCurveTo(-0.48, -0.92, 1, 0);
    c.quadraticCurveTo(0.15, 0.88, -1, 0);
    c.fill();
    c.restore();
  }
}

export function footprints(c: Context, prints: HTMLImageElement, t: number) {
  const z = 1.18 - 0.17 * ease(t, 22, 31);
  c.save();
  c.translate(800 * (1 - z), 520 * (1 - z));
  c.scale(z, z);
  plate(c, prints, 1);
  light(c, 638, 138, 716, 0.71 - 0.08 * (t - 23.5));
  const dt = t - 28;
  c.fillStyle = "#fff2c5";
  if (dt >= -0.52 && dt < 0) {
    c.beginPath();
    c.ellipse(
      831,
      570 + 1600 * dt + 690 * dt * dt,
      3.1,
      8.3,
      0,
      0,
      2 * Math.PI,
    );
    c.fill();
  }
  for (let i = 0; i < 3; i++) {
    const age = dt - i * 0.17;
    if (age <= 0) continue;
    const r = 94 * age;
    c.globalAlpha = 0.86 * (1 - ease(age, 0, 1.62));
    c.beginPath();
    c.ellipse(831, 570, r, 0.36 * r, -0.1, 0, 2 * Math.PI);
    c.strokeStyle = "#fff1c5";
    c.lineWidth = 1.9;
    c.stroke();
  }
  c.restore();
  air(c, t, 32);
}
