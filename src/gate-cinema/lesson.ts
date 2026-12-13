import {
  type Context,
  ease,
  layer,
  light,
  plate,
} from "../horizon-cinema/layers";
import { air, veil } from "./threshold";

function manuscript(
  c: Context,
  ink: HTMLImageElement,
  chart: HTMLImageElement,
  t: number,
) {
  const z = 1.68 - 0.65 * ease(t, 9, 16.9);
  c.save();
  c.translate(1092 * (1 - z), 440 * (1 - z));
  c.scale(z, z);
  plate(c, ink, 1);
  c.save();
  c.globalCompositeOperation = "multiply";
  c.drawImage(chart, 0, 0, 832, 941, 266, 156, 500, 572);
  c.globalAlpha *= ease(t, 9.6, 11.7);
  c.drawImage(chart, 832, 0, 840, 941, 822, 155, 511, 575);
  c.restore();
  // A fine vermilion correction follows the stair and returns to the dark shore.
  const count = 106 * ease(t, 11.9, 15.3);
  c.fillStyle = "#892415da";
  for (let i = 0; i < count; i++) {
    const f = i / 106;
    c.beginPath();
    c.arc(
      1091 - 196 * f + 25 * Math.sin(8 * f),
      393 + 254 * f,
      2.7 + 1.3 * Math.cos(16 * f),
      0,
      Math.PI * 2,
    );
    c.fill();
  }
  light(
    c,
    221,
    31,
    565,
    0.41 + 0.06 * Math.sin(7 * t) + 0.05 * Math.sin(t * 4.7),
  );
  c.restore();
}

function transfer(c: Context, hands: HTMLImageElement, t: number) {
  const give = ease(t, 16.9, 20.4),
    take = ease(t, 18.4, 21.55),
    release = ease(t, 22.5, 25.3);
  const keep = ease(t, 22.6, 26.95);
  const center = -360 + 1147 * give + 305 * keep;
  const edge = 534 - 45 * give + 41 * keep - 12 * Math.sin(give * Math.PI);
  // Separate forearms. The book follows the giver, settles on both palms,
  // then travels with the recipient. Do not carry the first hand off with it.
  if (release < 1) {
    c.drawImage(
      hands,
      0,
      0,
      1024,
      590,
      center - 845 - 1142 * release,
      edge - 238 + 159 * release,
      923,
      532,
    );
  }
  if (t > 18.4) {
    c.drawImage(
      hands,
      0,
      1035,
      1024,
      501,
      1556 - 843 * take + 305 * keep,
      edge - 230 + 190 * (1 - take),
      1340,
      656,
    );
  }
  c.drawImage(hands, 0, 665, 1024, 278, center - 365, edge - 179, 730, 198);
  light(c, center - 205, edge - 92, 340, 0.13 + 0.1 * Math.sin(t * 2.8));
}

export async function lesson(c: Context) {
  const [desk, ink, chart, hands] = await Promise.all([
    layer("companionship/print-workshop"),
    layer("gate-cinema/ink"),
    layer("gate-cinema/chart"),
    layer("gate-cinema/handoff"),
  ]);
  return (t: number) => {
    const page = ease(t, 9.4, 10.7) - ease(t, 16.3, 17.63);
    if (page < 1) {
      const z = t < 13 ? 1.02 + (t - 5.5) * 0.13 : 1.5 - 0.026 * (t - 16);
      plate(c, desk, z, 1264, 497);
      light(c, 1318, 495, 362, 0.31 + 0.08 * Math.sin(t * 5.7));
      veil(c, t < 13 ? 0.09 : 0.41, "#140e20");
    }
    if (page > 0) {
      // Fade the paper alone so the ink can use multiply against its own page.
      c.save();
      c.globalAlpha = page;
      manuscript(c, ink, chart, t);
      c.restore();
    }
    air(c, t, 37);
    if (t >= 16.9) transfer(c, hands, t);
  };
}
