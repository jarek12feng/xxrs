import { ease, layer, light, plate, type Context } from "../horizon-cinema/layers";
import type { HeartImage } from "../presentation/cinema";

const cells: Record<HeartImage, number> = {
  box: 0, ferry: 1, blade: 2, needle: 3, charred: 4, leaf: 5,
};
const turn = Math.PI * 2;

// Spin, depth and outward momentum depend only on score time.
function fracture(index: number) {
  const angle = index * turn / 19 + .06 * Math.sin(index * 15);
  const path = new Path2D();
  path.moveTo(0, 0);
  for (let j = 1; j <= 6; j++) {
    const a = angle + Math.sin(j * 18 + index) * .089;
    path.lineTo(Math.cos(a) * j / 6, Math.sin(a) * j / 6);
  }
  return path;
}

function fragment(c: Context, sheet: HTMLImageElement, key: HeartImage, i: number, count: number, t: number) {
  const offset = i - (count - 1) * .5;
  const age = t - 2.03 - i * .71;
  const emerge = ease(age, 0, .88);
  const burst = Math.max(0, t - 6.02);
  if (!emerge || burst > 1.94) return;
  const cell = cells[key];
  const w = (842 + 137 * ease(age, .21, 4.16)) * (.23 + .77 * emerge) * (1 + .47 * burst);
  const opening = ease(t, 2.65, 3.93);
  const x = 800 + offset * (count === 3 ? 539 : 401) * opening;
  const y = 610 - emerge * 162 - 16 * Math.sin(t * 2 + i);
  c.save();
  c.translate(x, y + burst * (290 * Math.abs(offset) - 334));
  c.rotate(.16 * (1 - emerge) + (offset + .27) * burst);
  c.scale(w, w);
  c.globalAlpha = emerge * (1 - ease(burst, .02, .84));
  const shape = new Path2D();
  const half = (count === 3 ? 270 : 401) / w;
  const left = i === 0 ? -.54 : -half;
  const right = i === count - 1 ? .54 : half;
  shape.moveTo(left - .068, -.55);
  shape.lineTo(right - .068, -.55);
  shape.lineTo(right + .045, -.19);
  shape.lineTo(right, -.04);
  shape.lineTo(right + .08, .18);
  shape.lineTo(right - .05, .55);
  shape.lineTo(left - .05, .55);
  shape.lineTo(left + .08, .18);
  shape.lineTo(left, -.04);
  shape.lineTo(left + .045, -.19);
  shape.closePath();
  c.save();
  c.clip(shape);
  c.drawImage(sheet, cell % 3 * 512 + 4, Math.floor(cell / 3) * 512 + 4, 504, 504, -.55, -.55, 1.10, 1.10);
  const g = c.createLinearGradient(-.5, -.35, .5, .41);
  g.addColorStop(0, "#030818ac");
  g.addColorStop(.34, "#22241100");
  g.addColorStop(.69, "#0d212500");
  g.addColorStop(1, "#0c292dcc");
  c.fillStyle = g;
  c.fillRect(-.55, -.55, 1.1, 1.1);
  c.restore();
  c.lineWidth = .002;
  c.strokeStyle = "#efdcac94";
  c.stroke(shape);
  c.restore();
}

export async function prepareHeart(canvas: HTMLCanvasElement, memories: readonly HeartImage[], echo?: (c: Context, t:number)=>void) {
  const c = canvas.getContext("2d")!;
  const [inner, soul, visions] = await Promise.all([
    layer("nascent-tribulation/inner"), layer("soul"),
    memories.length ? layer("nascent-tribulation/visions") : undefined,
  ]);
  const seams = Array.from({length: 19}, (_, i) => fracture(i));
  return (t: number) => {
    const close = ease(t, .68, 4.82) * (1 - ease(t, 8.36, 11.63));
    const pulse = [ .14, .61, 2.8, 3.27 ].reduce((sum, beat) =>
      sum + Math.exp(-Math.abs(t - beat) * 14), 0);
    const flash = t - 6.02;
    const burst = ease(t, 6.02, 8.66);
    const back = ease(t, 8.47, 11.32);
    const reveal = ease(t, 1.89, 3.2) * (1 - ease(t, 8.27, 11.03));
    c.save();
    plate(c, inner, 1.01 + close * .63 + .009 * pulse, 810, 668);
    c.fillStyle = `rgba(1,8,17,${reveal * .88})`;
    c.fillRect(0, 0, 1600, 900);
    const x = 810, y = 624 - 176 * reveal;
    const r = 49 + 242 * reveal + pulse * 9;
    light(c, x, y, 4 * r, .34 + pulse * .35 - .19 * reveal);
    c.save();
    c.translate(x, y);
    const orb = c.createRadialGradient(-r * .32, -r * .45, 0, 0, 0, r);
    orb.addColorStop(0, "#fffdec");
    orb.addColorStop(.14, "#ffdf8d");
    orb.addColorStop(.46, "#d6631a");
    orb.addColorStop(.82, "#672311");
    orb.addColorStop(.96, "#e89433");
    orb.addColorStop(1, "#ffffd5");
    c.fillStyle = orb;
    c.globalAlpha = (1 - burst) * (1 - reveal * .52) + back;
    c.beginPath();
    c.arc(0, 0, r, 0, turn);
    c.fill();
    c.restore();
    echo?.(c,t);
    if (visions) memories.forEach((key, i) => fragment(c, visions, key, i, memories.length, t));

    if (flash > 0 && back < 1) {
      const h = 332 + 243 * ease(t, 6.03, 8.48) - 506 * back;
      c.save();
      c.globalAlpha = .77 * ease(flash, .08, 1.17) * (1 - back);
      c.drawImage(soul, 0, 0, 674, 450, x - h * .75, y - h * .5, h * 1.5, h);
      c.restore();
    }

    for (let i = 0; i < seams.length; i++) {
      const a = i * turn / seams.length;
      const growing = ease(t, 5.24 + .024 * i, 6.11);
      if (!growing || back === 1) continue;
      const d = Math.max(0, flash) * (318 + 86 * Math.sin(i * 19));
      const z = 1 + .31 * Math.cos(i) * burst;
      c.save();
      c.translate(x + d * Math.cos(a) * z, y + d * Math.sin(a) * z + d ** 2 * .00048);
      c.rotate(burst * Math.cos(i * 23) * 2);
      c.scale(r * z * growing, r * z * growing);
      c.globalAlpha = .92 * (1 - ease(flash, .28, 2.42));
      c.lineWidth = .006;
      c.strokeStyle = "#fff4b3";
      c.stroke(seams[i]);
      if (flash >= 0) {
        c.rotate(a);
        const length = .24 + .49 * Math.sin(i * 7.6) ** 2;
        c.fillStyle = i % 2 ? "#ffd0917f" : "#85dcd54d";
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(length, .03);
        c.lineTo(length + .12, .11);
        c.lineTo(length * .52, .09);
        c.closePath();
        c.fill();
      }
      c.restore();
    }
    for (let i = 0; i < 190; i++) {
      const a = t * (.32 + .44 * reveal) + i * 18;
      const radius = (r + 24 + i * 47 % 519) * (1 - .7 * back);
      const d = radius * (.77 + .29 * Math.sin(i * 9 + t));
      c.fillStyle = i % 3 ? "#ffda94" : "#a6fdfa";
      c.globalAlpha = .72 * Math.sin(3 * i + t) ** 4;
      c.beginPath();
      c.arc(x + 1.28 * d * Math.cos(a), y + .76 * d * Math.sin(a), .67 + i % 4, 0, turn);
      c.fill();
    }
    c.globalAlpha = 1;
    light(c, x, y, 1080, 1 - ease(Math.abs(flash), 0, .52));
    light(c, x, y, 469, .53 * (1 - ease(Math.abs(t - 8.42), 0, .69)));
    c.restore();
  };
}
