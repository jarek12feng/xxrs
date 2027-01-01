import { ease, layers, load, pulse, surface, type Layers } from "../realm-cinema/layers";

const art = (name: string) => load("memory-cinema/" + name);
type Shot = (t: number) => void;

// Filter once at preparation, never during playback. Overscan hides the blurred edge.
function plate(image: HTMLImageElement, filter: string, pad = 0) {
  const c = surface(1600, 900);
  c.filter = filter;
  c.drawImage(image, -pad, -pad, 1600 + pad * 2, 900 + pad * 2);
  return c.canvas;
}

function wind(c: CanvasRenderingContext2D, t: number, flowers: boolean, strength: number) {
  c.save();
  for (let i = 1; i <= 53; i++) {
    const depth = 1 + (i % 6) * .45;
    const a = i * 3.7 + t * (2 + i % 3);
    const x = (i * 813 + strength * depth * 83 + Math.sin(a) * 21) % 1920 - 160;
    const y = (i * 481 + t * depth * 59 + 36 * Math.sin(i + t * 2)) % 1130 - 115;
    c.save();
    c.translate(x, y);
    c.rotate(a * .66);
    c.scale(depth * (.12 + .88 * Math.abs(Math.cos(a))), depth);
    c.fillStyle = flowers ? "#fff9e7" : i % 2 ? "#dd9838" : "#bda549";
    c.globalAlpha = (.52 + .38 * Math.sin(a) ** 2) * Math.min(1, depth * .4);
    c.beginPath();
    c.moveTo(0, 5);
    c.bezierCurveTo(-6, -1, -4, -6, 0, -5);
    c.bezierCurveTo(4, -7, 5, 0, 0, 5);
    c.fill();
    c.restore();
  }
  c.restore();
}

async function orchard({ c, zoom, glow, bank }: Layers) {
  const [yard, wood, spray] = await Promise.all([
    load("nascent-journey/pear-orchard"), art("rings"), art("spray"),
  ]);
  const ink = plate(wood, "grayscale(1) contrast(240%) sepia(45%)");
  const distant = plate(yard, "blur(8px)", 24);

  function branch(t: number, x: number, y: number, width: number) {
    c.save();
    c.translate(x, y);
    c.rotate(.034 * Math.sin(t * 2) + .012 * Math.sin(t * 4.3));
    c.drawImage(spray, -width, 0, width, width * 2 / 3);
    c.restore();
  }

  function garden(t: number) {
    const move = ease(t, -.6, 3);
    zoom(1.01 + .32 * move, 1400, 250);
    c.drawImage(yard, 0, 0, 1600, 900);
    bank(640 - t * 82, 311, 900, 210, .46);
    branch(t, 1730 + move * 300, -175, 870);
    glow(544 + move * 370, 100, 560, .44);
  }

  function rings(t: number) {
    zoom(1.26 - .23 * ease(t, 2.15, 5.4), 800, 430);
    c.drawImage(wood, 0, 0, 1600, 900);
    // Successive impressions follow the rings. The print retains their actual gaps.
    const radius = ease(t, 3.1, 5.68) * 727;
    if (radius > 0) {
      c.save();
      c.beginPath();
      c.arc(800, 430, radius, 0, Math.PI * 2);
      c.clip();
      c.globalAlpha = .94;
      c.drawImage(ink, 0, 0);
      c.restore();
      for (let i = 0; i < 5; i++) {
        c.beginPath();
        c.arc(800, 430, radius + i * i, -.5 * i, Math.PI * (1.9 - i * .2));
        c.lineWidth = 1 + i * .7;
        c.strokeStyle = "rgba(255,239,171," + (.76 - i * .16) + ")";
        c.stroke();
      }
    }
    glow(170 + (t - 2.1) * 470, 312, 226, .56, 830);
  }

  function bloom(t: number) {
    const open = ease(t, 6.1, 9.36);
    zoom(1.24 - .2 * open, 1180, 300);
    c.drawImage(distant, 0, 0);
    bank(270 + t * 40, 375, 1450, 555, .72);
    branch(t, 1760 + open * 50, -222 + open * 80, 1640);
    glow(730 - open * 210, 62, 522, .56);
  }
  return { shots: [garden, rings, bloom], cuts: [2.5, 6.23] };
}

type Attire = "golden" | "nascent";
async function farewell({ c, zoom, glow, bank }: Layers, su: boolean, variant?: string, attire?: Attire) {
  const dike = variant === "dike", teaching = variant === "map" && su;
  const [place, face, rear, table, item] = await Promise.all([
    load(teaching ? "nascent-journey/ridge-ford" : dike ? "world-story/golden/tide-dike-council" : "foundation-journey/reunion-courtyard"),
    attire ? load("peer-realms/su-" + attire) : load(dike ? "companionship/shentinglan-tide" : "companionship/" + (su ? "shentinglan" : "yinzhaochuan") + "-travel"),
    attire ? load("returning-attire/su-" + attire + "-back") : art(dike ? "su-tide" : su ? "su" : "yin"), art("table"), art(su ? "cord" : "register"),
  ]);
  const soft = plate(place, "blur(5px)", 18);
  const desk = teaching ? plate(table, "saturate(.54) brightness(.75)") : table;
  const shadow = surface(920, 920);
  shadow.filter = "brightness(0) blur(9px)";
  shadow.drawImage(item, 16, 16, 888, 888);
  function portrait(t: number) {
    const lean = ease(t, -.3, 2.95);
    zoom(1.04 + .09 * lean, 840, 300);
    c.drawImage(soft, 0, 0);
    bank(1150 - 90 * t, 467, 1080, 300, .56);
    glow(dike ? 900 : 1250, 198, 652, .44);
    c.translate(735 + 52 * lean, 103 + 6 * Math.sin(t * 3.6));
    c.rotate(.018 * Math.sin(t * 2));
    const width = attire ? 1620 * face.width / face.height : 1080;
    c.drawImage(face, -width / 2, 0, width, 1620);
  }

  function close(t: number) {
    const pass = ease(t, 2, 5.55);
    zoom(1.01 + pass * .13, 772, 502);
    c.drawImage(desk, 0, 0, 1600, 900);
    c.translate(806, 492);
    c.rotate(-.087);
    c.scale(1.13, .91);
    c.globalAlpha = .74;
    c.drawImage(shadow.canvas, -452, -440);
    c.globalAlpha = 1;
    c.drawImage(item, -444, -444, 888, 888);
    // A passing stripe of sunlight crosses the knots or the watchman's entries.
    c.rotate(.48);
    glow(-760 + pass * 1440, -160, 174, .38, 1140);
  }

  function road(t: number) {
    const pull = ease(t, 4.45, 9.6);
    zoom(1.47 - .44 * pull, 786, 495);
    c.drawImage(place, 0, 0, 1600, 900);
    const x = teaching ? 977 : dike ? 778 : 728, y = teaching ? 766 : dike ? 582 : 650;
    // At the fourth crossing she stays behind to teach. The camera leaves
    // her at the ford, with a light under the eaves for the next traveller.
    const visible = teaching ? 1 : 1 - ease(t, 6.86, 7.76);
    if (teaching) {
      c.fillStyle = "rgba(8,32,48," + .35 * pull + ")";
      c.fillRect(0, 0, 1600, 900);
      const wick = ease(t, 5.8, 7.18) * (.88 + .09 * Math.sin(8 * t));
      glow(1353, 340, 146, wick * .52);
      glow(1353, 340, 29, wick);
    }
    if (visible > 0) {
      c.save();
      c.globalAlpha = visible;
      c.translate(x, y);
      c.fillStyle = "#1d191b88";
      c.beginPath();
      c.ellipse(-40, 0, 80, 12, -.12, 0, 2 * Math.PI);
      c.fill();
      // Keep the heel planted while the loose robe and ties lift in the gust.
      for (let i = 0; i < 38; i++) {
        const u = i / 38;
        const sway = Math.sin(t * 5 - u * 4) * (2 + 5 * Math.sin(Math.PI * u)) * (1 - u ** 6);
        c.drawImage(rear, 0, i * 33, 627, 33, -90 + sway, -342 + i * 9, 171, 9.4);
      }
      c.restore();
    }
    const gust = pulse(t, 7.32, .98);
    bank(213 + (t - 6) * 445, y - 87, 1250, 540, (teaching ? .4 : .86) * gust);
    if (!teaching) glow(dike ? 978 : 1260, 197, 503, .54 + .3 * gust);
  }
  return { shots: [portrait, close, road], cuts: [2.63, 5.14] };
}

export async function prepareMemory(
  canvas: HTMLCanvasElement, kind: "return" | "farewell",
  gender: "male" | "female", variant?: string, attire?: Attire,
): Promise<(seconds: number) => void> {
  const out = canvas.getContext("2d", { alpha: false });
  if (!out) throw new Error("Memory cinema requires a 2D canvas");
  const c = surface(1600, 900);
  const stage = layers(c, true);
  const returning = kind === "return", dike = variant === "dike";
  const { shots, cuts } = returning ? await orchard(stage) : await farewell(stage, gender === "male" || dike, variant, attire);
  const composite = (shot: Shot, t: number, opacity: number) => {
    if (opacity <= 0) return;
    c.save();
    shot(t);
    c.restore();
    out.globalAlpha = opacity;
    out.drawImage(c.canvas, 0, 0);
  };
  return seconds => {
    const t = Math.max(0, Math.min(9, seconds));
    const first = ease(t, cuts[0] - .31, cuts[0] + .31);
    const last = ease(t, cuts[1] - .36, cuts[1] + .36);
    out.save();
    if (first < 1) composite(shots[0], t, 1);
    if (last < 1) composite(shots[1], t, first);
    composite(shots[2], t, last);
    out.globalAlpha = 1;
    const gust = ease(t, 6.68, 7.96);
    wind(out, t, returning, .82 * t + 2.2 * gust);
    out.restore();
  };
}
