export type Context = CanvasRenderingContext2D;
export async function layer(key: string) {
  const image = new Image();
  image.src =
    "/art/" + (key.includes("/") ? key : "horizon-cinema/" + key) + ".webp";
  await image.decode();
  return image;
}
export function ease(t: number, a: number, b: number) {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
export function plate(
  c: Context,
  img: HTMLImageElement,
  z: number,
  x = 800,
  y = 450,
) {
  c.drawImage(img, (1 - z) * x, (1 - z) * y, 1600 * z, 900 * z);
}
export function light(
  c: Context,
  x: number,
  y: number,
  r: number,
  strength: number,
) {
  if (strength <= 0) return;
  c.save();
  c.globalCompositeOperation = "lighter";
  c.globalAlpha *= strength;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, "#fff8ce");
  g.addColorStop(0.3, "#ffbb6466");
  g.addColorStop(1, "#ea8e2c00");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  c.restore();
}
export function mist(
  c: Context,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  alpha: number,
) {
  if (alpha <= 0) return;
  c.save();
  c.globalAlpha *= alpha;
  c.drawImage(img, x - w / 2, y - w / 6, w, w / 3);
  c.restore();
}
export function pose(
  c: Context,
  img: HTMLImageElement,
  x: number,
  y: number,
  h: number,
  second: boolean,
) {
  const split = img.width * (img.width === 1350 ? 0.5 : 0.438);
  const w = second ? img.width - split : split;
  const scaled = (w * h) / img.height;
  c.drawImage(
    img,
    second ? split : 0,
    0,
    w,
    img.height,
    x - scaled / 2,
    y - h / 2,
    scaled,
    h,
  );
}
