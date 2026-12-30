import type { Flourish } from "../high-realms/page";
import type { SoundCue } from "../sound-cues";
import { ease, light, person, ring, stroke, tau } from "./brush";
import { tools } from "./items";

const accents = {
  blade: "blade-pass",
  spring: "spring-return",
  breath: "breath-draw",
  tideBlade: "tide-blade",
  spiritPearl: "pearl-ward",
  tideSeal: "seal-press",
} as const;
export function flourishCue(f: Flourish): SoundCue | undefined {
  const key = f.art ?? f.tool;
  return key && accents[key];
}

// Reuse the quoted exchange the player actually committed. No second roll or
// parsing of combat text. Coordinates are local to the current battle field.
export function playFlourish(
  canvas: HTMLCanvasElement,
  f: Flourish,
  quick: boolean,
) {
  const root = canvas.parentElement!;
  const actor = root.querySelector(".actor-body")?.getBoundingClientRect();
  const hero = root.querySelector(".hero-body")?.getBoundingClientRect();
  const box = canvas.getBoundingClientRect();
  const c = canvas.getContext("2d");
  if (!actor || !hero || !c || !box.width || !box.height) return;
  const scale = Math.min(2, window.devicePixelRatio);
  canvas.width = box.width * scale;
  canvas.height = box.height * scale;
  c.scale(scale, scale);
  const x = hero.x - box.x + hero.width / 2,
    y = hero.y - box.y + hero.height * 0.56;
  const tx = actor.x - box.x + actor.width / 2,
    ty = actor.y - box.y + actor.height * 0.54;
  const r = hero.height * 0.4,
    off = x + r * 0.65;
  const item = f.tool ? new Image() : null;
  if (item && f.tool) item.src = "/art/" + tools[f.tool] + ".webp";
  const duration = quick ? 400 : 894;
  let frame = 0;
  const start = performance.now();
  function clear() {
    cancelAnimationFrame(frame);
    c!.clearRect(0, 0, box.width, box.height);
    delete canvas.dataset.bloom;
  }
  canvas.dataset.bloom = f.art ?? f.tool;
  const draw = (now: number) => {
    const u = Math.max(0, (now - start) / duration);
    if (u >= 1 || !canvas.isConnected) {
      clear();
      return;
    }
    c.clearRect(0, 0, box.width, box.height);
    const p = ease(u, 0.07, 0.75);
    c.save();
    c.globalAlpha = (1 - ease(u, 0.68, 1)) * ease(u, 0, 0.11);
    if (f.art === "blade") {
      ring(c, off, y, r * (1 - p * 0.62), "#b6faff", 1 - p * 0.84, 1, p * 2.2);
      for (let i = -1; i <= 1; i++) {
        const z = ease(u, 0.14 + Math.abs(i) * 0.09, 0.59 + Math.abs(i) * 0.12);
        const xx = off + (tx - off) * z,
          yy = y + (ty - y) * z;
        const pts: [number, number][] = [];
        for (let j = 0; j < 24; j++) {
          const l = j / 23;
          pts.push([xx - r * 1.95 * l, yy + r * l * (0.72 * i + 0.32 * l)]);
        }
        stroke(c, "#86edfc", 3, pts, 12);
        stroke(c, "#ffffff", 1.3, pts, 4);
        light(c, xx, yy, 53, 0.67);
      }
    } else if (f.art === "spring") {
      for (const side of [-1, 1]) {
        const points: [number, number][] = [];
        for (let j = 0; j < 54; j++) {
          const z = (p * j) / 53,
            a = z * 4.8 + u * 2.3;
          const xx = x + side * r * Math.sin(a) * (0.61 + 0.55 * z);
          const yy = y + r * (1.14 - 1.95 * z);
          points.push([xx, yy]);
          if (j % 5 === 0) {
            c.save();
            c.translate(xx, yy);
            c.rotate(side * (a + j));
            c.fillStyle = j % 2 ? "#bdff96" : "#54d58d";
            c.shadowBlur = 6;
            c.shadowColor = "#60ffad";
            c.beginPath();
            c.moveTo(0, 0);
            c.quadraticCurveTo(8, -11, 22, 0);
            c.quadraticCurveTo(9, 7, 0, 0);
            c.fill();
            c.restore();
          }
        }
        stroke(c, "#adffab", 2, points, 9);
      }
      ring(c, x, y + r, r * p * 1.37, "#99ffaa", 0.92, 0.22, u * 4);
    } else if (f.art === "breath") {
      for (const side of [-1, 1]) {
        const tint = side === 1 ? "#8ffaff" : "#ffe6a1";
        for (let i = 0; i < 4; i++) {
          const pts: [number, number][] = [];
          for (let j = 0; j <= 60; j++) {
            const a =
              (side === 1 ? p : 1 - p) +
              (((side === 1 ? -1 : 1) * j) / 60) * 0.69;
            if (a < 0 || a > 1) continue;
            pts.push([
              off + (tx - off) * a,
              y +
                (ty - y) * a +
                side *
                  r *
                  Math.sin(a * Math.PI) *
                  (0.69 * Math.sin(a * tau + u * 4) + i * 0.081),
            ]);
          }
          stroke(c, tint, i === 0 ? 3 : 1, pts, 7);
          if (!i && pts[0]) light(c, ...pts[0], 57, 0.77);
        }
      }
    }
    if (item?.naturalWidth) {
      const xx = f.tool === "tideBlade" ? off + (tx - off) * p : off;
      ring(c, xx, y, r * 0.82, "#ffe59b", 0.98, 1, u * 4);
      light(c, xx, y, r * 1.49, 0.61);
      person(c, item, xx, y + r * 0.58, r * 1.16);
    }
    c.restore();
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);
  return clear;
}
