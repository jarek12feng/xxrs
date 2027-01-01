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
  const sign = m.insight && await layer("scene-signs/" +
    ({ spring: "vine", blade: "jian", breath: "water" } as const)[m.insight]);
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
    if (sign && rise) {
      for (const side of [-1, 1]) {
        const xx = x + side * 592 * (1 - rise);
        const yy = y - 216 * (1 - rise);
        c.save();
        c.translate(xx, yy);
        c.scale(-side, 1);
        if (m.insight === "blade") c.rotate(1.91);
        person(c, sign, 0, 136, 272, false, 1 - rise ** 4);
        light(c, 0, 0, 92, .6);
        c.restore();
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

// Keep the opening centred on the passage as its light narrows or widens.
function crossingGate(c: Context, gate: HTMLImageElement, steps: HTMLImageElement, door: HTMLImageElement, x: number, opening: number) {
  c.save();
  c.translate(x, 0);
  c.fillStyle = "#0e1429";
  c.fillRect(-127, 406, 254, 294);
  if (opening > 0) {
    c.save();
    c.beginPath();
    c.rect(-124 * opening, 405, 248 * opening, 308);
    c.clip();
    light(c, 0, 527, 356, .96);
    person(c, steps, 0, 743, 306);
    c.restore();
  }
  for (const side of [1, -1]) {
    c.save();
    c.scale(side, 1);
    c.drawImage(door, -138, 359, 139 - 106 * opening, 346);
    c.restore();
  }
  c.drawImage(gate, -432, 71, 864, 665);
  light(c, 0, 516, 184, opening * .86);
  c.restore();
}

async function parting(c: Context, qin: boolean, choice: "leave" | "withdraw" | "lost") {
  const [world, hero, peer, gate, steps, door] = await layers(
    "nascent-journey/sky-breach",
    "hero-life/nascent-idle",
    "peer-realms/" + (qin ? "qin-nascent-ready" : "su-nascent-ready"),
    "scene-signs/gate", "horizon-cinema/steps", "scene-signs/door",
  );
  const tint = qin ? "#ffd69a" : "#b9faff",
    leave = choice === "leave";
  return (t: number) => {
    const breakAway = ease(t, 2.03, 3.12),
      reach = ease(t, 0.44, 2.03) * (choice === "withdraw" ? 1 - breakAway : 1),
      close = ease(t, 2.55, 3.66),
      fade = ease(t, 3.26, 4.56);
    cover(c, world, 1.11 - 0.07 * ease(t, 0, 4.8));
    shade(c, "#130e27", 0.54);
    c.save();
    c.globalAlpha *= 1 - ease(t, 3.55, 4.24);
    crossingGate(c, gate, steps, door, 800, .58 * (1 - close));
    c.restore();
    person(c, hero, 350, 824, 576);
    person(c, peer, 1215, 799, 595, false, 1 - fade);
    c.save();
    c.globalAlpha *= 1 - (leave ? fade : breakAway);
    for (const side of leave ? [1] : [1, -1]) {
      const handX = qin ? 1074 : 1054,
        handY = qin ? 527 : 332,
        fromX = side === 1 ? 446 : handX,
        fromY = side === 1 ? 540 : handY,
        toX = leave ? handX : 800 - side * 38,
        toY = leave ? handY : 445 + (choice === "lost" ? 134 * breakAway : 0);
      for (let i = 9; i >= 0; i--) {
        const u = Math.max(0, reach - i * .017);
        light(c, fromX + (toX - fromX) * u,
          fromY + (toY - fromY) * u - Math.sin(u * Math.PI) * 76,
          i ? 38 - i * 3 : 83 + 108 * beat(t, 2.03), reach * (1 - i / 10));
      }
    }
    c.restore();
    shade(c, "#04031b", close * 0.44);
    dust(c, t, tint, 90, true);
  };
}

async function passage(c: Context, m: Extract<Moment, { shot: "pass" }>) {
  const q = m.who === "qin",
    clear = m.end === "clear",
    last = m.step === 2 && clear;
  if (m.parting) return parting(c, q, m.parting);
  const [close, world, actor, hero, gate, steps, door, detail, bolt] = await Promise.all([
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
    layer("scene-signs/gate"), layer("horizon-cinema/steps"), layer("scene-signs/door"),
    layer(m.step === 2 ? "scene-signs/compass" : m.step === 1
      ? (q ? "scene-signs/guard" : "golden-artifact/spirit-pearl")
      : q ? "scene-signs/slash" : "combat/tidal-crest"),
    m.thunder && m.step === 1 && layer("nascent-tribulation/lightning-strike-v1"),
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
      if (guard) {
        const size = (q ? 332 : 218) - 77 * move;
        person(c, detail, x, y + size / 2, size);
        if (bolt && t > 1.35 && t < 2.67)
          c.drawImage(bolt, x - 345, -224, 690, 603);
      } else {
        c.save();
        c.translate(x, y);
        c.rotate(t * .18);
        person(c, detail, 0, 275, 550, false, .74);
        c.restore();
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
        if (!q) stroke(c, tint, 2.6, stars, 8);
      }
      person(c, actor, 1025, 1090 + 45 * move, 992 + 45 * move);
      light(c, x, y, 120 + 140 * beat(t, 1.83), guard ? .32 : .61);
      if (!guard) light(c, x, y, 60, move);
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
        c.save();
        c.globalAlpha *= .73;
        c.drawImage(detail, 383 - u * 442, 495, u * 442, 187);
        c.restore();
      } else {
        const f = ease(t, 0.52, 1.83);
        c.save();
        c.globalCompositeOperation = "screen";
        c.translate(358, 757);
        c.rotate(.25);
        c.drawImage(detail, -421, -133, f * 652, 199);
        c.restore();
      }
      light(c, q ? 371 : 378, q ? 762 : 605, 360, beat(t, 1.83) * 0.85);
    }
    if (pull > 0) {
      c.save();
      c.globalAlpha = pull;
      cover(c, world, 1.17 - 0.13 * win);
      shade(c, clear ? "#071434" : "#201125", 0.49);
      const opening = clear ? win : .56 - (m.end === "held" ? .41 : .56) * win;
      crossingGate(c, gate, steps, door, 587, opening);
      if (m.step === 1) light(c, 1005, 510, 120, .6);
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
        light(c, 590 + 465 * up + 115 * Math.sin(up * 4), 441 - 448 * up, 110, back);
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
      paint = await mind(c, m);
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
