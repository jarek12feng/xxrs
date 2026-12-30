import { layer } from "../horizon-cinema/layers";
import { disciples } from "../sect-return/cinema";
import {
  beat,
  cover,
  dust,
  ease,
  layers,
  light,
  person,
  ring,
  shade,
  stroke,
  tau,
  type Context,
} from "./brush";
import type { Moment } from "./moment";

export async function mind(c: Context, shadow: boolean) {
  const [mountain, sea, body, flight] = await layers(
    "nascent-journey/spirit-landing",
    "nascent-journey/anchor-water",
    "hero-life/nascent-meditate",
    "hero-life/nascent-flight",
  );
  return (t: number) => {
    const rise = ease(t, 1.42, 3.53),
      fly = ease(t, 3.52, 6.9),
      turn = ease(t, 3.26, 4.09);
    cover(c, mountain, 1.06 + 0.13 * rise);
    person(c, body, 688, 844, 484);
    if (turn) {
      c.save();
      c.globalAlpha = turn;
      cover(c, sea, 1.31 - 0.29 * fly);
      c.restore();
    }
    shade(c, "#102045", 0.27);
    ring(c, 678, 787, 398, "#cbf7ff", 1 - turn, 0.19, -t);
    const x = 680 + 244 * rise + 325 * fly,
      y = 557 - 210 * rise + 168 * fly,
      h = 62 + 239 * rise + 88 * fly;
    const appear = ease(t, 0.65, 1.98);
    light(c, x, y - h / 2, 227, appear * 0.58 + beat(t, 2.34) * 0.38);
    for (let i = 1; i <= 4; i++) {
      const a = fly * 6.7 + i * 0.42;
      const pts: [number, number][] = [];
      for (let j = 0; j < 80; j++) {
        const u = j / 79;
        pts.push([
          x - u * (rise * 245 + fly * 900),
          y -
            h * 0.43 +
            u * (321 * rise - 347 * fly) +
            u * 72 * Math.sin(6 * u + a),
        ]);
      }
      stroke(c, "#beefff", 1.7, pts, 9);
    }
    c.save();
    c.globalCompositeOperation = "screen";
    person(c, flight, x, y, h, false, appear);
    if (shadow)
      person(c, flight, 700 - rise * 271, y + 50, h, true, rise * 0.84);
    c.restore();
    ring(c, 1034, 555, 310 * ease(t, 5.46, 7.37), "#b1feff", 0.83, 0.22, t);
    dust(c, t, "#cefcff", 164);
  };
}

export async function honour(c: Context) {
  const [hall, pupils, hero, seal] = await layers(
    "sect-return/hall",
    "sect-return/disciples",
    "hero-life/nascent-idle",
    "treasures/seal",
  );
  return (t: number) => {
    const u = ease(t, 0, 4.07),
      mark = ease(t, 3.97, 4.97),
      settle = ease(t, 5.64, 7.2);
    cover(c, hall, 1.04 - 0.04 * u);
    disciples(c, pupils, t + 7.86);
    person(c, hero, 800, 743, 516);
    shade(c, "#0e1d30", 0.11 + 0.62 * mark);
    const h = 328 * mark * (1 - settle * 0.83);
    const x = 800 + 72 * settle,
      y = 435 + 77 * settle;
    light(c, x, y, 450, mark * 0.62);
    ring(
      c,
      x,
      y,
      286 * mark * (1 - 0.72 * settle),
      "#ffd281",
      mark,
      1,
      t * 0.36,
    );
    person(c, seal, x, y + h / 2, h);
    dust(c, t, "#ffdf81", 109);
  };
}

import { tools } from "./items";
async function relic(k: "sky" | "jade") {
  const img = new Image();
  img.src =
    "/art/treasures/" +
    (k === "sky" ? "void-shuttle" : "mountain-ink") +
    ".svg";
  await img.decode();
  return img;
}
export async function tool(c: Context, m: Extract<Moment, { shot: "tool" }>) {
  const k = m.tool;
  const [item, back, hero] = await Promise.all([
    k === "jade" || k === "sky" ? relic(k) : layer(tools[k]),
    layer(
      k === "jade"
        ? "secret-realms/ink-pool"
        : k === "sky"
          ? "secret-realms/shuttle"
          : "realm-cinema/chamber",
    ),
    layer("hero-life/" + (m.nascent ? "nascent" : "golden") + "-guard"),
  ]);
  const color =
    k === "spiritPearl" || k === "tideBlade" ? "#bafaff" : "#ffdc85";
  return (t: number) => {
    const up = ease(t, 0, 1.82),
      settle = ease(t, m.phase === "forge" ? 2.29 : 3.79, m.seconds - 0.32);
    cover(c, back, 1.24 - 0.21 * settle);
    shade(c, "#081833", 0.68 - 0.28 * settle);
    person(c, hero, 411, 822, 642, false, settle);
    const x = 800 - 179 * settle,
      y = 725 - 296 * up - 40 * settle + 12 * Math.sin(t * 3);
    const h = (224 + 188 * up) * (1 - 0.67 * settle);
    light(c, x, y, 558, 0.43 + beat(t, 1.8) * 0.47);
    for (const i of [-1, 1])
      ring(
        c,
        x,
        y,
        h * (i === 1 ? 0.85 : 0.73),
        color,
        0.71,
        i === 1 ? 1 : 0.62,
        t * 0.65 * i,
      );
    if (m.phase === "spirit") {
      for (let i = 0; i < 3; i++) {
        const a = (i * tau) / 3 + t * 2;
        const dx = Math.sin(a) * h * 0.73;
        person(
          c,
          item,
          x + dx,
          y + Math.cos(a) * h * 0.45 + h * 0.18,
          h * 0.36,
          false,
          up * (1 - settle) * 0.65,
        );
      }
    }
    person(c, item, x, y + h / 2, h);
    if (m.phase !== "forge") {
      const u = ease(t, 1.94, 3.39);
      const orb = m.phase === "bind" ? "#e55032" : color;
      for (let i = 0; i < 6; i++) {
        const a = (i * tau) / 6 + t * 1.7;
        const d = 450 * (1 - u);
        const xx = x + d * Math.cos(a),
          yy = y + d * Math.sin(a);
        if (t < 1.94 || t > 3.56) continue;
        c.fillStyle = orb;
        c.beginPath();
        c.arc(xx, yy, 7, 0, tau);
        c.fill();
        light(c, xx, yy, 43, 0.69);
      }
      light(c, x, y, 254, beat(t, 3.39, 0.26));
    }
    dust(c, t * 1.7, color, 116);
  };
}
