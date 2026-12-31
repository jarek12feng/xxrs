import { ease, layer, light, mist, type Context } from "../horizon-cinema/layers";
import { surge } from "./surge";

const turn = Math.PI * 2;

// A seal gathers above the palm, crosses the river and bears against both leaves.
function seal(c: Context, t: number, x: number, y: number, radius: number, power: number) {
  if (!power) return;
  light(c, x, y, radius * 1.45, power * .6);
  c.save();
  c.globalCompositeOperation = "lighter";
  c.translate(x, y);
  c.scale(radius / 200, radius / 200);
  c.rotate(t * .46);
  c.globalAlpha = power;
  c.strokeStyle = "#ffbe65";
  for (const r of [124, 129, 172, 191, 195]) {
    c.lineWidth = r === 191 ? 2.6 : .85;
    c.beginPath();
    c.arc(0, 0, r, 0, turn);
    c.stroke();
  }
  for (let i = 0; i < 8; i++) {
    c.rotate(turn / 8);
    c.lineWidth = 4;
    c.beginPath();
    for (let j = 0; j < 3; j++) {
      const h = 139 + j * 12;
      c.moveTo(-24, h);
      if ([7, 3, 5, 1, 0, 4, 2, 6][i] & (1 << j)) {
        c.lineTo(-4, h);
        c.moveTo(4, h);
      }
      c.lineTo(24, h);
    }
    c.stroke();
    light(c, 0, 192, 40, .74);
  }
  c.rotate(-t * .92);
  c.lineWidth = 1.4;
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    c.rotate(turn / 8);
    c.moveTo(0, -124);
    c.lineTo(124, 0);
    c.arc(0, 0, 100, 0, .52);
  }
  c.stroke();
  c.restore();
}

function lamps(c: Context, t: number, nearDark: boolean) {
  for (const near of [true, false]) {
    // The old wet marks stay flush with the river even as the lamps fail.
    // The downstream pier sits to the left of the command panel on return.
    const post = near ? 408 : 984, line = near ? 515 : 488;
    const wet = near ? (nearDark ? 3 : 2) : (nearDark ? 1 : 0);
    c.fillStyle = "#221e19";
    c.fillRect(post - 6, line - 52, 12, 53);
    c.fillStyle = "#ae8661";
    c.fillRect(post - 5, line - 51, 8, 51);
    c.fillStyle = "#fff1bd";
    for (let j = 0; j < 5; j++) c.fillRect(post - 5, line - 7 - 9 * j, j % 2 ? 5 : 8, 2);
    c.fillStyle = "#bb4d2e";
    c.fillRect(post - 6, line - 5, 12, 4);
    c.fillStyle = "#73b0ad";
    for (let j = 0; j < wet; j++) c.fillRect(post - 5, line + 3 + 6 * j, 9, 2);
    c.fillStyle = "#c6e4df";
    c.fillRect(post - 11, line, 22, 1.5);
    for (let i = 0; i < 3; i++) {
      const change = nearDark === near ? ease(t, 4.15 + i * .4, 4.6 + i * .4) : 0;
      const x = near ? 370 - i * 45 : 1009 + i * 37;
      const y = near ? 470 + i * 6 : 455 - i * 4;
      c.fillStyle = "#241c1c";
      c.fillRect(x - 1, y, 2, 18);
      c.fillRect(x - 6, y - 7, 12, 14);
      c.fillRect(x - 9, y - 8, 18, 3);
      light(c, x, y, 35, .69 * (1 - change));
      light(c, x, y, 14, 1 - change);
      c.fillStyle = change < .6 ? "#fff4b6" : near ? "#243343" : "#91fff7";
      c.fillRect(x - 3.5, y - 4, 7, 9);
      if (change && !near) {
        const g = c.createRadialGradient(x, y, 1, x, y, 31);
        g.addColorStop(0, "#77fff9dc");
        g.addColorStop(1, "#54fdef00");
        c.fillStyle = g;
        c.fillRect(x - 31, y - 31, 62, 62);
      }
    }
  }
}

// Leave the same opening in the stone when the view returns to the shore.
function aperture(c: Context, gate: HTMLImageElement, valley: HTMLImageElement, strain: number, blow: number) {
  const gap = strain * 29 + blow * 8;
  if (!gap) return;
  c.save();
  c.beginPath();
  c.rect(652, 298, 309, 187);
  c.clip();
  c.drawImage(valley, 555, 219, 500, 285);
  for (const x of [654, 805]) {
    c.drawImage(gate, x * gate.width / 1600, 0, 151 * gate.width / 1600, gate.height,
      x + (x < 805 ? -gap : gap), -strain * 6 + blow * 6, 151, 900);
  }
  c.restore();
}

function revealStone(c: Context, stone: HTMLImageElement, t: number) {
  const rise = ease(t, 5.95, 7.35);
  if (!rise) return;
  c.save();
  c.translate(805, 441 - 37 * rise);
  c.globalAlpha = rise;
  light(c, 0, 0, 69, .8);
  for (let i = 0; i < 5; i++) {
    const spread = ease(t, 7.02 + i * .09, 8.13 + i * .09);
    if (!spread) continue;
    const a = turn * i / 5 - Math.PI / 2;
    const x = 73 * spread * Math.cos(a), y = 53 * spread * Math.sin(a);
    c.strokeStyle = "#ffe7a6bb";
    c.lineWidth = .45;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(x, y);
    c.stroke();
    light(c, x, y, 18, spread);
    c.globalAlpha = .6 * spread;
    c.drawImage(stone, x - 6, y - 6, 12, 12);
    c.globalAlpha = rise;
  }
  c.drawImage(stone, -21, -21, 42, 42);
  light(c, 0, 0, 20, .36 + .2 * Math.cos(t * 5));
  c.restore();
}

export async function prepareSluiceBank(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d");
  if (!c) return;
  const [gate, valley, stone] = await Promise.all([
    layer("nascent-journey/half-gate"), layer("nascent-journey/ridge-bank"), layer("golden-artifact/realm-crystal"),
  ]);
  return (opened: boolean, nearDark: boolean, showStone: boolean) => {
    c.clearRect(0, 0, 1600, 900);
    if (opened) {
      aperture(c, gate, valley, 1, 1);
      light(c, 805, 414, 200, .48);
      if (showStone) revealStone(c, stone, 9);
    }
    lamps(c, opened ? 9 : 0, nearDark);
  };
}

export async function prepareHalfGate(canvas: HTMLCanvasElement, nearDark: boolean) {
  const c = canvas.getContext("2d", { alpha: false });
  if (!c) throw new Error("无法绘制旧界闸");
  const [gate, valley, hero, tide, cloud, stone] = await Promise.all([
    layer("nascent-journey/half-gate"), layer("nascent-journey/ridge-bank"),
    layer("nascent-journey/sluice-master"), layer("nascent-journey/sluice-tide"), layer("cloud"),
    layer("golden-artifact/realm-crystal"),
  ]);
  const shade = c.createRadialGradient(800, 430, 230, 800, 430, 940);
  shade.addColorStop(0, "#02162800");
  shade.addColorStop(1, "#001021a8");
  return (t: number) => {
    const lift = ease(t, .18, 1.95), cast = ease(t, 1.85, 3.16);
    const wide = ease(t, 1.65, 4.35), chase = ease(t, 6.36, 7.94);
    const strain = ease(t, 2.9, 4.9), blow = ease(t, 5.72, 6.08);
    const flash = ease(t, 2.96, 3.15) - ease(t, 3.15, 3.67);
    const recoil = blow - ease(t, 6.08, 6.73);
    const shake = 5 * flash + 9 * recoil;
    const zoom = 1.035 + (1 - wide) * (1.02 - .16 * lift) + 4.05 * chase + .46 * ease(t, 7.92, 9);
    const cx = 800 - 94 * (1 - wide) + 5 * chase;
    const cy = 450 - 69 * (1 - wide) - 46 * chase;
    const dx = 800 - cx * zoom + shake * Math.sin(t * 49);
    const dy = 450 - cy * zoom + shake * Math.cos(t * 65);
    c.save();
    c.translate(dx, dy);
    c.scale(zoom, zoom);
    c.drawImage(gate, 0, 0, 1600, 900);
    aperture(c, gate, valley, strain, blow);
    c.fillStyle = `rgba(2,19,34,${.46 - wide * .32})`;
    c.fillRect(0, 0, 1600, 900);
    for (const side of [-1, 1]) {
      mist(c, cloud, 800 + side * (220 + t * 18 + strain * 240), 172 - strain * 64, 880, .51);
    }
    light(c, 817, 89, 630, .59 * strain + flash * .35);
    light(c, 805, 414, 200 + flash * 410, .5 * strain + .9 * flash + recoil * .55);
    lamps(c, t, nearDark);
    surge(c, t, tide, strain, recoil);
    revealStone(c, stone, t);
    c.restore();

    const h = 1840 - lift * 250 - wide * 1240;
    const handX = 1060 - wide * 583 - chase * 1050;
    const handY = 385 - lift * 125 + wide * 252 + chase * 310;
    const charge = ease(t, .21, 1.65);
    const x = handX + (805 * zoom + dx - handX) * cast;
    const y = (handY - 115) * (1 - cast) + (385 * zoom + dy) * cast;
    const radius = 47 + 92 * charge + 105 * cast + 488 * strain;
    seal(c, t, x, y, radius, charge * (1 - ease(t, 3.35, 5.15)) * .74);
    // Dust first spirals into the palm, then flies out past the towers.
    c.save();
    c.globalCompositeOperation = "lighter";
    c.fillStyle = "#ffca77";
    const release = ease(t, 3.06, 5.92);
    for (let i = 0; i < 120; i++) {
      const p = (i * .618 + t * .43) % 1;
      const angle = i * 37 + t * .49;
      const r = radius * (.25 + (1 - p) * 2.8) + release * i * 4;
      const size = 1 + i % 4;
      c.globalAlpha = Math.sin(p * Math.PI) * charge * (1 - release) * .84;
      c.fillRect(x + r * Math.cos(angle), y + r * Math.sin(angle), size, size * .67);
    }
    c.restore();
    if (chase < .5) {
      c.save();
      c.translate(handX, handY);
      c.rotate(.23 * (1 - lift));
      c.save();
      c.translate(-.36 * h, .951 * h);
      c.scale(1, .12);
      const shadow = c.createRadialGradient(0, 0, 0, 0, 0, h * .57);
      shadow.addColorStop(0, "#000913e6");
      shadow.addColorStop(1, "#00091300");
      c.fillStyle = shadow;
      c.fillRect(-h, -h, 2 * h, 2 * h);
      c.restore();
      c.drawImage(hero, -.936 * h, -.039 * h, h, h);
      c.restore();
      light(c, handX, handY - 30, 300 - wide * 196, .26 + charge * .6 - cast * .44);
    }
    c.fillStyle = shade;
    c.fillRect(0, 0, 1600, 900);
  };
}
