import { ease, layer, light, type Context } from "../../horizon-cinema/layers";

const circle = Math.PI * 2;

function ripple(c: Context, x: number, y: number, age: number, size: number) {
  if (age < 0 || age >= 1) return;
  const r = size * (1 - (1 - age) ** 2);
  c.save();
  c.globalAlpha = .86 * (1 - age);
  c.strokeStyle = "#cdedff";
  c.lineWidth = .6 + size / 370;
  c.beginPath();
  c.ellipse(x, y, r, r * .126, 0, 0, circle);
  c.stroke();
  c.restore();
}

// The first pluck dies away before a single bead falls from the tip of the jian.
function blade(c: Context, image: HTMLImageElement, t: number, nascent: boolean) {
  const z = 3.64 + .87 * ease(t, -.6, 2.9);
  c.save();
  c.translate(800, 450);
  c.scale(z, z);
  // The sword and the waterline sit lower in the elder's painting.
  const tip = nascent ? 1032 : 1053, y = nascent ? 578 : 533, water = nascent ? 623 : 570;
  c.translate(-tip - 63 + t * 21, -y + 31 - 16 * t);
  c.drawImage(image, 0, 0, 1600, 900);
  const glint = ease(t, .13, 1.28);
  light(c, tip + (nascent ? 87 : 69) * (1 - glint), y - (nascent ? 80 : 61) * (1 - glint), 32, .6 * Math.sin(Math.PI * glint));
  const fall = Math.max(0, (t - 1.22) / .3);
  if (fall < 1) {
    c.fillStyle = "#d8f7ff";
    c.beginPath();
    c.ellipse(tip, y + (water - y) * fall ** 2, 1.7, 1 + 3 * glint, 0, 0, circle);
    c.fill();
  }
  for (let i = 0; i < 3; i++) ripple(c, tip, water, t - 1.52 - i * .13, 90 - i * 7);
  c.restore();
}

function stare(c: Context, sheet: HTMLImageElement, t: number) {
  const hero = t >= 4.31;
  const move = hero ? ease(t, 3.94, 7.22) : ease(t, 2.14, 4.83);
  const w = sheet.width * (.82 - .24 * move);
  const h = w * 9 / 16;
  const x = hero ? .45 - .08 * move : .59 + .033 * move;
  const y = hero ? .737 - .04 * move : .236 - .018 * move;
  c.drawImage(sheet, sheet.width * x - w / 2, sheet.height * y - h / 2, w, h, 0, 0, 1600, 900);
}

// The buried stakes answer only if the player left the tide array in place.
function tideArray(c: Context, t: number, water: number) {
  const power = ease(t, 8.25, 9.96);
  if (!power) return;
  c.save();
  c.translate(1173, water - 1);
  c.scale(1, .175);
  c.rotate(t * .34);
  c.globalCompositeOperation = "lighter";
  c.globalAlpha = power * (.82 + .14 * Math.sin(4 * t));
  c.strokeStyle = "#ff9a41";
  c.lineWidth = 3;
  c.beginPath();
  for (const r of [142, 159, 202]) {
    c.moveTo(r, 0);
    c.arc(0, 0, r, 0, circle * power);
  }
  c.stroke();
  for (let i = 0; i < 8; i++) {
    c.rotate(circle / 8);
    c.beginPath();
    c.moveTo(146, 0);
    c.lineTo(180, -17);
    c.lineTo(219, 0);
    c.lineTo(180, 17);
    c.closePath();
    c.stroke();
    light(c, 180, 0, 60, .8);
  }
  c.restore();
}

function swell(c: Context, image: HTMLImageElement, t: number, armed: boolean, nascent: boolean) {
  const release = ease(t, 6.66, 10.17);
  const after = Math.max(0, t - 10.04);
  const z = 1.37 - .37 * release + .12 * ease(t, 10.15, 14.5);
  c.save();
  c.translate(800, 450);
  c.scale(z, z);
  c.translate(-800, -450 - 68 * (1 - release));
  c.drawImage(image, 0, 0, 1600, 900);
  const water = nascent ? 622 : 572;
  if (armed) tideArray(c, t, water);
  for (const x of [434, 1173]) {
    for (let i = 0; i < 4; i++) ripple(c, x, water, (t - 8.42 - i * .132) / 2.66, 444);
  }
  // Mist breaking off both crests, then spray thrown vertically from the seam.
  c.fillStyle = "#dcf5ff";
  for (let i = 0; i < 430; i++) {
    const u = (t * (.39 + i % 8 * .056) + i * .618) % 1;
    const side = i % 2 ? 1 : -1;
    const x = 800 + side * (807 - i * 37 % 231 - 146 * u);
    const y = 413 + i * 83 % 174 - (131 + i * 39 % 333) * u * (2 - u);
    c.globalAlpha = .68 * Math.sin(Math.PI * u) ** 2;
    c.fillRect(x, y, 1 + i % 3, 1 + i % 2);
  }
  // Motion slows on the last accent. Each bead follows its own ballistic arc.
  const time = (1 - Math.exp(-after * 5)) * .38 + .05 * after;
  if (time > 0) for (let i = 0; i < 310; i++) {
    const depth = (i * 71 % 311) / 311;
    const x = 800 + Math.sin(i * 18) * (24 + time * (493 + depth * 1752));
    const y = 586 + depth ** 4 * 311 - time * (95 + i * 47 % 1144) + 546 * time ** 2;
    const r = .7 + depth ** 6 * 5;
    c.globalAlpha = (.36 + .38 * Math.cos(i * 4) ** 2) * ease(after, 0, .07);
    c.beginPath();
    c.ellipse(x, y, r, r * (1.24 + 1.9 * Math.exp(-after * 6)), 0, 0, circle);
    c.fill();
  }
  c.globalAlpha = 1;
  light(c, 800, 550, 480, .58 * (1 - ease(Math.abs(t - 10.04), 0, .49)));
  c.restore();
}

export async function prepareNorth(canvas: HTMLCanvasElement, armed: boolean, nascent = false) {
  const c = canvas.getContext("2d")!;
  const [dais, gaze, elder] = await Promise.all([
    layer(nascent ? "returning-attire/dais" : "north-duel/dais"),
    layer("north-duel/gaze"),
    nascent ? layer("returning-attire/gaze") : undefined,
  ]);
  return (t: number) => {
    c.save();
    if (t < 2.46) blade(c, dais, t, nascent);
    else if (elder && t < 4.31) {
      const w = elder.width * (.86 - .15 * ease(t, 2.14, 4.83)), h = w * 9 / 16;
      c.drawImage(elder, elder.width * .55 - w / 2, (elder.height - h) / 2, w, h, 0, 0, 1600, 900);
    }
    else if (t < 6.86) stare(c, gaze, t);
    else swell(c, dais, t, armed, nascent);
    const wind = Math.min(t, 10.04) + .12 * Math.max(0, t - 10.04);
    c.strokeStyle = "#cceafa";
    for (let i = 0; i < 154; i++) {
      const d = (i * 47 % 157) / 157;
      const x = 1600 - (73 * i + wind * (63 + d * 360)) % 1620;
      const y = (i * 137 + wind * (229 + 812 * d)) % 949 - 46;
      c.globalAlpha = (.07 + .22 * d) * (1 - .7 * ease(t, 9.98, 10.36));
      c.lineWidth = .45 + d;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x - 13 * d, y + 33 * d);
      c.stroke();
    }
    c.restore();
  };
}
