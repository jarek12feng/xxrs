import {
  arc,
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
  type Context,
} from "./brush";
import { layer } from "../horizon-cinema/layers";
import type { Moment } from "./moment";

export async function lamp(c: Context, m: Extract<Moment, { shot: "lamp" }>) {
  const teach = m.phase === "teach",
    send = m.phase === "send";
  const [back, hero, peer, lantern] = await layers(
    teach
      ? "conclave/vault"
      : send
        ? "nascent-journey/sky-breach"
        : "conclave/court-empty-v1",
    teach ? "hero-life/golden-guard" : "hero-life/nascent-guard",
    m.peer.slice(5, -5),
    "items/spirit-lantern",
  );
  return (t: number) => {
    const u = ease(t, send ? 1.88 : 2.36, send ? 3.65 : 4.46);
    const settle = ease(t, send ? 3.65 : 4.46, send ? 4.8 : 5.68);
    cover(c, back, 1.14 - 0.13 * ease(t, 0, m.seconds));
    shade(c, "#081533", 0.56);
    if (send)
      for (const sign of [-1, 1])
        arc(
          c,
          t,
          801 + sign * (25 + 133 * Math.sin(u * Math.PI)),
          0,
          766 + sign * 44,
          900,
          "#99e4ff",
        );
    const h = 555 + ease(t, 0, 2) * 42;
    for (const x of [427, 1180]) {
      ring(c, x, 775, 264, "#e3c18b", 0.67, 0.19, t * 0.52);
      light(c, x, 472, 434, 0.23);
    }
    person(c, hero, 427, 774, h);
    person(c, peer, 1180, 774, h);
    const x = send ? 556 + 455 * u : teach ? 789 + 131 * u : 973 - 411 * u;
    const y =
      421 -
      153 * Math.sin(u * Math.PI) -
      (teach ? 487 * settle : send ? 106 * u : 0);
    const pulse =
      beat(t, send ? 1.91 : 2.36, 0.36) + beat(t, send ? 3.65 : 4.46, 0.28);
    if (teach) person(c, lantern, 789, 516, 193, false, 1 - settle * 0.87);
    if (teach && t > 2.26 && settle < 0.97)
      arc(c, t, x, y, 670, 0, "#c1c9ff", 3);
    if (u > 0 && settle < 0.75)
      arc(c, t, send ? 556 : teach ? 789 : 973, 423, x, y, "#cebfff", 2.1);
    for (let i = 0; i < 4; i++) {
      const a = t * 4 + (i * Math.PI) / 2;
      const d = 47 + pulse * 43;
      arc(c, t, x, y, x + Math.cos(a) * d, y + Math.sin(a) * d, "#cfbbff", 1.3);
    }
    ring(c, x, y, 57 + 127 * pulse, "#ffefae", 0.53, 1, t);
    light(c, x, y, 177 + 94 * pulse, 0.84);
    light(c, x, y, 47, 1);
    dust(c, t, "#ffd77e", 105);
  };
}

function broken(c: Context, t: number) {
  const split = ease(t, 1.37, 2.67);
  c.save();
  c.translate(800, 471);
  c.rotate(-0.69);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * 93 * split, side * 71 * split);
    c.rotate(side * split * 0.15);
    const g = c.createLinearGradient(0, -42, 0, 38);
    ["#1c394c", "#6d8799", "#1e354c", "#e2f6ff"].forEach((color, i) =>
      g.addColorStop(i / 3, color),
    );
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-14, -35);
    c.lineTo(13, -12);
    c.lineTo(-9, 3);
    c.lineTo(24, 34);
    if (side === 1) {
      c.quadraticCurveTo(316, 34, 425, -84);
      c.quadraticCurveTo(330, -33, -14, -35);
    } else {
      c.lineTo(-300, 28);
      c.lineTo(-300, -36);
    }
    c.closePath();
    c.fill();
    if (side === -1) {
      stroke(c, "#47232a", 38, [
        [-305, 0],
        [-487, 0],
      ]);
      for (let i = 0; i < 10; i++)
        stroke(c, "#d4a35d", 5, [
          [-317 - i * 18, -17],
          [-306 - i * 18, 16],
        ]);
      stroke(
        c,
        "#ecbf7a",
        24,
        [
          [-303, -66],
          [-300, 65],
        ],
        7,
      );
    }
    stroke(
      c,
      "#e3fbff",
      1.4,
      [
        [-14, -35],
        [13, -12],
        [-9, 3],
        [24, 34],
      ],
      5,
    );
    c.restore();
  }
  c.restore();
  light(c, 800, 471, 438, beat(t, 1.38, 0.19));
}

export async function past(c: Context, m: Extract<Moment, { shot: "past" }>) {
  const k = m.place,
    end = k === "slay" || k === "spare",
    quiet = k === "court" || k === "empty" || k === "wine";
  const [back] = await layers(
    k === "court"
      ? "conclave/court-empty-v1"
      : end
        ? "nascent-journey/ridge-bank"
        : "threshold/" + k,
  );
  const [detail, snow] = await Promise.all([
    m.peer || k === "court"
      ? layer(m.peer?.slice(5, -5) ?? "items/sword")
      : undefined,
    end ? layer("threshold/snow") : undefined,
  ]);
  return (t: number) => {
    const u = ease(t, 0, m.seconds);
    if (snow && t < 1.2) {
      cover(c, snow, 1.22 - 0.2 * ease(t, 0, 1.2));
      shade(c, k === "slay" ? "#04071a" : "#ecf8ff", ease(t, 0.46, 1.2));
    } else {
      cover(
        c,
        back,
        1.016 + 0.175 * u,
        k === "wine" ? 0.27 + 0.46 * u : 0.43,
        k === "empty" ? 0.81 : 0.36,
      );
      if (k === "wine")
        light(c, 370, 634, 478, 0.12 + beat(t, 0.88, 0.76) * 0.28);
      if (k === "snow") {
        const a = ease(t, 1.44, 2.07);
        light(c, 167 + 679 * a, 282 + 40 * a, 109, beat(t, 1.92, 0.31));
      }
      if (k === "slay") {
        shade(c, "#04071a", 0.74);
        broken(c, t);
      }
      if (k === "spare" && detail) {
        person(
          c,
          detail,
          1236 - 196 * u,
          853 - u * 38,
          693 - 226 * u,
          false,
          1 - ease(t, 3.32, 4.5),
        );
        shade(c, "#ecf8ff", 1 - ease(t, 1.2, 1.62));
      }
      if (k === "court" && detail) {
        shade(c, "#0b1630", 0.56);
        c.save();
        c.filter = "sepia(1) brightness(0.73)";
        person(c, detail, 800, 794, 479);
        c.restore();
      }
    }
    dust(
      c,
      t * (quiet ? 0.58 : 1.62),
      quiet ? "#ffe9a5" : "#ebf6ff",
      quiet ? 55 : 264,
      true,
      quiet ? 0.5 : -1.22,
    );
  };
}
