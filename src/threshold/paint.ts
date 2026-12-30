import { layer } from "../horizon-cinema/layers";
import type { Moment } from "./moment";
import {
  arc,
  beat,
  cover,
  dust,
  ease,
  ink,
  layers,
  light,
  person,
  ring,
  shade,
  shotFrame,
  stroke,
  tau,
  type Context,
  type Paint,
} from "./brush";
import { formatLifeMonths } from "../progression/cultivation";
import { honour, mind, tool } from "./mastery";
import { lamp, past } from "./people";
import { answer } from "./memory";

async function forge(c: Context) {
  const [wide, eyes, key] = await layers(
    "threshold/forge",
    "threshold/promise",
    "threshold/key",
  );
  return (t: number) => {
    const look = ease(t, 3.75, 4.47),
      touch = ease(t, 7.63, 8.35);
    if (look < 1) {
      cover(c, wide, 1.02 + 0.12 * ease(t, 0, 4.4), 0.5, 0.2);
      light(
        c,
        800,
        347,
        365,
        0.31 + 0.08 * Math.sin(t * 8) + beat(t, 2.4) * 0.48,
      );
      ring(
        c,
        800,
        316,
        185 + 125 * ease(t, 1, 3.7),
        "#ffd36a",
        beat(t, 2.4, 1.2),
        0.21,
        t * 1.3,
      );
    }
    if (look > 0 && touch < 1) {
      c.save();
      c.globalAlpha = look;
      cover(c, eyes, 1.01 + 0.16 * ease(t, 3.8, 8.3), 0.54, 0.34);
      c.restore();
    }
    if (touch > 0) {
      c.save();
      c.globalAlpha = touch;
      cover(c, key, 1.17 - 0.14 * ease(t, 7.6, 12), 0.53, 0.69);
      c.restore();
      light(c, 803, 455, 183, 0.55 * beat(t, 8.42) + 0.33 * beat(t, 10.3));
    }
    dust(c, t, "#ef923c", 72);
  };
}

async function retreat(c: Context, m: Extract<Moment, { shot: "retreat" }>) {
  const [chamber, mountain, hero] = await layers(
    "realm-cinema/chamber",
    "realm-cinema/ridge",
    "hero-life/" + (m.nascent ? "nascent" : "golden") + "-meditate",
  );
  return (t: number) => {
    const u = t / m.seconds,
      season = ease(u, 0.08, 0.26) * (1 - ease(u, 0.54, 0.73)),
      rise = ease(u, 0.64, 0.86);
    cover(c, chamber, 1.03 + 0.19 * u);
    if (season > 0) {
      c.save();
      c.globalAlpha = season;
      cover(c, mountain, 1.21 - 0.2 * u, 0.7, 0.35);
      shade(c, "#56d995", beat(u, 0.21, 0.09) * 0.16);
      shade(c, "#ff8724", beat(u, 0.397, 0.094) * 0.32);
      shade(c, "#badbff", beat(u, 0.56, 0.075) * 0.47);
      c.globalAlpha *= Math.min(1, season);
      dust(
        c,
        t * 2.48,
        u < 0.3 ? "#ffcad8" : u < 0.49 ? "#fba339" : "#edffff",
        230,
        true,
        1.8,
      );
      c.restore();
    }
    c.save();
    c.globalAlpha = 1 - season;
    dust(c, t * 0.84, "#f8d7a1", 147, true);
    person(c, hero, 800, 808, 598 + 78 * u);
    ring(
      c,
      800,
      747,
      492 - 91 * u,
      m.fast ? "#90f9f8" : "#f5c05b",
      0.78,
      0.21,
      t * (m.fast ? 1.9 : 0.37),
    );
    const x = 800,
      y = 577 + 24 * Math.cos(t * 2);
    light(c, x, y, 186 + rise * 145, 0.43 + 0.13 * Math.cos(t * 5));
    if (!m.nascent) {
      const g = c.createRadialGradient(x - 14, y - 16, 2, x, y, 43);
      g.addColorStop(0, "#fffef8");
      g.addColorStop(0.36, "#ffce64");
      g.addColorStop(0.86, "#bf5711");
      g.addColorStop(1, "#ffeda5");
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, 22 + 21 * rise, 0, tau);
      c.fill();
    }
    if (m.warm && m.target === 899) {
      for (let i = 0; i < 6; i++) {
        const a = (i * tau) / 6 + t * 0.5,
          d = 265 * (1 - ease(u, 0.63 + i * 0.024, 0.81 + i * 0.024));
        light(c, x + d * Math.cos(a), y + d * 0.64 * Math.sin(a), 55, 0.87);
      }
    } else if (m.warm && rise > 0.27)
      arc(c, t, x - 75, y + 14, x + 70, y - 20, "#b4e5ff");
    if (m.insight && rise) {
      const tint =
        m.insight === "spring"
          ? "#9bf196"
          : m.insight === "blade"
            ? "#f2fcff"
            : "#79eeff";
      for (const side of [-1, 1]) {
        const line: [number, number][] = [];
        for (let i = 0; i <= 48; i++) {
          const f = 1 - (rise * i) / 48;
          const wave = m.insight === "blade" ? 0 : Math.sin(f * 8 + t) * 92 * f;
          line.push([x + side * 592 * f, y - 216 * f + side * wave]);
        }
        stroke(
          c,
          side > 0 && m.insight === "breath" ? "#ffdf89" : tint,
          3,
          line,
          12,
        );
        light(c, ...line[48]!, 92, 0.6);
      }
    }
    c.restore();
    const g = c.createLinearGradient(0, 640, 0, 900);
    g.addColorStop(0, "#03101900");
    g.addColorStop(1, "#031019ee");
    c.fillStyle = g;
    c.fillRect(0, 640, 1600, 260);
    const elapsed =
      u >= 0.69
        ? m.months
        : Math.floor((m.months / 12) * ease(u, 0.11, 0.69)) * 12;
    ink(
      c,
      u < 0.72
        ? "山中已过 " + formatLifeMonths(elapsed)
        : "出关　" +
            Math.floor(m.age / 12) +
            " 岁" +
            (m.warm ? "　·　添寿十年" : ""),
      815,
      ease(u, 0.08, 0.15),
      40,
    );
  };
}

async function passage(c: Context, m: Extract<Moment, { shot: "pass" }>) {
  const q = m.who === "qin",
    clear = m.end === "clear",
    last = m.step === 2 && clear;
  const [close, world, actor, hero] = await Promise.all([
    layer(m.step ? "nascent-journey/anchor-water" : "threshold/" + m.who),
    layer("nascent-journey/sky-breach"),
    layer(
      "peer-realms/" +
        (q
          ? "qin-nascent-ready"
          : m.step === 1
            ? "su-nascent-ready"
            : "su-nascent-brush"),
    ),
    last && layer("hero-life/nascent-" + (m.alone ? "idle" : "flight")),
  ]);
  const tint = q ? "#ffd69a" : "#b9faff";
  return (t: number) => {
    const move = ease(t, 0, 3.6),
      pull = ease(t, 2.85, 3.52),
      win = ease(t, 3.45, 5.25);
    if (pull < 1 && m.step) {
      cover(c, close, 1.12 - move * 0.12);
      shade(c, "#061228", 0.64);
      const guard = m.step === 1;
      const x = guard ? 704 : 546,
        y = guard ? 305 : 450;
      ring(c, x, y, guard ? 435 - 230 * move : 374, tint, 0.67, 1, t * 0.45);
      if (guard) {
        for (let i = 0; i < 4; i++) {
          const d = 345 - 229 * move + i * 12;
          ring(c, x, y, d, tint, 0.64, 0.43 + i * 0.12, -t);
        }
        if (m.thunder && t > 1.35 && t < 2.67)
          for (let i = 0; i < 4; i++)
            arc(c, t, 360 + i * 223, 0, x, y, "#d8b3ff", 3);
      } else {
        const stars: [number, number][] = [];
        for (let i = 0; i <= 12; i++) {
          const a = i * 2.41,
            r = (285 * (12 - i)) / 12;
          if (t < 0.11 * i + 0.28) break;
          const sx = x + r * Math.cos(a),
            sy = y + r * Math.sin(a);
          stars.push([sx, sy]);
          light(c, sx, sy, 32, 0.94);
          ring(c, sx, sy, 8, tint, 0.98);
        }
        stroke(c, tint, 1.8, stars, 6);
      }
      person(c, actor, 1025, 1090 + 45 * move, 992 + 45 * move);
      light(c, x, y, 120 + 140 * beat(t, 1.83), 0.72);
      if (!guard || q) {
        c.fillStyle = "#fffbe6";
        c.beginPath();
        c.arc(x, y, (guard ? 34 : 16) * move, 0, tau);
        c.fill();
      }
    } else if (pull < 1) {
      cover(c, close, 1.105 - 0.1 * move, q ? 0.85 : 0.68, 0.48);
      if (!q) {
        for (const side of [-1, 1]) {
          const x = 305 + side * (133 - 104 * move),
            y = 222 - side * (14 + 21 * move);
          light(c, x, y, 145, 0.46);
          c.fillStyle = "#e5ffffc4";
          c.beginPath();
          c.arc(x, y, 68, 0, tau);
          c.fill();
        }
        const u = ease(t, 0.36, 1.86);
        for (let k = 0; k < 4; k++) {
          const pts: [number, number][] = [];
          for (let i = 0; i < 64; i++) {
            const f = (u * i) / 63;
            pts.push([
              383 - f * 436,
              605 -
                91 * Math.sin(f * 3.24) +
                k * 5 +
                15 * Math.sin(f * 7 + t * 3),
            ]);
          }
          stroke(c, tint, 1.4, pts, 7);
        }
      } else {
        const f = ease(t, 0.52, 1.83);
        for (let k = 0; k < 3; k++)
          stroke(
            c,
            k === 1 ? "#fffde4" : "#ffcf8c",
            1.7,
            [
              [208 + k * 58, 800],
              [208 + k * 58 + f * 209, 800 - 738 * f],
            ],
            13,
          );
      }
      light(c, q ? 371 : 378, q ? 762 : 605, 360, beat(t, 1.83) * 0.85);
    }
    if (pull > 0) {
      c.save();
      c.globalAlpha = pull;
      cover(c, world, 1.17 - 0.13 * win);
      shade(c, clear ? "#071434" : "#201125", 0.49);
      const dist = clear ? 250 * win : 140 * (1 - win);
      for (const side of [-1, 1]) {
        const x = 587 + side * dist;
        arc(c, t, x, 40, 583 + side * dist * 0.4, 731, tint, 2);
      }
      ring(
        c,
        568,
        456,
        265 + 144 * win,
        tint,
        clear ? 0.85 : 1 - win,
        1,
        t * 0.49,
      );
      if (m.step === 1) {
        ring(c, 1025, 509, 290, tint, 0.84, 0.91, -t);
        light(c, 1005, 510, 120, 0.6);
      }
      if (m.step === 2) {
        for (let i = 0; i < 4; i++) {
          const pts: [number, number][] = [];
          for (let j = 0; j < 78; j++) {
            const f = j / 77;
            pts.push([
              70 + f * 1460,
              380 + 170 * Math.sin(f * 5 + t * 0.7 + i * 0.18) - i * 16,
            ]);
          }
          stroke(c, tint, 1.5, pts, 6);
        }
      }
      const fly = last ? ease(t, 4.32, 7.7) : 0;
      person(
        c,
        actor,
        1060 - fly * 470,
        780 - fly * 256,
        620 - fly * 507,
        false,
        1 - fly,
      );
      light(
        c,
        587,
        442,
        clear ? 510 : 280,
        clear ? 0.29 + 0.49 * win : 0.2 * (1 - win),
      );
      if (last && q)
        for (const at of [4.3, 5.22, 6.2]) {
          const v = ease(t, at, at + 1.3);
          ring(c, 590, 440, 50 + 460 * v, tint, beat(t, at + 0.34, 0.38), 0.72);
          light(c, 590, 440, 380, beat(t, at, 0.17) * 0.55);
        }
      if (last && !q) {
        c.fillStyle = "#eaffff";
        c.beginPath();
        c.arc(591, 260, 55 * win, 0, tau);
        c.fill();
        light(c, 591, 260, 244, 0.83 * win);
      }
      if (hero && t > 6.2) {
        const back = ease(t, 6.2, 7.18),
          up = ease(t, 7.35, 9.53);
        shade(c, "#051427", 0.32 * back);
        const x = 360 + (m.alone ? 0 : 226 * up),
          y = 859 - (m.alone ? 0 : 484 * up);
        person(
          c,
          hero,
          x,
          y,
          467 * (m.alone ? 1 : 1 - 0.85 * up),
          false,
          back * (m.alone ? 1 : 1 - up),
        );
        const path: [number, number][] = [];
        for (let i = 0; i < 80; i++) {
          const f = (i / 79) * up;
          path.push([590 + 465 * f + 115 * Math.sin(f * 4), 441 - 448 * f]);
        }
        stroke(c, tint, 3, path, 18);
        light(c, ...path[79]!, 110, back);
        if (m.alone) ring(c, x, 861, 230, tint, back * 0.68, 0.19, t);
      }
      if (!clear) shade(c, "#04031b", win * 0.51);
      c.restore();
    }
    dust(c, t * 1.44, tint, 120, !clear);
  };
}

export async function prepareMoment(canvas: HTMLCanvasElement, m: Moment) {
  const c = canvas.getContext("2d")!;
  let paint: Paint;
  switch (m.shot) {
    case "lamp":
      paint = await lamp(c, m);
      break;
    case "past":
      paint = await past(c, m);
      break;
    case "tool":
      paint = await tool(c, m);
      break;
    case "honour":
      paint = await honour(c);
      break;
    case "mind":
      paint = await mind(c, m.shadow);
      break;
    case "forge":
      paint = await forge(c);
      break;
    case "retreat":
      paint = await retreat(c, m);
      break;
    case "pass":
      paint = await passage(c, m);
      break;
    case "memory":
      paint = await answer(c, m);
      break;
  }
  return shotFrame(c, paint);
}
