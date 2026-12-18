import { ease, load, pulse, surface, type Layers } from "../realm-cinema/layers";

type Shot = (t: number) => void;
type PromiseKind = "return" | "letters";

export function suVowLine(variant?: string, promise?: PromiseKind) {
  if (variant === "letter") return "这纸上头一处，咱们何时去？";
  if (promise === "letters") return "你换了落脚处，记得写信告诉我。";
  if (promise === "return") return "往后你出关，先捎封信。我在家等你。";
  return "再陪我看一会儿江灯吧。";
}

export async function suVowArt(wardrobe: string) {
  const [steps, touch, gaze, embrace, together] = await Promise.all([
    load("oath-cinema/steps"), load(wardrobe + "touch"), load(wardrobe + "gaze"),
    load(wardrobe + "embrace").catch(() => undefined), load(wardrobe + "together"),
  ]);
  return { steps, touch, gaze, embrace, together };
}

export function suVowShots(
  { c, zoom, glow, bank }: Layers,
  { steps, touch, gaze, embrace, together }: Awaited<ReturnType<typeof suVowArt>>,
  court: HTMLImageElement,
  { courtyard, writingTable, palms }: Record<"courtyard" | "writingTable" | "palms", Shot>,
  variant?: string,
  promise?: PromiseKind,
) {
  const line = suVowLine(variant, promise);
  const soft = surface(800, 450);
  soft.filter = "blur(5px)";
  soft.drawImage(court, -20, -12, 840, 474);
  const dissolve = surface(1600, 900);

  function approach(t: number) {
    const stride = Math.min(5, Math.max(0, (t - 2.64) / .28));
    const i = Math.floor(stride);
    const push = ease(t, 3.82, 6.14);
    c.save();
    zoom(1.04 + .79 * push, 871, 200);
    c.drawImage(court, -240 - stride * 18, -90, 2070, 1165);
    bank(650, 398, 1300, 137, .29);
    // Source cells share a floor, but the head and boots move within each cell.
    const size = 695;
    const x = 1250 - 74 * stride;
    const y = 823 - 4 * stride;
    c.save();
    c.translate(x, y);
    c.scale(1, .12);
    c.fillStyle = "#20192282";
    c.beginPath();
    c.ellipse(18, 0, 184, 135, 0, 0, 2 * Math.PI);
    c.fill();
    c.restore();
    const centre = [254, 242, 230, 254, 242, 231][i]!;
    c.drawImage(steps, i % 3 * 512, Math.floor(i / 3) * 512, 512, 512,
      x - centre * size / 512, y - (i < 3 ? 486 : 484) * size / 512, size, size);
    glow(x + 100, y - 593, 189, .24);
    c.restore();
  }

  function river(t: number) {
    const drift = 38 * Math.sin(t * .65);
    c.drawImage(soft.canvas, -270 + drift, -52, 2010, 1131);
    c.fillStyle = "#391f3459";
    c.fillRect(0, 0, 1600, 900);
    glow(865 + drift, 317, 682, .55);
    for (let i = 0; i < 24; i++) {
      glow(95 + (i * 577) % 1510 + drift, 360 + 65 * Math.sin(i * 76),
        16 + 6 * (i % 4), .36 + .13 * Math.sin(t + i));
    }
  }

  function clasp(t: number) {
    river(t);
    const reach = ease(t, 13.05, 14.52);
    const lift = ease(t, 15.33, 16.52);
    c.save();
    c.translate(800, 643 - 45 * lift);
    const scale = 1.57 + .14 * lift;
    c.scale(scale, scale);
    c.translate(-627, -194);
    if (t < 14.53) {
      // The narrow gap between her fingertips and his palm bends around his thumb.
      // Reveal the two hands separately until their fingertips meet.
      for (const left of [true, false]) {
        c.save();
        const side = left ? -1 : 1;
        c.translate(side * (1 - reach) * 98, -side * (1 - reach) * 54 + (left ? 0 : reach * 17));
        c.beginPath();
        c.moveTo(589, 0);
        c.lineTo(589, 221);
        c.lineTo(710, 229);
        c.lineTo(710, 405);
        c.lineTo(left ? 0 : 1254, 405);
        c.lineTo(left ? 0 : 1254, 0);
        c.closePath();
        c.clip();
        c.drawImage(touch, 0, 0, 1254, 405, 0, 0, 1254, 405);
        c.restore();
      }
    } else if (t < 15.36) {
      c.drawImage(touch, 0, 420, 1254, 385, -28, 3, 1254, 385);
    } else {
      c.drawImage(touch, 0, 842, 1254, 390, 10, -4, 1254, 390);
    }
    c.restore();
    glow(811, 508, 230, .3 * pulse(t, 14.53, .53));
  }

  function look(t: number) {
    river(t);
    const lean = ease(t, 16.33, 18.84);
    c.save();
    zoom(1 + .05 * lean, 820, 414);
    c.drawImage(gaze, 0, 0, 887, 887, -456 + 175 * lean, -115 + 33 * lean, 1330, 1330);
    c.drawImage(gaze, 887, 0, 887, 887, 493 - 184 * lean, -92 - 24 * lean, 1330, 1330);
    c.restore();
  }

  function hold(t: number) {
    if (!embrace) return look(t);
    c.save();
    zoom(1 + .065 * ease(t, 18.34, 21.64), 820, 374);
    c.drawImage(embrace, 0, 0, 1600, 900);
    glow(90, 192, 242, .24 + .06 * Math.sin(t * 5));
    c.restore();
  }

  function shore(t: number) {
    const pull = ease(t, 20.95, 25);
    c.save();
    zoom(1.38 - .26 * pull, 846, 300);
    c.drawImage(court, 0, 0, 1600, 900);
    bank(637 + 48 * (t - 21), 377, 1100, 115, .3);
    for (const x of [1027, 1086, 1156, 1184, 1257, 1291]) {
      const light = ease(t, 20.9 + (x - 1027) / 199, 21.6 + (x - 1027) / 199);
      glow(x, 343, 13, light * .75);
      glow(x, 378, 6, light * .42, 13 + 5 * Math.sin(t * 4 + x));
    }
    c.restore();
    const h = 1190 - 602 * pull;
    const foot = h + 48 + 93 * pull;
    const x = 786 - 56 * pull;
    c.save();
    c.fillStyle = "#24151c70";
    c.beginPath();
    c.ellipse(x + 18, foot - 5, h * .26, h * .025, 0, 0, 2 * Math.PI);
    c.fill();
    c.drawImage(together, x - h / 3, foot - h, h * 2 / 3, h);
    c.restore();
  }

  // Cut times mark the end of each overlap. Only the incoming shot needs a scratch canvas.
  const shots: [number, number, Shot][] = [
    [2.98, .54, courtyard],
    [5.97, .51, approach],
    [7.64, .36, t => writingTable(3 + 3.4 * ease(t, 5.46, 7.64))],
    [11.05, .38, t => palms(9.4 + (t - 9.4) * (t < 9.4 ? 1.42 : 1.08))],
    [13.54, .43, t => writingTable(11 + (t - 10.67) * 1.35)],
    [16.49, .38, clasp],
    [18.91, .53, look],
    [21.54, .59, hold],
    [Infinity, 0, shore],
  ];
  function draw(t: number) {
    const i = shots.findIndex(([end]) => t < end);
    const [end, duration, shot] = shots[i]!;
    const mix = duration ? ease(t, end - duration, end) : 0;
    if (mix > 0) {
      shots[i + 1]![2](t);
      dissolve.drawImage(c.canvas, 0, 0);
    }
    shot(t);
    if (mix > 0) {
      c.save();
      c.globalAlpha = mix;
      c.drawImage(dissolve.canvas, 0, 0);
      c.restore();
    }
  }

  function caption(t: number) {
    const opacity = ease(t, 19.92, 20.62) * (1 - ease(t, 23.91, 24.7));
    if (!opacity) return;
    c.save();
    c.globalAlpha = opacity;
    const shade = c.createLinearGradient(0, 649, 0, 900);
    shade.addColorStop(0, "#120d1b00");
    shade.addColorStop(.68, "#120d1bc9");
    shade.addColorStop(1, "#120d1be8");
    c.fillStyle = shade;
    c.fillRect(0, 649, 1600, 251);
    c.textAlign = "center";
    c.fillStyle = "#ffdb9c";
    c.font = '26px "Microsoft YaHei", sans-serif';
    c.fillText("苏婉宁", 800, 754);
    c.fillStyle = "#fff5db";
    c.font = 'bold 41px "KaiTi", "STKaiti", serif';
    c.fillText(line, 800, 819);
    c.restore();
  }
  return { draw, caption };
}
