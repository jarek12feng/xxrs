import { layer, light, ease, type Context } from "../horizon-cinema/layers";
export { light, ease, type Context };
export const tau = Math.PI * 2;
export type Paint = (t: number) => void;
export const beat = (t: number, at: number, d = 0.35) =>
  Math.exp(-(((t - at) / d) ** 2));
export function layers<T extends string[]>(...keys: T) {
  return Promise.all(keys.map((key) => layer(key))) as Promise<{
    [I in keyof T]: HTMLImageElement;
  }>;
}
export function shotFrame(c: Context, paint: Paint): Paint {
  const rim = c.createRadialGradient(800, 425, 380, 800, 425, 975);
  rim.addColorStop(0, "#03112500");
  rim.addColorStop(1, "#020914a6");
  return (t) => {
    c.save();
    try {
      c.fillStyle = "#091322";
      c.fillRect(0, 0, 1600, 900);
      paint(t);
      c.fillStyle = rim;
      c.fillRect(0, 0, 1600, 900);
      shade(c, "#090d19", 0.8 * (1 - ease(t, 0, 0.42)));
    } finally {
      c.restore();
    }
  };
}
export function shade(c: Context, color: string, a: number) {
  if (a <= 0) return;
  c.save();
  c.globalAlpha *= Math.min(1, a);
  c.fillStyle = color;
  c.fillRect(0, 0, 1600, 900);
  c.restore();
}
export function cover(
  c: Context,
  img: HTMLImageElement,
  z = 1,
  x = 0.5,
  y = 0.5,
) {
  const w = Math.min(img.width, (img.height * 16) / 9) / z,
    h = (w * 9) / 16;
  c.drawImage(
    img,
    (img.width - w) * x,
    (img.height - h) * y,
    w,
    h,
    0,
    0,
    1600,
    900,
  );
}
export function person(
  c: Context,
  img: HTMLImageElement,
  x: number,
  foot: number,
  h: number,
  mirror = false,
  alpha = 1,
) {
  const w = (img.width * h) / img.height;
  c.save();
  c.globalAlpha *= Math.max(0, Math.min(alpha, 1));
  c.translate(x, foot);
  if (mirror) c.scale(-1, 1);
  c.drawImage(img, -w / 2, -h, w, h);
  c.restore();
}
export function stroke(
  c: Context,
  color: string,
  w: number,
  points: [number, number][],
  glow = 0,
) {
  c.save();
  c.lineWidth = w;
  c.strokeStyle = color;
  c.shadowBlur = glow;
  c.shadowColor = color;
  c.lineJoin = c.lineCap = "round";
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.stroke();
  c.restore();
}
export function ring(
  c: Context,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number,
  ratio = 1,
  angle = 0,
) {
  if (alpha <= 0 || r <= 0) return;
  c.save();
  c.globalAlpha *= Math.min(1, alpha);
  c.translate(x, y);
  c.scale(1, ratio);
  c.rotate(angle);
  c.strokeStyle = color;
  for (const k of [1, 0.965, 0.81]) {
    c.lineWidth = k === 1 ? 2 : 1;
    c.beginPath();
    c.arc(0, 0, r * k, 0, tau);
    c.stroke();
  }
  c.beginPath();
  for (let i = 0; i < 72; i++) {
    const a = (i * tau) / 72,
      l = r * (i % 6 ? 0.926 : 0.84);
    c.moveTo(l * Math.cos(a), l * Math.sin(a));
    c.lineTo(r * 0.965 * Math.cos(a), r * 0.965 * Math.sin(a));
  }
  c.stroke();
  c.restore();
}
export function dust(
  c: Context,
  t: number,
  color: string,
  n = 110,
  down = false,
  wind = 1,
) {
  c.save();
  c.fillStyle = color;
  c.globalCompositeOperation = "lighter";
  for (let i = 1; i <= n; i++) {
    const speed = 0.072 + ((i * 49) % 47) / 435,
      u = (i * 0.618033 + t * speed) % 1,
      depth = ((i * 13) % 23) / 23;
    const x =
      ((i * 313 + wind * (Math.sin(t * 1.7 + i) * 29 + 190 * u) + 1600) %
        1660) -
      30;
    c.globalAlpha = (0.27 + 0.5 * depth) * Math.sin(u * Math.PI);
    c.beginPath();
    c.ellipse(
      x,
      down ? 900 * u : 900 * (1 - u),
      0.7 + depth * 2,
      1 + depth * 3,
      wind * 0.42,
      0,
      tau,
    );
    c.fill();
  }
  c.restore();
}
export function arc(
  c: Context,
  t: number,
  x: number,
  y: number,
  xx: number,
  yy: number,
  color: string,
  w = 2,
) {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 27; i++) {
    const u = i / 27,
      d =
        (Math.sin(i * 235 + Math.floor(t * 12) * 45) * 21 +
          Math.sin(i * 0.63 + t * 10) * 26) *
        Math.sin(u * Math.PI);
    pts.push([x + (xx - x) * u + d, y + (yy - y) * u + d * 0.56]);
  }
  stroke(c, color, w, pts, 13);
}
export function ink(
  c: Context,
  label: string,
  y: number,
  alpha: number,
  size = 41,
) {
  if (alpha <= 0) return;
  c.save();
  c.globalAlpha *= alpha;
  c.shadowColor = "#030b10";
  c.shadowBlur = 12;
  c.fillStyle = "#fff2c8";
  c.textAlign = "center";
  c.font = "500 " + size + "px 'Songti SC','STSong','SimSun',serif";
  c.fillText(label, 800, y, 1050);
  c.restore();
}
