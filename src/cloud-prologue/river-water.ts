import { ease, light, type Context } from "../horizon-cinema/layers";

// Wave fronts advance at different depths. The sleeve clears the middle first,
// leaving the breakers at the edges just long enough to see them fall.
export function breakers(c: Context, tide: HTMLImageElement, t: number) {
  const rise = ease(t, .97, 2.85);
  if (!rise || t > 5.56) return;
  c.save();
  for (let i = 0; i < 3; i++) {
    const u = rise * (1 - ease(t, 4.88 + i * .06, 5.37 + i * .08));
    if (u <= 0) continue;
    const y = 600 + 182 * i + Math.sin(6 * t + i) * 27 * u;
    const h = (400 + 66 * i) * u;
    const x = 800 + Math.sin(3.5 * t + i) * 184;
    const w = 480 + 3100 * u;
    c.save();
    const gap = 1980 * ease(t, 4.94 + i * .03, 5.45 + i * .05);
    if (gap) {
      c.beginPath();
      c.rect(-200, 0, 2000, 1200);
      c.ellipse(800, 502, gap, gap * .61, 0, 0, Math.PI * 2);
      c.clip("evenodd");
    }
    c.globalAlpha = Math.min(1, u * 4);
    c.drawImage(tide, 0, 342, 1774, 352, x - w / 2, y - h, w, h);
    c.drawImage(tide, 0, 701, 1774, 186, 1600 - x - w / 2, y - h * .54, w, .58 * h);
    c.restore();
  }
  c.restore();
}

// Droplets stop in the air for one beat, then gravity takes over again.
export function spray(c: Context, t: number) {
  if (t < 1 || t > 6.6) return;
  const fall = Math.max(0, t - 5.54);
  const clock = Math.min(t, 4.95);
  c.save();
  c.fillStyle = "#effaff";
  for (let i = 0; i < 320; i++) {
    const age = (clock * .87 + i * .617) % 1;
    const speed = 520 + (i * 79 % 780);
    const x = 800 + Math.sin(i * 19) * (350 + age * 862 + fall * 120);
    const y = 750 - 370 * ease(t, 1.14, 2.73) - speed * age + 1280 * age ** 2 + 1540 * fall ** 2;
    const r = .75 + (i % 13) ** 2 * .028;
    c.globalAlpha = Math.sin(age * Math.PI) * .76 * ease(t, 1, 1.74);
    c.beginPath();
    c.ellipse(x, y, r, r * (1.26 + fall * 7), 0, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

export function stillWater(c: Context, t: number) {
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < 4; i++) {
    const u = ease(t, 4.91 + i * .055, 5.75 + i * .32);
    if (!u || u >= 1) continue;
    c.globalAlpha = (1 - u) * .61;
    c.strokeStyle = "#fff6d6";
    c.lineWidth = 5 - i;
    c.shadowBlur = 12;
    c.shadowColor = "#ffdf9f";
    c.beginPath();
    c.ellipse(800, 625, 1430 * u, 355 * u, 0, 0, Math.PI * 2);
    c.stroke();
  }
  c.shadowBlur = 0;
  for (let i = 0; i < 85; i++) {
    const y = 562 + (i * 43 % 334);
    const x = 977 + Math.sin(i) * (32 + (y - 562) * .69);
    c.globalAlpha = .59 * Math.sin(i * 26 + t * 2.3) ** 4;
    c.fillStyle = "#ffcb88";
    c.fillRect(x, y, (y - 510) / 20, 1.4);
  }
  c.restore();
  light(c, 975, 627, 270, .18);
}
