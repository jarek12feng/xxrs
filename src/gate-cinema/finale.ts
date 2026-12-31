import { medicineBoat } from "../cloud-prologue/medicine-boat";
import { ease, layer, light, mist, plate, type Context } from "../horizon-cinema/layers";
import { actor, threshold, veil } from "./threshold";
import { firstGlimpse } from "./river";

function scrape(c: Context, prints: HTMLImageElement, hero: HTMLImageElement, t: number) {
  const lift = ease(t, 5.54, 6.76);
  const rub = ease(t, 4.49, 5.17);
  plate(c, prints, 1.08 + .18 * lift, 857, 594);
  const x = 631 - 213 * rub + 612 * lift;
  c.save();
  c.translate(x, 663 - 353 * lift);
  c.rotate(-.04 + .19 * lift);
  c.drawImage(hero, 872, 92, 664, 921, -301, -1100, 797, 1105);
  c.restore();
  c.fillStyle = "#6a4628";
  for (let i = 0; i < 44; i++) {
    const age = t - 4.88 - i % 7 * .037;
    if (age < 0) continue;
    const u = Math.min(.48, age);
    c.fillRect(604 - u * (153 + i * 7) + 68 * Math.sin(i),
      629 + i % 5 * 8 - 347 * u + 866 * u * u, 2 + i % 7, 3 + i % 4);
  }
  light(c, 1044, 121, 732, .42);
}

function lamps(c: Context, t: number) {
  for (let i = 0; i < 28; i++) {
    const x = 1308 + (i * 53 % 222);
    const y = 549 + Math.sin(i * 21) * 11;
    light(c, x, y, 9 + i % 5, ease(t, 6.9 + i * .068, 7.5 + i * .07) * .69);
  }
  c.save();
  c.fillStyle = "#ffda8d";
  for (let i = 0; i < 86; i++) {
    const age = (i * .13 + t * .33) % 1;
    c.globalAlpha = .76 * Math.sin(age * Math.PI);
    c.fillRect(1404 + Math.sin(i) * (64 + 94 * age), 566 + 154 * age, 1 + age * 11, 1.6);
  }
  c.restore();
}

function beyond(c: Context, sky: HTMLImageElement, cloud: HTMLImageElement,
  draw: ReturnType<typeof actor>, t: number) {
  const rise = ease(t, 21.33, 27.87);
  const distance = 1 - rise;
  const z = 1.05 + 1.36 * distance;
  plate(c, sky, z, 705, 850);
  const y = 828 - distance * 42;
  mist(c, cloud, 824 - 321 * rise, y - 132, 2480, .43 - .29 * rise);
  draw(1, 685 - 167 * rise, y, 1094 - 827 * rise);
  const glow = .23 + .36 * Math.sin(Math.PI * rise);
  light(c, 1051, 346, 690, glow);
  for (const side of [-1, 1]) {
    mist(c, cloud, 800 + side * (554 + 1103 * rise), 397, 2655, .75 * distance);
  }
  // Falling petals at three depths keep crossing the frame after the camera settles.
  c.save();
  for (let i = 0; i < 123; i++) {
    const depth = 1 + (i % 3);
    const age = (i * .681 + t * .023 * depth) % 1;
    const x = (i * 347 + age * 797 + Math.cos(i * 17 + t) * 59) % 1870;
    c.save();
    c.translate(x, 1148 * age - 133);
    c.rotate(t * 1.21 + i);
    c.fillStyle = i % 2 ? "#fff2db" : "#ffd6dd";
    c.globalAlpha = Math.sin(age * Math.PI) * .96;
    c.beginPath();
    c.ellipse(0, 0, depth * (.22 + Math.abs(Math.cos(t * 2 + i))), depth * 2.21, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  c.restore();
}

export async function prepareFinale(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d")!;
  const [gate, sheet, cloud, river, boat, boy, prints, hero, sky] = await Promise.all([
    "cloud-prologue/gate", "gate-cinema/male", "cloud", "cloud-prologue/river",
    "cloud-prologue/boat", "cloud-prologue/boy", "cloud-prologue/prints",
    "gate-cinema/crossing", "gate-cinema/evergreen",
  ].map(layer));
  const draw = actor(c, sheet, "male");
  const door = threshold(c, gate, cloud, draw);
  return (t: number) => {
    c.save();
    if (t < 4.32) {
      door(t, .17 * ease(t, .1, 4.32));
    } else if (t < 6.76) {
      scrape(c, prints, hero, t);
    } else if (t < 10.22) {
      const closer = ease(t, 6.68, 10.49);
      plate(c, river, 1.07, 1440, 539);
      lamps(c, t);
      mist(c, cloud, 1120 + closer * 128, 504, 2031, .34);
      const height = 976 + 174 * closer;
      c.drawImage(hero, 6, 0, 853, 1014, -34 - 62 * closer, 921 - height, height * .841, height);
      light(c, 947, 164, 753, .33);
    } else if (t < 12.61) {
      const drift = ease(t, 10.21, 12.74);
      plate(c, river, 1 + drift * .24, 1328, 533);
      lamps(c, t);
      mist(c, cloud, 952 - 217 * drift, 492, 1615, .46);
      const width = 490 + 378 * drift;
      const x = 665 + drift * 274;
      const y = 704 + 106 * drift;
      c.save();
      c.translate(x - .69 * width, y);
      // Thin bands of reflected planking follow the hull along the current.
      for (let i = 0; i < 21; i++) {
        c.globalAlpha = .41 * (1 - i / 21);
        c.drawImage(boat, 0, 597 - 18 * i, 2172, 19,
          i * .83 * Math.sin(t * 5 + i), i * width / 137, width, width / 125);
      }
      c.fillStyle = "#b9e1ef";
      for (let i = 0; i < 74; i++) {
        const u = (t * .61 + i * .715) % 1;
        c.globalAlpha = .63 * (1 - u);
        c.fillRect(width * (.83 - u), Math.sin(i) * (3 + 19 * u), 9 + 35 * u, 1.36);
      }
      c.restore();
      medicineBoat(c, boat, boy, t, x - .69 * width, y, width, t > 11.63);
      light(c, 1139, 118, 846, .31);
    } else if (t < 14.86) {
      firstGlimpse(c, river, cloud, boat, boy, t - 12.61, 1);
    } else if (t < 21.44) {
      door(t, 0, ease(t, 15.42, 20.71), ease(t, 19.77, 21.38));
      // Let the boy's line of sight find the adult on the threshold, as it
      // did when the gate first appeared. Finish the dissolve before he steps.
      if (t < 15.42)
        firstGlimpse(c, river, cloud, boat, boy, t - 12.61, 1 - ease(t, 14.86, 15.42));
    } else {
      beyond(c, sky, cloud, draw, t);
    }
    // The light on the wet step becomes the light on the river.
    const glint = ease(t, 6.19, 6.76) - ease(t, 6.76, 7.54);
    if (glint) {
      mist(c, cloud, 972 - 233 * (t - 6.19), 483, 2980, .65 * glint);
      light(c, 1017, 273, 930, .54 * glint);
      veil(c, .2 * glint, "#f0ddad");
    }
    veil(c, ease(t, 20.48, 21.44) - ease(t, 21.44, 22.79), "#fffae1");
    c.restore();
  };
}
