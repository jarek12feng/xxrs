import type { Flourish } from "../high-realms/page";
import type { SoundCue } from "../sound-cues";
import { ease, light, person, ring } from "./brush";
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
  const effect = f.art ? new Image() : null;
  if (effect && f.art) {
    const art = { blade: "jian", spring: "vine", breath: "slash" };
    effect.src = "/art/scene-signs/" + art[f.art] + ".webp";
  }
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
        if (effect?.naturalWidth) {
          c.save();
          c.translate(xx, yy);
          c.rotate(Math.PI / 2 + Math.atan2(ty - y, tx - off) - i * .33);
          c.shadowColor = "#72eafa";
          c.shadowBlur = 10;
          c.drawImage(effect, -r * .24, 0, r * .48, r * 1.87);
          c.restore();
        }
        light(c, xx, yy, 53, 0.67);
      }
    } else if (f.art === "spring") {
      for (const side of [-1, 1]) {
        if (!effect?.naturalWidth) continue;
        c.save();
        c.translate(x, y + r);
        c.scale(side, 1);
        c.drawImage(effect, -r * .98, -r * p * 2.13, r * .92, r * p * 2.13);
        c.restore();
      }
      ring(c, x, y + r, r * p * 1.37, "#99ffaa", 0.92, 0.22, u * 4);
    } else if (f.art === "breath") {
      for (const side of [-1, 1]) {
        const a = side === 1 ? p : 1 - p;
        const xx = off + (tx - off) * a;
        const yy = y + (ty - y) * a + side * r * .72 * Math.sin(a * Math.PI);
        if (effect?.naturalWidth) {
          c.save();
          c.translate(xx, yy);
          c.scale(side, 1);
          c.rotate(.56 + side * Math.cos(a * Math.PI) * .32);
          c.drawImage(effect, -r * 1.32, -r * .08, r * 1.42, r * .98);
          c.restore();
        }
        light(c, xx, yy, 57, .77);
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
