import {
  type Context,
  ease,
  light,
  mist,
  plate,
} from "../horizon-cinema/layers";

export type Appearance = "male" | "female";
type Pose = 0 | 1 | 2 | 3;

// Feet, not the geometric center of the billowing sleeve, anchor each drawing.
export function actor(c: Context, sheet: HTMLImageElement, gender: Appearance) {
  const centers =
    gender === "male" ? [316, 822, 1360, 1911] : [315, 809, 1346, 1911];
  return (pose: Pose, x: number, y: number, height: number) => {
    c.save();
    const scale = height / 702;
    c.fillStyle = "#241a1d80";
    c.beginPath();
    c.ellipse(x - 11 * scale, y, 149 * scale, 16 * scale, 0, 0, Math.PI * 2);
    c.fill();
    const left = pose * 543;
    c.drawImage(
      sheet,
      left,
      0,
      543,
      724,
      x + (left - centers[pose]) * scale,
      y - 710 * scale,
      543 * scale,
      724 * scale,
    );
    c.restore();
  };
}

export function air(c: Context, t: number, count = 48) {
  c.save();
  c.fillStyle = "#ffefbe";
  const alpha = c.globalAlpha;
  for (let i = 0; i < count; i++) {
    const d = 1 + (i % 4);
    c.globalAlpha = alpha * (0.36 + 0.33 * Math.sin(i + t * 1.8));
    c.beginPath();
    c.arc(
      ((i * 173 + t * d * 9) % 1660) - 30,
      940 - ((i * 127 + t * d * 14) % 980),
      0.6 * d,
      0,
      Math.PI * 2,
    );
    c.fill();
  }
  c.restore();
}

export function threshold(
  c: Context,
  gate: HTMLImageElement,
  cloud: HTMLImageElement,
  draw: ReturnType<typeof actor>,
) {
  // Phase zero is shared by the end of the return and all three possible departures.
  return (phase: number, look = 0, leave = 0, vanish = 0) => {
    const approach = ease(-phase, 5.4, 11.6);
    const cover = ease(-phase, 10, 15.5);
    // At each footfall both feet briefly align before the other heel lifts.
    const walk =
      approach > 0
        ? Math.max(0, (phase + 11.6) / 1.04)
        : leave > 0
          ? (phase - 15.45) / 1.15
          : 0;
    const step = Math.sin(walk * Math.PI);
    const walking = Math.abs(step) > 0.23;
    const pose = look > 0.58 ? 0 : walking ? (step > 0 ? 2 : 3) : 1;
    const h = 215 + approach * 301 - 67 * leave;
    const y = 590 + 222 * approach - 32 * leave;
    const t = 20 + phase;
    const z = 1.08 + 0.08 * Math.sin(phase * 0.28) + look * 4.82 + leave * 0.53;
    c.save();
    c.translate(800 - look * 200, 450);
    c.scale(z, z);
    c.translate(-800, -450 + look * 25);
    plate(c, gate, 1);
    const spread = 630 - 350 * cover + 61 * Math.sin(t * 0.44);
    for (const sign of [-1, 1])
      mist(c, cloud, 800 + sign * spread, 476 + sign * 35, 1120, 0.68);
    light(c, 800, 449, 350, 0.38 + vanish * 0.5);
    c.save();
    c.globalAlpha *= 1 - vanish;
    draw(
      pose,
      800 + step * h * 0.016,
      y - h * 0.017 * step * step,
      h + Math.sin(t * 2.42),
    );
    c.restore();
    c.restore();
    light(c, 800 + look * 511, 416, 467 + vanish * 660, 0.19 + vanish * 0.81);
    air(c, t, 76);
    const close = cover + vanish * 0.54;
    for (const sign of [-1, 1])
      mist(
        c,
        cloud,
        800 + sign * (1015 - close * 812),
        530 + sign * 61,
        1910 + close * 1030,
        0.35 + 0.64 * close,
      );
  };
}

export function veil(c: Context, strength: number, color = "#edeadf") {
  if (strength <= 0) return;
  c.save();
  c.globalAlpha *= strength;
  c.fillStyle = color;
  c.fillRect(0, 0, 1600, 900);
  c.restore();
}
