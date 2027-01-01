import { ease, layer, light, mist, plate, type Context } from "../horizon-cinema/layers";
import { breakers, spray, stillWater } from "./river-water";

function clash(c: Context, rivals: HTMLImageElement, herb: HTMLImageElement, t: number) {
  const attack = ease(t, .23, 1);
  const recoil = ease(t, 1.02, 1.64);
  const gap = 302 * (1 - attack) + recoil * 835;
  const y = 354 + Math.sin(t * 4) * 22 - 82 * recoil;
  const s = .85 - .25 * recoil;
  c.drawImage(rivals, 0, 0, 768, 448, 800 - gap - 754 * s, y - 128 * s, 768 * s, 448 * s);
  c.drawImage(rivals, 778, 0, 758, 460, 800 + gap - 10 * s, y - 143 * s, 758 * s, 460 * s);
  const h = 429 + Math.sin(6 * t) * 17 - 605 * recoil;
  light(c, 800, h, 147, .9);
  c.drawImage(herb, 743, h - 57, 114, 114);
  const fire = ease(t, .87, .98) * (1 - ease(t, 1, 1.34));
  if (!fire) return;
  light(c, 800, y, 550, fire);
  c.save();
  c.translate(800, y);
  c.scale(1, .046);
  light(c, 0, 0, 1070, fire);
  c.restore();
}

function capsize(c: Context, basket: HTMLImageElement, herb: HTMLImageElement, t: number) {
  const u = Math.max(0, t - 1.22);
  c.save();
  c.translate(1255 - 730 * u, 909 - 1840 * u + 1740 * u ** 2);
  c.rotate(-4.52 * u);
  c.drawImage(basket, -190, -170, 380, 340);
  c.restore();
  for (let i = 0; i < 9; i++) {
    c.save();
    const age = Math.max(0, u - .028 * i);
    c.translate(1190 - u * (900 + 823 * Math.cos(i * 7)), 820 - (1480 + i % 4 * 243) * age + 1720 * age ** 2);
    c.rotate(i + u * (2.6 + i));
    const size = 29 + i % 4 * 20;
    c.drawImage(herb, -size / 2, -size / 2, size, size);
    c.restore();
  }
}

function basketClasp(c: Context, pull: number) {
  // The basket slides under the hand. Both halves stay threaded through the buckle.
  const x = 56 + 85 * pull, y = 35;
  c.save();
  c.lineCap = "round";
  c.shadowColor = "#150d09bb";
  c.shadowOffsetY = 5;
  c.shadowBlur = 6;
  c.beginPath();
  c.moveTo(-115, -31);
  c.quadraticCurveTo(-57, 6 - 13 * pull, x - 25, y - 7);
  c.moveTo(x + 25, y + 7);
  c.quadraticCurveTo(263, 90 - 28 * pull, 338, 9);
  c.quadraticCurveTo(345, 1, 345, -12);
  c.lineWidth = 14;
  c.strokeStyle = "#102422";
  c.stroke();
  c.shadowColor = "transparent";
  c.strokeStyle = "#317869";
  c.lineWidth = 10;
  c.stroke();
  c.setLineDash([1, 4, 2, 4]);
  c.strokeStyle = "#89b99a";
  c.lineWidth = 3;
  c.stroke();
  c.setLineDash([]);
  c.translate(x, y);
  c.rotate(.28 - .24 * pull);
  const brass = c.createLinearGradient(0, -21, 4, 23);
  brass.addColorStop(0, "#976133");
  brass.addColorStop(.23, "#ffedb2");
  brass.addColorStop(.63, "#8d5027");
  brass.addColorStop(1, "#e3a65c");
  c.beginPath();
  c.ellipse(0, 0, 26, 16, 0, 0, Math.PI * 2);
  c.moveTo(-25, 0);
  c.lineTo(23, -13 * pull);
  c.strokeStyle = "#382316";
  c.lineWidth = 11;
  c.stroke();
  c.strokeStyle = brass;
  c.lineWidth = 7;
  c.stroke();
  c.restore();
}

// Keep the boy's fingers on the wrist or clasp from contact until the camera tilts up.
function rescue(c: Context, boy: HTMLImageElement, deck: HTMLImageElement, target: HTMLImageElement, boat: boolean, t: number) {
  const reach = ease(t, .06, .78);
  const pull = ease(t, .78, 1.58);
  const pitch = Math.sin(t * 6) * 30 + 930 * ease(t, 2.19, 3.03);
  const x = 1050 - 200 * reach - 240 * pull;
  const y = (boat ? 625 : 534) + 113 * reach - 35 * pull + pitch;
  c.save();
  c.translate(800, 730 + pitch);
  c.rotate(.043 * Math.sin(t * 4));
  c.drawImage(deck, 976, 320, 980, 172, -832, -64, 1664, 292);
  c.restore();
  c.save();
  c.translate(x, y);
  if (boat) {
    c.save();
    c.rotate(.33 - .43 * pull);
    c.scale(-2.12, 2.12);
    c.drawImage(target, -352, -336, 512, 768);
    c.restore();
  } else {
    c.save();
    c.rotate(-.72 + reach * 1.18 - pull * .39);
    c.translate(-85 * pull, 0);
    c.drawImage(target, -162, -152, 525, 470);
    basketClasp(c, pull);
    c.restore();
  }
  c.translate(-558 * (1 - reach), 127 * (1 - reach));
  c.rotate(.13 * pull - .17 * (1 - reach));
  if (boat) c.scale(.76, .76);
  c.drawImage(boy, 0, 0, 778, 1004, -704, -491, 778, 1004);
  c.restore();
}

function salute(c: Context, rivals: HTMLImageElement) {
  c.drawImage(rivals, 214, 448, 366, 576, 289, 415, 113, 179);
  c.drawImage(rivals, 956, 448, 388, 576, 1240, 415, 120, 179);
}

function sleeve(c: Context, master: HTMLImageElement, t: number) {
  const turn = ease(t, 4.44, 4.98);
  const wide = ease(t, 4.96, 5.84);
  const arrive = ease(t, 2.92, 4.54);
  const h = 335 + 793 * arrive + 178 * turn - 1020 * wide;
  const top = -350 + 411 * ease(t, 2.96, 3.75) - 50 * turn + 256 * wide;
  const x = 853 - 138 * arrive + 85 * wide;
  light(c, x, top + h * .21, h * .87, .57);
  c.save();
  c.translate(x, top);
  if (t < 4.54) {
    c.drawImage(master, 0, 0, 452, 1024, -.22 * h, 0, .441 * h, h);
  } else {
    c.rotate(-.31 * (1 - turn));
    c.drawImage(master, 452, 0, 750, 1024, -.325 * h, 0, .732 * h, h);
  }
  c.restore();
  if (wide > 0) {
    c.save();
    c.translate(x, 625);
    c.scale(1, -.88);
    c.globalAlpha = .31 * ease(t, 5.55, 5.87);
    c.drawImage(master, 452, 0, 750, 1024, -.325 * h, 0, .732 * h, h);
    c.restore();
  }
  if (turn && !wide) {
    const hand = x + (turn * .6 - .36) * h;
    light(c, hand, 160 + turn * 44, 225, .64 * turn);
  }
}

function departure(c: Context, master: HTMLImageElement, t: number) {
  const run = Math.max(0, t - 9.55);
  const distance = 1 + 9 * run ** 2;
  const h = 320 / distance;
  const x = 793 + 316 * (1 - 1 / distance) + run * 39;
  const y = 587 - 92 * ease(t, 8.65, 9.65) - 275 * (1 - 1 / distance) - run * 59;
  const shine = ease(t, 9.46, 9.92) * (1 - ease(t, 10.88, 11.83));
  if (shine) {
    c.save();
    c.globalAlpha = shine;
    c.globalCompositeOperation = "lighter";
    const tail = ease(t, 9.95, 11.84);
    const tx = 790 + (x - 790) * tail;
    const ty = 497 + (y - 497) * tail;
    const trail = c.createLinearGradient(tx, ty, x, y);
    trail.addColorStop(0, "#f1bc6200");
    trail.addColorStop(1, "#fff8dc");
    c.fillStyle = trail;
    c.beginPath();
    c.moveTo(tx, ty);
    const arc = 28 * (1 - tail) * ease(t, 9.55, 10.2);
    c.quadraticCurveTo((tx + x) / 2, (ty + y) / 2 - arc, x, y);
    c.quadraticCurveTo((tx + x) / 2, (ty + y) / 2 - arc - 9, tx - 11, ty);
    c.shadowBlur = 14;
    c.shadowColor = "#ffcf81";
    c.fill();
    c.restore();
    light(c, x, y, 99, shine);
  }
  c.save();
  c.globalAlpha = 1 - ease(t, 10.25, 11.02);
  c.drawImage(master, 1250, 0, 550, 920, x - h * .36, y - h * .87, .598 * h, h);
  c.restore();
}

export async function prepareStillRiver(canvas: HTMLCanvasElement, choice?: "boat" | "basket") {
  const c = canvas.getContext("2d")!;
  const [shore, rivals, master, boy, tide, target, prop, cloud] = await Promise.all([
    "cloud-prologue/river-shore", "cloud-prologue/river-rivals", "cloud-prologue/river-master",
    "cloud-prologue/river-boy", "nascent-journey/sluice-tide",
    choice === "boat" ? "foundation-journey/frontier-boatman" : "initiation/ferry-drift-basket",
    choice ? "cloud-prologue/boat" : "items/herbs", "cloud",
  ].map(layer));
  return (t: number) => {
    const storm = 1 - ease(t, 4.68, 5.47);
    const look = ease(t, 2.66, 3.79);
    const recoil = ease(t, .94, 1.7);
    const portrait = t >= 6.76 && t < 8.91;
    const fly = ease(t, 9.4, 12.89);
    const zoom = portrait ? 2.27 + (t - 6.76) * .13
      : 1 + .32 * (1 - recoil) + .47 * look * storm + .48 * fly;
    const pivotX = portrait ? 1070 : 800 + 365 * fly;
    const pivotY = portrait ? 260 : 420 - 371 * look;
    c.save();
    plate(c, shore, zoom, pivotX, pivotY);
    mist(c, cloud, 667 + t * 17, 482 - 126 * fly, 1540, portrait ? .58 : .21);
    c.fillStyle = `rgba(5,25,49,${.39 * storm})`;
    c.fillRect(0, 0, 1600, 900);
    if (!choice && t < 1.67) clash(c, rivals, prop, t);
    if (t >= 4.94 && !portrait) {
      c.save();
      c.translate((1 - zoom) * pivotX, (1 - zoom) * pivotY);
      c.scale(zoom, zoom);
      stillWater(c, t);
      salute(c, rivals);
      c.restore();
    }
    const wave = choice && t < 3 ? 1.74 + .42 * t : t;
    breakers(c, tide, wave);
    if (choice && t < 3.03) {
      rescue(c, boy, prop, target, choice === "boat", t);
    } else if (t < 3.03) {
      const duck = ease(t, 1.7, 2.29) * (1 - ease(t, 2.59, 3.03));
      c.drawImage(boy, 0, 0, 778, 1004, -103, 936 - duck * 819, 737, 951);
      capsize(c, target, prop, t);
    } else if (t < 6.76) {
      sleeve(c, master, t);
    } else if (portrait) {
      const lift = ease(t, 6.67, 8.96);
      const height = 1050 + 149 * lift;
      c.drawImage(boy, 800, 0, 736, 1004, 339 - lift * 110, 87 - 113 * lift, .733 * height, height);
      light(c, 1147, 143, 725, .34 + .26 * lift);
    } else {
      departure(c, master, t);
    }
    spray(c, wave);
    light(c, 820, 370, 1100, .84 * ease(t, 4.82, 4.96) * (1 - ease(t, 4.96, 5.39)));
    c.restore();
  };
}
