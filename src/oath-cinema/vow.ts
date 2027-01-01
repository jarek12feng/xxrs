import { ease, load, pulse, surface, type Layers } from "../realm-cinema/layers";
import { suVowArt, suVowShots } from "./su-vow";

// Brush order of 同行, in the plane of the contract. No player or NPC names.
const strokes = [
  [0, 2, 2, 141], [0, 8, 116, 0, 115, 143, 94, 131],
  [26, 42, 91, 36], [29, 67, 33, 112], [30, 71, 86, 66, 81, 107], [33, 108, 87, 103],
  [196, 0, 177, 23, 152, 40], [202, 37, 178, 68, 145, 97],
  [177, 68, 175, 149], [223, 14, 285, 9], [204, 61, 304, 54], [260, 59, 258, 145, 235, 130],
];

export async function vow(
  stage: Layers,
  gender: "male" | "female",
  variant?: string,
  promise?: "return" | "letters",
  attire?: "golden" | "nascent",
) {
  const { c, zoom, glow, bank, dust } = stage;
  const map = variant === "map";
  const wardrobe = attire ? `oath-cinema/${attire}/` : "oath-cinema/";
  const [court, desk, sleeves, gift, su] = await Promise.all([
    load("important-scenes/covenant-courtyard"), load("oath-cinema/desk"),
    load(gender === "male" ? wardrobe + "su-hands" : "oath-cinema/hands"), variant === "letter" ? undefined : load(map ? "oath-cinema/map" : "oath-cinema/cord"),
    gender === "male" ? suVowArt(wardrobe) : undefined,
  ]);
  // The far bank stays out of focus in the reverse shot of the hands.
  const river = surface(212, 119);
  river.drawImage(desk, 605, 0, 631, 355, 0, 0, 212, 119);
  const petal = surface(72, 45);
  petal.beginPath();
  petal.moveTo(3, 26);
  petal.bezierCurveTo(21, 23, 15, 6, 33, 9);
  petal.bezierCurveTo(47, 6, 48, 33, 63, 27);
  petal.bezierCurveTo(49, 48, 37, 26, 23, 34);
  petal.quadraticCurveTo(10, 37, 3, 26);
  petal.clip();
  petal.drawImage(desk, 1132, 341, 72, 45, 0, 0, 72, 45);

  // The earlier promise records travel wishes without specifying either later token.
  const letter = surface(312, 192);
  if (!gift) {
    letter.drawImage(desk, 613, 481, 312, 192, 0, 0, 312, 192);
    letter.strokeStyle = "#a47150";
    letter.lineWidth = 3;
    letter.strokeRect(9, 9, 294, 174);
    letter.fillStyle = "#c6997359";
    letter.beginPath();
    letter.moveTo(0, 0);
    letter.lineTo(156, 126);
    letter.lineTo(312, 0);
    letter.stroke();
    letter.fill();
    letter.fillStyle = "#9d4930";
    letter.fillRect(140, 108, 32, 32);
  }

  function fallingPlum(t: number) {
    for (let i = 1; i <= 38; i++) {
      const depth = 1 + i % 5;
      const x = (i * 279 + t * depth * 20 + 54 * Math.sin(t + i)) % 1870 - 120;
      const y = (i * 391 + t * (49 + 11 * depth)) % 1060 - 80;
      c.save();
      c.translate(x, y);
      c.rotate(t * .81 + i);
      c.scale(depth * .096, depth * .096 * Math.cos(t * 2 + i));
      c.globalAlpha = .44 + .08 * depth;
      c.drawImage(petal.canvas, -36, -22);
      c.restore();
    }
  }

  function token(x: number, y: number, width: number, angle: number) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(width, width * (map ? .72 : .69));
    const shade = c.createRadialGradient(0, .059, 0, 0, .059, map ? .55 : .42);
    shade.addColorStop(0, "#371810b8");
    shade.addColorStop(1, "#31110700");
    c.fillStyle = shade;
    c.fillRect(-.56, -.5, 1.12, 1.12);
    if (gift) c.drawImage(gift, -.5, -.5, 1, 1);
    else c.drawImage(letter.canvas, -.45, -.31, .9, .62);
    c.restore();
  }

  function palms(t: number) {
    c.save();
    zoom(1.12 + .043 * (t - 6.5), 800, 340);
    c.drawImage(river.canvas, 0, 0, 1600, 900);
    c.fillStyle = "#301c3569";
    c.fillRect(0, 0, 1600, 900);
    c.restore();
    glow(800, 390, 570, .51);
    for (const male of [true, false]) {
      const side = male ? -1 : 1;
      const lead = (gender === "male") === male;
      const reach = ease(t, lead ? 6.4 : 6.97, lead ? 8.9 : 9.34);
      const drawBack = ease(t, 9.83, 11.43);
      const d = 820 - 467 * reach + 252 * drawBack;
      c.save();
      c.translate(800 + side * d, 715 - 139 * reach + 57 * drawBack + 7 * Math.sin(t * 3 + side));
      c.rotate(side * (.23 + .119 * reach - .11 * drawBack));
      c.scale(1.14, 1.14);
      if (male) c.drawImage(sleeves, 0, 0, 1536, 480, -1178, -223, 1536, 480);
      else c.drawImage(sleeves, 0, 524, 1536, 500, -329, -188, 1536, 500);
      token(-side * 22, -51, map ? 279 : 241, side * -.19);
      glow(0, -76, 207, .18 * pulse(t, 9.5, 1.5));
      c.restore();
    }
  }

  // Two halves of one river seal, in the same plane as the brushwork.
  function riverSeal(t: number) {
    if (t < 13.35) return;
    c.save();
    c.translate(322, 120);
    c.rotate(-.042);
    for (const side of [-1, 1]) {
      const start = side < 0 ? 13.35 : 13.57;
      const mark = ease(t, start, start + .28);
      c.save();
      c.globalAlpha = mark * .92;
      c.scale(side, 1);
      c.fillStyle = "#a32c1b";
      c.fillRect(1, -24, 23, 48);
      c.strokeStyle = "#ffdda1";
      c.lineWidth = 1.9;
      c.beginPath();
      c.moveTo(3, -20);
      c.lineTo(20, -20);
      c.lineTo(20, 20);
      c.lineTo(3, 20);
      c.moveTo(3, -1);
      c.lineTo(10, side < 0 ? -15 : -10);
      c.lineTo(18, -1);
      for (const y of [5, 12]) {
        c.moveTo(1, y);
        c.bezierCurveTo(7, y - 5, 10, y + 5, 17, y);
      }
      c.stroke();
      c.restore();
      glow(side * (93 - mark * 85), 6 - 66 * (1 - mark), 43, .85 * pulse(t, start + .18, .26));
    }
    glow(0, 0, 77, .65 * pulse(t, 13.91, .29));
    c.restore();
  }

  function ink(t: number) {
    c.save();
    c.transform(1.23, -.144, .56, 1.19, 601, 486);
    c.fillStyle = "#382115";
    for (const [index, path] of strokes.entries()) {
      const step = (t - 11.24 - index * .2) / .23;
      if (step <= 0) break;
      const n = path.length / 2 - 1;
      for (let i = 0; i < n; i++) {
        const f = ease(step * n - i, 0, 1);
        const [x, y, u, v] = path.slice(2 * i);
        const len = Math.hypot(u - x, v - y);
        const flick = (index === 1 || index === 11 || index === 6 || index === 7) && i === n - 1;
        c.beginPath();
        for (let j = 0; j <= len * f; j += 1.5) {
          const q = j / len;
          const bow = Math.sin(q * Math.PI);
          const r = (6.7 - 2.1 * bow + .5 * Math.sin(j * .74)) * (flick ? 1 - q : 1);
          const px = x + q * (u - x) + bow * 2.5;
          const py = y + q * (v - y) - bow * 1.2;
          c.moveTo(px, py);
          c.ellipse(px, py, r * 1.28, r * .65, .86, 0, Math.PI * 2);
        }
        c.fill();
      }
    }
    if (su && map) riverSeal(t);
    c.restore();
  }

  function writingTable(t: number) {
    const signed = t >= 11;
    c.save();
    zoom(signed ? 1.81 - .79 * ease(t, 12.25, 15) : 1.1 + .65 * ease(t, 3, 6.85), 830, 546);
    c.drawImage(desk, 0, 0, 1600, 900);
    for (const [x, y] of [[362, 391], [1245, 317]]) {
      for (let i = 0; i < 8; i++) {
        const rise = (t * .6 + i / 8) % 1;
        bank(x + 18 * Math.sin(6 * rise + t), y - rise * 124, 53 + 101 * rise, 73, .13 * (1 - rise));
      }
    }
    if (signed) ink(t);
    else {
      token(675, 572, 259, -.24);
      token(958, 527, 259, .07);
    }
    glow(160, 321, 342, .3 + .06 * Math.sin(t * 9));
    glow(1455, 209, 329, .25 + .07 * Math.sin(t * 13));
    c.restore();
  }

  function courtyard(t: number) {
    c.save();
    zoom(1.04 + .16 * t, 864, 434);
    c.drawImage(court, 0, 0, 1600, 900);
    bank(800 + t * 38, 379, 1310, 109, .33);
    for (const x of [310, 542, 1421]) glow(x, x === 542 ? 219 : 170, 127, .42 + .1 * Math.sin(t * 11 + x));
    c.restore();
  }
  const sequence = su && suVowShots(stage, su, court, { courtyard, writingTable, palms }, variant, promise);
  return (t: number) => {
    if (sequence) sequence.draw(t);
    else if (t < 3) courtyard(t);
    else if (t < 6.5 || t >= 11) writingTable(t);
    else palms(t);
    dust(t, t * 3, .28);
    fallingPlum(t);
    sequence?.caption(t);
  };
}
