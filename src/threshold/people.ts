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
    send = m.phase === "send",
    knife = send && m.peer.includes("/qin-"),
    pointed = m.peer.endsWith("/he-nascent-ready.webp");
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
    // 贺崇并指递灯，隔界时从收灯的那只袖中再送出。
    const fromX = send ? 562 : pointed ? 935 : 995;
    const fromY = send ? 421 : 774 - h * (pointed ? 0.82 : 0.41);
    const toX = !send ? 570 : knife ? 965 : 1016;
    const toY = !send ? 348 : knife ? 580 : 301;
    let x = fromX + (toX - fromX) * u;
    let y = fromY + (toY - fromY) * u - 118 * Math.sin(u * Math.PI);
    const pulse =
      beat(t, send ? 1.91 : 2.36, 0.36) + beat(t, send ? 3.65 : 4.46, 0.28);
    if (teach) {
      // 引灯、触剑、沿剑脊下行，最后从剑尖折回。
      const lead = ease(t, 0.56, 1.38);
      const slide = ease(t, 4.46, 4.94);
      const lift = ease(t, 4.94, 5.68);
      x = 789 + 211 * u - 75 * slide - 100 * lift;
      y = 421 - 153 * Math.sin(u * Math.PI) + 94 * u + 80 * slide - 715 * lift;
      person(c, lantern, 789, 516, 193, false, 1 - settle * 0.87);
      if (lead > 0 && lead < 1) {
        const palm = 774 - h * 0.71;
        light(
          c,
          542 + 247 * lead,
          palm + (421 - palm) * lead,
          89,
          Math.sin(Math.PI * lead),
        );
      }
      if (u > 0 && slide < 1) arc(c, t, 789, 421, x, y, "#cebfff", 2.1);
      if (t > 2.26 && u < 1) arc(c, t, x, y, 670, 0, "#c1c9ff", 3);
      if (t > 4.23 && lift < 1) {
        c.save();
        c.globalAlpha = ease(t, 4.23, 4.46) * (1 - lift);
        stroke(
          c,
          "#e5faff",
          6,
          [
            [1065, 444],
            [925, 595],
          ],
          17,
        );
        c.restore();
      }
      if (lift > 0 && lift < 1) arc(c, t, 925, 595, x, y, "#c1c9ff", 3);
    } else {
      if (knife) {
        // 听雪接住余雷，光沿刀背退到握刀的手里。
        x += 98 * settle;
        y -= 95 * settle;
      } else if (!send) y += 73 * settle;
      c.save();
      c.globalAlpha = ease(t, 0.27, 1.03) * (1 - settle);
      if (u > 0 && u < 1)
        arc(c, t, fromX, fromY, x, y, "#cebfff", 2.1);
    }
    for (let i = 0; i < 4; i++) {
      const a = t * 4 + (i * Math.PI) / 2;
      const d = 47 + pulse * 43;
      arc(c, t, x, y, x + Math.cos(a) * d, y + Math.sin(a) * d, "#cfbbff", 1.3);
    }
    ring(c, x, y, 57 + 127 * pulse, "#ffefae", 0.53, 1, t);
    light(c, x, y, 177 + 94 * pulse, 0.84);
    light(c, x, y, 47, 1);
    if (!teach) c.restore();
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

function emptyCup(c: Context, t: number, zoom: number) {
  // 信纸、檐下银杏和盏沿跟随底图推镜。
  c.save();
  c.translate(688, 729);
  c.scale(zoom, zoom);
  c.translate(-688, -729);
  const wind = ease(t, 1.47, 1.93) * (1 - ease(t, 2.12, 2.97));
  if (wind > 0) {
    c.save();
    c.globalAlpha = wind;
    c.fillStyle = "#71402385";
    c.beginPath();
    c.moveTo(870, 790);
    c.lineTo(997, 812);
    c.lineTo(1086, 755);
    c.fill();
    const paper = c.createLinearGradient(969, 710, 988, 807);
    paper.addColorStop(0, "#fff1c7");
    paper.addColorStop(0.72, "#dfb78f");
    paper.addColorStop(1, "#9c7351");
    c.fillStyle = paper;
    c.beginPath();
    c.moveTo(870, 790);
    c.quadraticCurveTo(940, 802, 995 - 61 * wind, 810 - 107 * wind);
    c.quadraticCurveTo(1030, 774, 1086, 755);
    c.quadraticCurveTo(953, 793, 870, 790);
    c.fill();
    c.restore();
  }
  if (t > 3.2 && t < 4.12) {
    const fall = Math.max(0, (t - 3.63) / 0.49) ** 2;
    const y = 110 + 463 * fall;
    light(c, 521, y, 26, ease(t, 3.2, 3.63));
    c.fillStyle = "#fff4d9";
    c.beginPath();
    c.ellipse(521, y, 5 * ease(t, 3.2, 3.63), 7 + fall * 7, 0, 0, Math.PI * 2);
    c.fill();
  }
  if (t >= 4.12 && t < 5.33) {
    light(c, 521, 573, 58, beat(t, 4.13, 0.14));
    const water = c.createLinearGradient(521, 0, 552, 0);
    water.addColorStop(0, "#ffebc0");
    water.addColorStop(1, "#ffebc000");
    c.strokeStyle = water;
    c.lineWidth = 2;
    for (const start of [4.12, 4.36]) {
      const r = ease(t, start, start + 0.97);
      c.globalAlpha = 0.82 * (1 - r);
      c.beginPath();
      c.ellipse(521, 573, 82 * r, 19 * r, 0, 0, Math.PI * 2);
      c.stroke();
    }
  }
  c.restore();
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
    const reveal = ease(t, 0.51, 1.05);
    if (!snow || reveal > 0) {
      const zoom = 1.016 + 0.175 * u;
      cover(
        c,
        back,
        zoom,
        k === "wine" ? 0.27 + 0.46 * u : 0.43,
        k === "empty" ? 0.81 : 0.36,
      );
      if (k === "empty") emptyCup(c, t, zoom);
      if (k === "wine") {
        light(c, 370, 634, 478, 0.12 + beat(t, 0.88, 0.76) * 0.28);
        // 月色落在递来的杯沿，随镜头的横移和推近一起走。
        const x = 1071 * zoom + 1600 * (0.27 + 0.46 * u) * (1 - zoom);
        const y = 454 * zoom + 324 * (1 - zoom);
        const ripple = ease(t, 3.49, 4.23);
        light(c, x, y, 81, beat(t, 3.51, 0.19) * 0.66);
        if (ripple > 0 && ripple < 1) {
          c.save();
          c.globalAlpha = 1 - ripple;
          c.strokeStyle = "#fffbdc";
          c.lineWidth = 2.5;
          c.beginPath();
          c.ellipse(x, y, 49 * ripple, 7 * ripple, 0, 0, Math.PI * 2);
          c.stroke();
          c.restore();
        }
      }
      if (k === "snow") {
        const a = ease(t, 1.44, 2.07);
        // 剑锋映雪，融水在滴声落下时离开剑尖。
        const tip = 688 + 190 * zoom;
        light(c, 167 + (tip - 167) * a, 266 + 56 * a, 109, beat(t, 1.92, 0.31));
        if (t > 2.34 && t < 3.85) {
          const size = ease(t, 2.34, 3.33);
          const fall = Math.max(0, (t - 3.34) / 0.51) ** 2;
          const y = 325 + size * 7 + 604 * fall;
          light(c, tip, y, 39, 0.73 * size);
          c.fillStyle = "#c8ecff";
          c.beginPath();
          c.ellipse(tip, y, size * 6, size * (9 + fall * 8), 0, 0, Math.PI * 2);
          c.fill();
        }
      }
      if (k === "slay") {
        shade(c, "#04071a", 0.74);
        c.save();
        c.globalAlpha = ease(t, 1.04, 1.33);
        broken(c, t);
        c.restore();
      }
      if (k === "spare" && detail) {
        person(
          c,
          detail,
          1236 - 196 * u,
          853 - u * 38,
          693 - 226 * u,
          false,
          ease(t, 1.04, 1.43) * (1 - ease(t, 3.32, 4.5)),
        );
      }
      if (k === "court" && detail) {
        shade(c, "#0b1630", 0.47);
        c.save();
        // 木剑伏在石板上。让剑影从旧物上掠过，最后只留石台的回声。
        c.translate(688 + 112 * zoom, 324 + 307 * zoom);
        c.scale(zoom, zoom * 0.47);
        c.rotate(0.33);
        c.filter = "sepia(1) saturate(1.7) brightness(0.65) contrast(0.82)";
        c.shadowColor = "#060811";
        c.shadowBlur = 12;
        c.shadowOffsetY = 6;
        person(c, detail, 0, 274, 548);
        c.restore();
        const sweep = ease(t, 0.84, 1.72);
        light(c, 951 - 480 * sweep, 601 + 138 * sweep, 112, 0.64 * beat(t, 1.29, 0.29));
        const echo = ease(t, 3.34, 4.61);
        if (echo > 0 && echo < 1)
          ring(c, 443, 801, 325 * echo, "#fee6b3", 0.53 * (1 - echo), 0.24);
      }
    }
    // 收势和断刀都从同一处剑尖接回来，不让整幅雪景先闪白或切黑。
    if (snow && reveal < 1) {
      c.save();
      c.globalAlpha = 1 - reveal;
      cover(c, snow, 1.22 - 0.2 * ease(t, 0, 1.33));
      c.restore();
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
