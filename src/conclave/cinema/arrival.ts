import { ease, layer, light, mist, type Context } from "../../horizon-cinema/layers";
import { flypast, guest, throughPass } from "./procession";
import { ringside } from "./arena";

function gorge(c: Context, t: number, pass: HTMLImageElement, prow: HTMLImageElement,
  reef: HTMLImageElement, sheet: HTMLImageElement, cloud: HTMLImageElement) {
  const advance = t * .09, rise = ease(t, 1.77, 4.35);
  const scale = 1.12 + advance + rise * .66;
  c.save();
  c.translate(800, 450);
  c.scale(scale, scale);
  c.translate(-800 - rise * 91, -490 + rise * 272);
  c.drawImage(pass, 0, 0, 1600, 900);
  mist(c, cloud, 611 + t * 35, 664, 690, .32);
  for (let i = 0; i < 54; i++) {
    const u = (i * .618 + t * .21) % 1;
    const x = 1020 + Math.sin(i * 30) * (90 + 180 * u);
    c.fillStyle = `rgba(255,245,201,${.36 + .31 * Math.sin(t * 8 + i)})`;
    c.fillRect(x, 731 + 162 * u * u, 2 + 23 * u, 1 + u);
  }
  c.restore();
  c.drawImage(reef, -263 - 310 * advance * 4, 244 + rise * 890, 814, 490);
  c.drawImage(prow, 115 + Math.sin(t * 2.2) * 12, 505 + 695 * rise + Math.sin(t * 3.9) * 8, 1370, 457);
  throughPass(c, sheet, t);
}

function panorama(c: Context, t: number, view: HTMLImageElement, cloud: HTMLImageElement, sheet: HTMLImageElement) {
  const crest = ease(t, 3.96, 5.98), descend = ease(t, 6.12, 9.6);
  const z = 1.02 + .32 * (1 - crest) + .94 * descend;
  c.save();
  c.translate(800, 450);
  c.scale(z, z);
  c.translate(-800 + 76 * (1 - crest) + 72 * descend, -450 + 96 * (1 - crest));
  c.drawImage(view, 0, 0, 1600, 900);
  for (let i = 0; i < 4; i++) {
    const side = i % 2 ? 1 : -1;
    mist(c, cloud, 800 + side * (365 + (t - 4) * 32 + i * 30), i < 2 ? 192 : 744, 761, .46);
  }
  c.restore();
  flypast(c, sheet, t);
  light(c, 1145, 20, 450, .19 + .3 * (1 - crest));
  for (const side of [-1, 1]) {
    const offset = (t - 4.2) * 54 + descend * 870;
    guest(c, sheet, "flag", 800 + side * (719 + offset), 735 - 108 * descend, 750 + offset * .4, -side);
  }
}

export async function prepareConclave(canvas: HTMLCanvasElement, guNascent = false, jiNascent = false) {
  const c = canvas.getContext("2d", { alpha: false });
  if (!c) throw new Error("无法绘制诸宗会谷");
  const [pass, prow, reef, sheet, cloud, view, court, palm, blade] = await Promise.all([
    layer("conclave/pass"), layer("wayfaring/first-prow"), layer("wayfaring/first-reef"),
    layer("conclave/guests"), layer("cloud"), layer("conclave/assembly"), layer("conclave/court-empty-v1"),
    layer(guNascent ? "peer-realms/gu-nascent" : "duel-poses/gu-cangyao-v1"),
    layer(jiNascent ? "peer-realms/ji-nascent" : "duel-poses/ji-wenshuang-v1"),
  ]);
  const shade = c.createRadialGradient(800, 455, 386, 800, 455, 957);
  shade.addColorStop(0, "#07162700");
  shade.addColorStop(1, "#0214286b");
  return (t: number) => {
    c.save();
    // The rising pipa disappears into cloud; the first downbeat clears the ridge.
    if (t < 3.98) gorge(c, t, pass, prow, reef, sheet, cloud);
    else if (t < 9.12) panorama(c, t, view, cloud, sheet);
    else ringside(c, t, court, sheet, palm, blade);
    const veil = ease(t, 3.48, 3.98) - ease(t, 3.98, 4.4);
    if (veil > 0) {
      c.fillStyle = `rgba(238,247,248,${veil})`;
      c.fillRect(0, 0, 1600, 900);
      mist(c, cloud, 848, 446 + 1110 * (t - 3.98), 2860, .86 * veil);
      light(c, 1071, 396, 718, .49 * veil);
    }
    // The banner pole wipes across the stands into the ringside view.
    if (t >= 8.26 && t < 9.66) {
      const x = 800 + (t - 9.12) * 4290;
      c.save();
      if (t < 9.12) {
        c.beginPath();
        c.rect(0, 0, x, 900);
        c.clip();
        ringside(c, t, court, sheet, palm, blade);
      } else {
        c.beginPath();
        c.rect(x, 0, 1600, 900);
        c.clip();
        panorama(c, t, view, cloud, sheet);
      }
      c.restore();
      guest(c, sheet, "flag", x + 970, 880, 2810);
    }
    c.fillStyle = shade;
    c.fillRect(0, 0, 1600, 900);
    c.restore();
  };
}
