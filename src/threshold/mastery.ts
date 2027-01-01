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
  tau,
  type Context,
} from "./brush";
import type { Moment } from "./moment";

type Division = Extract<Moment, { shot: "mind" }>;

async function bellProps(scene: Division) {
  const support = scene.method === "spring" ? "branch" : scene.method === "breath" ? "water" : "jian";
  const [bell, rest, bolt] = await Promise.all([
    layer("scene-signs/bell"), layer("scene-signs/" + support),
    scene.thunder && layer("nascent-tribulation/lightning-strike-v1"),
  ]);
  return { bell, rest, bolt };
}

function catchBell(c: Context, props: Awaited<ReturnType<typeof bellProps>>, t: number, scene: Division) {
  const { bell, rest, bolt } = props;
  const fall = Math.min(1, Math.max(0, (t - 3.62) / 1.9));
  const caught = ease(t, 5.52, 6.45);
  const x = 1112 - 58 * fall, y = 279 + 323 * fall ** 2 - 64 * caught;
  const hit = beat(t, 5.52, .21) + (scene.thunder ? beat(t, 6.48, .2) : 0);
  const color = scene.method === "spring" ? "#a8e48d" : scene.method === "breath" ? "#89faff" : "#ffeba3";
  c.save();
  c.globalAlpha = ease(t, 3.66, 4.15);
  c.save();
  c.globalAlpha *= ease(t, 4.45, 5.52);
  const base = 598 - 64 * caught;
  const growth = ease(t, 4.36, 5.42);
  c.save();
  if (scene.method === "spring") {
    c.translate(1610, base + 290);
    c.scale(growth, growth);
    c.drawImage(rest, -716, -457, 716, 457);
  } else if (scene.method === "breath") {
    c.drawImage(rest, x - 313, base - 43 + 164 * (1 - growth), 626, 316);
  } else {
    c.translate(x - 342 * (1 - growth), base + 6);
    c.rotate(Math.PI / 2);
    person(c, rest, 0, 256, 512);
  }
  c.restore();
  c.restore();
  c.save();
  c.translate(x, y - 126);
  c.rotate(.42 - .29 * fall - .14 * caught + .12 * hit);
  person(c, bell, 0, 134, 268);
  c.restore();
  light(c, x, base, 144, growth * .43);
  if (bolt && hit > .08)
    c.drawImage(bolt, x - 289, -218, 578, (y + 15) / .82);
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
  const bell = shadow ? undefined : await bellProps(scene);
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
    c.save();
    // A fading afterimage follows the same ascent as the departing spirit.
    for (const lag of [.26, .13]) {
      const pastRise = ease(t - lag, 1.42, 3.53);
      const pastFly = ease(t - lag, 3.52, 6.9);
      const speed = rise - pastRise + fly - pastFly;
      if (speed < .005) continue;
      person(c, flight, 680 + (shadow ? 244 : 48) * pastRise + (shadow ? 325 : 76) * pastFly,
        557 - 210 * pastRise + 168 * pastFly, 62 + 239 * pastRise + 88 * pastFly,
        false, Math.min(.22, speed) * appear);
    }
    person(c, flight, x, y, h, false, appear * .88);
    if (shadow)
      person(c, flight, 700 - rise * 271, y + 50, h, true, rise * 0.84);
    c.restore();
    if (bell) catchBell(c, bell, t, scene);
    else if (t > 5.46) {
      const spread = ease(t, 5.46, 7.37);
      for (const [px, py] of [[x, y], [700 - rise * 271, y + 50]] as const) {
        light(c, px, py, 110, beat(t, 5.56, 0.22));
        ring(c, px, py, 41 + 266 * spread, "#b1feff", 0.83 * (1 - spread), 0.22, t);
      }
    }
    dust(c, t, "#cefcff", 164);
  };
}

export async function honour(c: Context) {
  const [hall, pupils, hero, seal, hands] = await layers(
    "sect-return/hall",
    "sect-return/disciples",
    "hero-life/nascent-idle",
    "treasures/seal",
    "oath-cinema/nascent/su-hands",
  );
  return (t: number) => {
    const u = ease(t, 0, 4.07),
      reach = ease(t, 3.45, 4.47),
      drop = ease(t, 3.98, 4.81),
      settle = ease(t, 5.68, 6.44);
    cover(c, hall, 1.04 - 0.04 * u);
    disciples(c, pupils, t + 7.86);
    person(c, hero, 800, 743, 516, false, 1 - reach);
    shade(c, "#0e1d30", 0.11 + 0.73 * reach);
    // Only the upper strip is the hero's sleeve. Keep the seal on the palm as he lifts it.
    const x = 812 + 44 * settle;
    const palm = 590 + 18 * beat(t, 4.94, .21) - 52 * settle;
    const y = palm - 137 - 263 * (1 - drop);
    const mark = ease(t, 3.98, 4.38);
    c.save();
    c.globalAlpha = reach;
    // Anchor the palm at (1180, 226), leaving the cropped cuff below the frame.
    c.translate(x - 368 * (1 - reach), palm + 101 * (1 - reach));
    c.scale(1.5, 1.5);
    c.drawImage(hands, 0, 0, 1536, 480, -1180, -226, 1536, 480);
    c.restore();
    light(c, x, y, 450, mark * (0.52 + .37 * beat(t, 4.81, .25)));
    ring(
      c,
      x,
      y,
      246 + 64 * settle,
      "#ffd281",
      mark * (1 - settle),
      1,
      t * 0.36,
    );
    c.save();
    c.globalAlpha = .38 * drop;
    c.fillStyle = "#592411";
    c.beginPath();
    c.ellipse(x, palm - 6, 119, 21, -.035, 0, tau);
    c.fill();
    c.restore();
    person(c, seal, x, y + 160, 320, false, mark);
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
      settle = ease(t, m.phase === "forge" ? 2.18 : 3.62, m.seconds - 1.1);
    cover(c, back, 1.24 - 0.21 * settle);
    shade(c, "#081833", 0.68 - 0.28 * settle);
    person(c, hero, 411, 822, 642, false, settle);
    // The two guard poses extend their palms to different heights. The hilt sits below the blade's centre.
    const sword = k === "tideBlade" || k === "embryo";
    const x = 800 - (m.nascent ? 159 : 192) * settle,
      y = 725 - 296 * up - ((m.nascent ? 90 : 64) + (sword ? 43 : 0)) * settle
        + (12 - 9 * settle) * Math.sin(t * 3);
    const h = (224 + 188 * up) * (1 - 0.67 * settle);
    light(c, x, y, 558, 0.43 + beat(t, 1.8) * 0.47);
    for (const i of [-1, 1])
      ring(
        c,
        x,
        y,
        h * (i === 1 ? 0.85 : 0.73),
        color,
        0.71 * (1 - settle),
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
      // Binding draws one drop of heart blood into the vessel. Later awakenings gather six sparks.
      if (m.phase === "bind" && t >= 1.82 && t <= 3.7) {
        c.save();
        c.globalAlpha = ease(t, 1.82, 2.06) * (1 - ease(t, 3.39, 3.7));
        for (let j = 18; j >= 0; j--) {
          const f = ease(t - j * .022, 1.94, 3.39);
          const radius = 313 * (1 - f);
          const a = 2.74 + f * 5.65;
          const xx = x + radius * Math.cos(a), yy = y + radius * Math.sin(a);
          c.fillStyle = j ? "#c53220" : "#920e0a";
          c.shadowColor = "#ff563b";
          c.shadowBlur = j ? 8 : 26;
          c.beginPath();
          c.arc(xx, yy, j ? 11 - j * .55 : 20, 0, tau);
          c.fill();
          if (!j) {
            c.fillStyle = "#ffcc92";
            c.beginPath();
            c.arc(xx - 6, yy - 7, 5, 0, tau);
            c.fill();
          }
        }
        c.restore();
      } else if (t >= 1.94 && t <= 3.56) {
        for (let i = 0; i < 6; i++) {
          const a = (i * tau) / 6 + t * 1.7;
          const d = 450 * (1 - u);
          const xx = x + d * Math.cos(a),
            yy = y + d * Math.sin(a);
          c.fillStyle = color;
          c.beginPath();
          c.arc(xx, yy, 7, 0, tau);
          c.fill();
          light(c, xx, yy, 43, 0.69);
        }
      }
      light(c, x, y, 254, beat(t, 3.39, 0.26));
    }
    dust(c, t * 1.7, color, 116);
  };
}
