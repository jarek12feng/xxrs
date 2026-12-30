import { ease, light, type Context } from "../../horizon-cinema/layers";
import { guest } from "./procession";

function fighter(c: Context, img: HTMLImageElement, x: number, pose: number, facing: number) {
  c.save();
  c.translate(x, 506);
  c.scale(facing, 1);
  c.fillStyle = "#17253855";
  c.beginPath();
  c.ellipse(-8, 0, 75, 8, 0, 0, Math.PI * 2);
  c.fill();
  if (img.height > img.width) {
    const width = 148 * img.width / img.height;
    c.drawImage(img, -width / 2, -148, width, 148);
  } else c.drawImage(img, pose % 2 * 896, pose > 1 ? 448 : 0, 896, 448, -152, -147, 304, 152);
  c.restore();
}

// Pass the spectators on the stone terrace, catch one exchange, then pull
// behind the arriving player. No contender wins or loses in this shot.
export function ringside(c: Context, t: number, court: HTMLImageElement, sheet: HTMLImageElement,
  palm: HTMLImageElement, blade: HTMLImageElement) {
  const approach = ease(t, 9, 10.81);
  const recover = ease(t, 10.89, 11.76);
  const retreat = ease(t, 11.36, 14.5);
  const rush = ease(t, 10.44, 10.81);
  const impact = rush - ease(t, 10.81, 11.27);
  const zoom = 1.79 + .36 * approach - 1.135 * retreat;
  const x = 534 + 266 * ease(t, 8.95, 10.68);
  c.save();
  c.translate(800 + 4 * impact * Math.cos(t * 40), 451 + 4 * impact * Math.sin(t * 48));
  c.scale(zoom, zoom);
  c.translate(-x, -450);
  c.drawImage(court, 0, 0, 1600, 900);
  const stance = t < 10.08 ? 0 : t < 10.54 ? 1 : t < 11.24 ? 2 : t < 11.55 ? 3 : 0;
  const spread = 224 - 117 * rush + 93 * recover;
  fighter(c, blade, 800 - spread, stance, -1);
  fighter(c, palm, 800 + spread, stance, 1);
  if (impact) {
    light(c, 800, 437, 110, impact);
    c.save();
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = impact;
    const pulse = ease(t, 10.76, 11.28);
    c.strokeStyle = "#effdff";
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(800, 437, 18 + 187 * pulse, 6 + 62 * pulse, -.36, 0, Math.PI * 2);
    c.stroke();
    for (let i = 0; i < 36; i++) {
      const a = i * 2.4, r = pulse * (88 + i * 3);
      c.beginPath();
      c.moveTo(800 + r * Math.cos(a), 437 + r * Math.sin(a) + pulse * pulse * 60);
      c.lineTo(800 + .85 * r * Math.cos(a), 437 + .85 * r * Math.sin(a) + pulse * pulse * 55);
      c.stroke();
    }
    c.restore();
  }
  c.restore();
  if (retreat > 0) {
    const h = 1320 - 805 * retreat;
    const foot = 1590 - 765 * retreat;
    const heroX = -487 + 888 * retreat;
    c.fillStyle = "#14233966";
    c.beginPath();
    c.ellipse(heroX, foot, 124, 16, 0, 0, Math.PI * 2);
    c.fill();
    guest(c, sheet, "hero", heroX, foot - h * .47, h);
    guest(c, sheet, "flag", 2420 - 903 * retreat, 482, 914, -1, Math.sin(t * 2) * .012);
  }
}
