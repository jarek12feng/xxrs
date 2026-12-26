import { ease, type Context } from "../horizon-cinema/layers";

// Atlas rows: probe with its crew, the plume at the sill, and a lower breaker.
// Derive every trajectory from score time, including after a pause or dropped frame.
export function surge(c: Context, t: number, tide: HTMLImageElement, strain: number, recoil: number) {
  const rush = ease(t, 5.91, 6.98);
  const curl = ease(t, 6.48, 7.6);
  c.save();
  if (strain > 0) {
    c.strokeStyle = "#cbf9fdaa";
    for (let i = 0; i < 4; i++) {
      const wave = ((t - 2.9 + i * .42) / 1.68) % 1;
      c.globalAlpha = strain * (1 - rush) * Math.sin(wave * Math.PI);
      c.beginPath();
      c.ellipse(805, 485, 410 * wave, 89 * wave, 0, 0, Math.PI);
      c.stroke();
    }
    const width = strain * (194 + 28 * Math.sin(7 * t)) + 315 * rush;
    const height = width * .22 + 75 * recoil;
    c.globalAlpha = strain;
    c.drawImage(tide, 0, 342, 1774, 352, 805 - width / 2, 496 - height + rush * 29, width, height);
    c.globalAlpha = rush;
    c.drawImage(tide, 0, 701, 1774, 186, 543 + 32 * Math.cos(t * 3), 466 + rush * 72 - curl * 38, 545, 54);
    c.drawImage(tide, 0, 701, 1774, 186, 609 - curl * 70, 531 + 4 * Math.cos(t * 4), 490, 62);
  }
  c.globalAlpha = 1;
  c.save();
  if (curl) {
    c.beginPath();
    c.rect(700, 400, 250, 143 + Math.sin(t * 5) * 4);
    c.clip();
  }
  c.translate(823 + 18 * rush - 24 * curl, 538 - 14 * rush + 10 * curl + 2 * Math.sin(6 * t));
  c.rotate(.022 * Math.sin(t * 5) - .52 * curl + .19 * ease(t, 7.61, 8.43));
  c.drawImage(tide, 269, 0, 1058, 334, -57, -28, 100, 31.6);
  c.restore();
  if (rush) {
    c.globalAlpha = rush;
    c.drawImage(tide, 0, 701, 1774, 186, 658 + 18 * Math.sin(t * 3), 523 + Math.sin(t * 5) * 4, 276, 36);
    c.fillStyle = "#eef9ff";
    for (let i = 0; i < 125; i++) {
      const u = (t * 1.32 + i * .618) % 1;
      if (u > .48) continue;
      const vx = 53 * Math.sin(i * 42);
      const vy = 46 + (i * 31 % 118);
      c.globalAlpha = rush * (1 - u) * .84;
      c.fillRect(788 + 21 * Math.cos(i) + vx * u, 537 - vy * u + 177 * u * u, .36, .42 + .64 * u);
    }
  }
  c.restore();
}
