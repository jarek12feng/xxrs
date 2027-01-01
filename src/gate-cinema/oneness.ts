import type { State } from "../world";
import { mist, plate, pose } from "../horizon-cinema/layers";
import {
  beat,
  ease,
  layers,
  light,
  shotFrame,
  tau,
  type Context,
} from "../threshold/brush";
import { echoes, oldViews, verse } from "./echoes";
import { actor, air, threshold, veil } from "./threshold";
import { firstGlimpse } from "./river";

// The reflection breaks from the point where the last petal touches the water.
function reflection(
  c: Context,
  river: HTMLImageElement,
  boy: HTMLImageElement,
  t: number,
) {
  c.drawImage(river, 0, 586, river.width, river.height - 586, 0, 0, 1600, 900);
  const dt = Math.max(0, t - 14.55);
  const alpha = 1 - ease(dt, 0.3, 1.48);
  c.save();
  c.translate(780, 455);
  c.scale(1, -1);
  for (let i = 0; i < 125; i++) {
    const d = Math.abs(i - 42);
    const displacement =
      Math.sin(i * 0.39 - t * 3.1) * (1.2 + d * 0.054) +
      Math.sin(d * 0.62 - dt * 27) * 98 * ease(dt, d * 0.012, d * 0.012 + 0.6);
    c.globalAlpha = alpha * (0.72 + 0.12 * Math.cos(i + t * 2));
    c.drawImage(
      boy,
      955,
      i * 6,
      955,
      7,
      -577 + displacement,
      -405 + i * 7.2,
      1154,
      8.5,
    );
  }
  c.restore();
  const drop = ease(t, 12.85, 14.55);
  c.save();
  c.translate(
    800 + 221 * (1 - drop) + 44 * Math.sin(drop * tau),
    -22 + 578 * drop,
  );
  c.rotate(3.4 * drop);
  c.fillStyle = "#fff6df";
  c.beginPath();
  c.ellipse(0, 0, 15, 27, 0, 0, tau);
  c.fill();
  c.restore();
  light(c, 800, 556, 110 + 351 * dt, 0.71 * beat(t, 14.64, 0.34));
}

// Five separate currents, each with a different arrival. Their common endpoint
// descends with the nascent spirit until it reaches the seated figure's heart.
function gather(c: Context, t: number, x: number, y: number) {
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let j = 0; j < 5; j++) {
    const start = 15.64 + j * 0.43;
    const p = ease(t, start, start + 2.75);
    if (!p || p === 1) continue;
    const point = (q: number) => {
      const a = (j * tau) / 5 + 3.06 * q;
      const r = 1056 * (1 - q);
      return [x + r * Math.cos(a), y + r * Math.sin(a) * 0.59] as const;
    };
    const [x1, y1] = point(p);
    // A soft glint and scattered motes disappear into the seated spirit.
    // Keep the painted scene visible between the five arrivals.
    const fade = 1 - ease(p, 0.82, 1);
    light(c, x1, y1, 110, 0.63 * fade);
    for (let i = 0; i < 18; i++) {
      const drift = (i * 0.618 + t * 0.46) % 1;
      const [xx, yy] = point(Math.max(0, p - drift * 0.13));
      const spread = 18 + drift * 68;
      light(c, xx + spread * Math.cos(i * 7.1 + t), yy + spread * Math.sin(i * 5.6 + t),
        5 + (i % 5) * 3, 0.60 * (1 - drift) * fade);
    }
  }
  c.restore();
}

function inscription(c: Context, t: number, age?: number) {
  c.save();
  c.globalAlpha = ease(t, 22.58, 23.65) - ease(t, 26.5, 27.36);
  const wash = c.createLinearGradient(0, 490, 0, 900);
  wash.addColorStop(0, "#04112400");
  wash.addColorStop(0.61, "#041124bd");
  wash.addColorStop(1, "#0311248c");
  c.fillStyle = wash;
  c.fillRect(0, 490, 1600, 410);
  c.textAlign = "center";
  c.shadowColor = "#081529";
  c.shadowBlur = 8;
  c.fillStyle = "#fff2c9";
  c.font = "94px KaiTi,STKaiti,SimSun,serif";
  c.fillText("万 念 归 一", 800, 712);
  c.fillStyle = "#ffe2a0";
  c.font = "35px SimSun,serif";
  c.fillText(
    (age ? Math.floor(age / 12) + " 岁　·　" : "") + "心境圆满　·　元婴圆满",
    800,
    784,
  );
  c.restore();
}

export async function prepareOneness(canvas: HTMLCanvasElement, s?: State) {
  const c = canvas.getContext("2d", { alpha: false });
  if (!c) throw Error("无法绘制归一");
  const memory = echoes(s);
  const age = s?.age;
  const [views, [river, cloud, boat, boy, hero, soul, gate, sheet]] =
    await Promise.all([
      oldViews(c, memory),
      layers(
        "cloud-prologue/river",
        "cloud",
        "cloud-prologue/boat",
        "cloud-prologue/boy",
        "hero-life/nascent-meditate",
        "soul",
        "cloud-prologue/gate",
        "gate-cinema/male",
      ),
    ]);
  const door = threshold(c, gate, cloud, actor(c, sheet, "male"));
  return shotFrame(c, (t) => {
    if (t < 10) return views(t);
    if (t < 12.85) {
      firstGlimpse(c, river, cloud, boat, boy, t - 10, 1);
      verse(c, memory.lines[4], ease(t, 10.16, 10.49) - ease(t, 12.37, 12.78));
      veil(c, 0.74 * (1 - ease(t, 10, 10.38)), "#ead9ba");
    } else if (t < 15.83) {
      reflection(c, river, boy, t);
    } else if (t < 22.54) {
      // Leave the profile clear as the spirit moves down in front of his
      // outstretched hand. It turns inward only below his chin.
      const settle = ease(t, 18.08, 20.22);
      const x =
        1137 + 39 * Math.sin(Math.PI * settle) - 315 * ease(t, 19.25, 20.22);
      const y = 227 + 269 * ease(t, 18.04, 19.56) + 7 * Math.cos(t * 2);
      plate(c, river, 1.34 - 0.31 * ease(t, 15.73, 21.29), 800, 576);
      air(c, t, 92);
      mist(c, cloud, 1410 - t * 30, 715, 1950, 0.53);
      c.drawImage(hero, 478, -58, 644, 859);
      mist(c, cloud, 834, 849, 2196, 0.78);
      gather(c, t, x, y);
      if (t < 20.21) {
        c.save();
        c.globalAlpha = 1 - ease(t, 19.67, 20.21);
        light(c, x, y, 329, 0.69);
        pose(c, soul, x, y, 294 - 239 * settle, t >= 17.83);
        c.restore();
      }
      light(c, x, y - 61, 108, 0.76 * beat(t, 17.83, 0.25));
      light(c, 822, 496, 390, 0.87 * beat(t, 20.23, 0.58));
      const part = ease(t, 20.35, 22.54);
      for (const side of [-1, 1])
        mist(
          c,
          cloud,
          800 + side * (1550 - 990 * part),
          520,
          2610,
          part * 0.95,
        );
    } else {
      door(-4.7 + 4.7 * ease(t, 22.54, 28));
      const part = 1 - ease(t, 22.54, 24.85);
      for (const side of [-1, 1])
        mist(
          c,
          cloud,
          800 + side * (1550 - 990 * part),
          520,
          2610,
          part * 0.95,
        );
      inscription(c, t, age);
    }
    veil(c, ease(t, 12.53, 12.85) - ease(t, 12.85, 13.22), "#102f40");
    veil(c, ease(t, 15.34, 15.83) - ease(t, 15.83, 16.36), "#123444");
    veil(c, ease(t, 21.71, 22.54) - ease(t, 22.54, 23.36), "#fff4d8");
  });
}
