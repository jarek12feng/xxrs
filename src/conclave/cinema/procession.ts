import { ease, light, type Context } from "../../horizon-cinema/layers";

// Source boxes, including sword tassels and the standard's long streamers.
const sprites = {
  elder: [20, 20, 490, 409], violet: [518, 32, 475, 397], scarlet: [1026, 46, 490, 378],
  ship: [0, 446, 559, 430], hero: [586, 431, 364, 532], flag: [1070, 428, 466, 532],
} as const;
type Guest = keyof typeof sprites;
const riders = ["elder", "scarlet", "violet"] as const;

export function guest(c: Context, sheet: HTMLImageElement, kind: Guest,
  x: number, y: number, height: number, facing = 1, bank = 0) {
  const [sx, sy, w, h] = sprites[kind];
  const width = height * w / h;
  c.save();
  c.translate(x, y);
  c.scale(facing, 1);
  c.rotate(bank);
  c.drawImage(sheet, sx, sy, w, h, -width / 2, -height / 2, width, height);
  c.restore();
}

// x and y vary along the flight path; z is depth from the moving camera.
// Project the tail from earlier positions so it follows the banking sword.
function crossing(c: Context, sheet: HTMLImageElement, t: number, index: number,
  direction: number, y: number, size: number, slope: number, depthChange: number) {
  if (t < -.35 || t > 1.55) return;
  function project(u: number) {
    const z = Math.max(.25, 1 + depthChange * (u - .5));
    return {
      x: 800 + direction * (u - .5) * 2240 / z,
      y: 450 + (y - 450 + slope * (.5 - u) + 46 * Math.sin(Math.PI * u)) / z,
      h: size / z,
    };
  }
  const tip = project(t), tail = project(t - .19);
  if (Math.max(tip.x, tail.x) < -tip.h || Math.min(tip.x, tail.x) > 1600 + tip.h) return;
  const angle = Math.atan2(tip.y - tail.y, Math.abs(tip.x - tail.x));
  const glow = c.createLinearGradient(tail.x, tail.y, tip.x, tip.y);
  glow.addColorStop(0, "#e4f9ff00");
  glow.addColorStop(.87, index % 3 === 1 ? "#ffdf99bb" : "#aff5ffcc");
  glow.addColorStop(1, "#fffdf7");
  c.save();
  c.globalCompositeOperation = "lighter";
  c.strokeStyle = glow;
  for (const width of [1, 4]) {
    c.globalAlpha = width === 1 ? .94 : .14;
    c.lineWidth = width * Math.max(1.3, tip.h * .024);
    c.beginPath();
    for (let k = 0; k <= 10; k++) {
      const p = project(t - .19 + k * .019);
      c.lineTo(p.x, p.y);
    }
    c.stroke();
  }
  c.restore();
  guest(c, sheet, riders[index % 3], tip.x + direction * Math.sin(angle) * tip.h * .32,
    tip.y - Math.cos(angle) * tip.h * .32, tip.h, direction, angle);
  light(c, tip.x, tip.y, tip.h * .16, .63);
}

export function throughPass(c: Context, sheet: HTMLImageElement, t: number) {
  for (let i = 0; i < 5; i++) {
    crossing(c, sheet, (t - .38 - i * .13) / 2.94, i, -1, 169 + 32 * (i % 3), 37 - 3 * i, 130, .27);
  }
  crossing(c, sheet, (t - 1.7) / 1.56, 0, 1, 345, 157, 474, .57);
  crossing(c, sheet, (t - 2.03) / 1.36, 2, 1, 434, 210, 486, .83);
  crossing(c, sheet, (t - 2.46) / 1.04, 1, 1, 472, 318, 547, .7);
}

export function flypast(c: Context, sheet: HTMLImageElement, t: number) {
  const p = t - 4.3;
  const away = ease(t, 6.7, 9.32);
  guest(c, sheet, "ship", 1241 - p * 47 + 39 * away, 143 - 131 * away + Math.sin(p * 2) * 4,
    121 - p * 8, -1);
  guest(c, sheet, "ship", 125 + p * 58 - 467 * away, 258 - p * 24 - 76 * away, 225 - p * 21);
  for (let i = 0; i < 9; i++) {
    crossing(c, sheet, (p + 1.22 - i * .27) / 5.1, i, -1, 124 + (i % 3) * 31, 29 + (i % 3) * 4, -61, .08);
  }
  for (let i = 0; i < 5; i++) {
    crossing(c, sheet, (p - .78 - i * .21) / 2.89, i, 1, 201 + 44 * (i % 3), 44 + i * 9, 198, -.22);
  }
  crossing(c, sheet, (p - 2.68) / 1.45, 2, -1, 403, 218, 400, -.37);
}
