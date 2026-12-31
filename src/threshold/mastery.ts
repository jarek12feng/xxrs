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

type Division = Extract<Moment, { shot: "mind" }>;

function catchBell(c: Context, bell: HTMLImageElement, t: number, scene: Division) {
  const fall = Math.min(1, Math.max(0, (t - 3.62) / 1.9));
  const caught = ease(t, 5.52, 6.45);
  const x = 1112 - 58 * fall, y = 279 + 323 * fall ** 2 - 64 * caught;
  const hit = beat(t, 5.52, .21) + (scene.thunder ? beat(t, 6.48, .2) : 0);
  const color = scene.method === "spring" ? "#a8e48d" : scene.method === "breath" ? "#89faff" : "#ffeba3";
  c.save();
  c.globalAlpha = ease(t, 3.66, 4.15);
  c.save();
  c.translate(x, y - 126);
  c.rotate(.42 - .29 * fall - .14 * caught + .12 * hit);
  person(c, bell, 0, 134, 268);
  c.restore();
  c.globalAlpha *= ease(t, 4.45, 5.52);
  const base = 598 - 64 * caught;
  if (scene.method === "spring") {
    c.strokeStyle = "#67482c";
    c.lineWidth = 20;
    c.beginPath();
    c.moveTo(1580,860);
    c.bezierCurveTo(1360,590,1172,base + 76,980,base - 14);
    c.stroke();
    for (let i = 0; i < 19; i++) {
      c.beginPath();
      c.ellipse(996 + i * 19, base + 6 * i, 30, 10, i % 2 ? .83 : -.44, 0, tau);
      c.fillStyle = i % 2 ? "#548251" : "#a8cf7b";
      c.fill();
    }
  } else if (scene.method === "breath") {
    for (let i = 0; i < 9; i++)
      ring(c, x, base + i * 18, 132 + i * 23, color, .8 - .08 * i, .16, t + i);
  } else {
    stroke(c, color, 6, [[693,331],[990,base-9],[1137,base-3],[1301,base-81]], 22);
  }
  light(c, x, base, 180, .68);
  if (scene.thunder && hit > .08)
    stroke(c, "#edecff", 4, [[951,0],[1013,107],[978,122],[1048,y-187]], 18);
  light(c, x, y - 124, 270, hit * .88);
  for (const at of scene.thunder ? [5.52,6.48] : [5.52]) {
    const u = ease(t, at, at + 1.2);
    ring(c, x, y - 53, 470*u, color, 1-u, .36);
  }
  c.restore();
}

export async function mind(c: Context, scene: Division) {
  const { shadow } = scene;
  const [mountain, sea, body, flight] = await layers(
    shadow ? "nascent-journey/spirit-landing" : "nascent-tribulation/tribulation-platform-v1",
    shadow ? "nascent-journey/anchor-water" : "outer-sea/ferry",
    "hero-life/nascent-meditate",
    "hero-life/nascent-flight",
  );
  const bell = shadow ? undefined : await layer("treasures/bell");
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
    const x = shadow ? 680 + 244 * rise + 325 * fly : 680 + 48 * rise + 76 * fly,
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
    if (bell) catchBell(c, bell, t, scene);
    else ring(c, 1034, 555, 310 * ease(t, 5.46, 7.37), "#b1feff", 0.83, 0.22, t);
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
