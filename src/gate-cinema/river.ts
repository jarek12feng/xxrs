import { medicineBoat } from "../cloud-prologue/medicine-boat";
import {
  type Context,
  ease,
  light,
  mist,
  plate,
} from "../horizon-cinema/layers";

export function waterway(
  c: Context,
  river: HTMLImageElement,
  cloud: HTMLImageElement,
  boat?: HTMLImageElement,
  boy?: HTMLImageElement,
) {
  return (t: number, home: boolean) => {
    const glance = home ? ease(t, 0.2, 5.8) : 0;
    const z = home ? 1.07 + glance * 2.45 : 1.04 + 0.083 * t;
    c.save();
    c.translate(1500, 560);
    c.scale(z, z);
    c.translate(-1500, -560);
    plate(c, river, 1);
    light(c, 1447, 561, 98, 0.48 + 0.06 * Math.sin(t * 7));
    mist(c, cloud, 532 + 33 * t, 575, 1623, 0.36);
    c.save();
    c.fillStyle = "#ffdc95";
    for (let i = 0; i < 69; i++) {
      const d = i / 69;
      c.globalAlpha = 0.72 * Math.sin(i + t * 2) ** 4;
      c.fillRect(
        1447 + Math.sin(i * 14 + t * 0.33) * (6 + d * 84),
        593 + d * 175,
        4 + d * 11,
        0.9 + d,
      );
    }
    c.restore();
    if (boat) {
      const w = home ? 280 : 665 - 49 * t;
      const x = home ? 866 + 69 * t : 48 + 238 * t;
      const y = (home ? 645 : 731 - 21 * t) + 2 * Math.sin(2.7 * t);
      c.save();
      c.translate(x, y);
      c.scale(w / 2172, w / 2172);
      c.rotate(0.008 * Math.sin(t * 2.1));
      // The echo of each strip of hull trails behind the waterline.
      c.save();
      for (let i = 0; i < 29; i++) {
        c.globalAlpha = 0.42 * (1 - i / 29);
        c.drawImage(
          boat,
          0,
          599 - 20 * i,
          2172,
          20,
          Math.sin(i * 5 + t * 5) * i * 2,
          i * 16,
          2172,
          16,
        );
      }
      c.restore();
      if (boy && !home) {
        medicineBoat(c, boat, boy, t, 0, 0, 2172, t >= 2.2);
      } else {
        c.drawImage(boat, 0, -619);
        light(c, 894, -409, 202, 0.54 + 0.07 * Math.sin(t * 6));
      }
      for (let i = 0; i < 46; i++) {
        const age = (i / 46 + t * 0.55) % 1;
        c.fillStyle = "rgba(205,239,255," + (1 - age) * 0.51 + ")";
        c.fillRect(
          1830 - age * 2280 + 60 * Math.sin(i),
          Math.sin(i * 2.1) * 13 + age * 37,
          8 + 115 * age,
          3,
        );
      }
      c.restore();
    }
    c.restore();
    mist(c, cloud, 1510 - t * 61, 594, 1710, 0.22);
    mist(c, cloud, 233 - t * 94, 847, 1606, 0.55);
    if (!home) {
      const rise = ease(t, 2.2, 4.6);
      mist(c, cloud, 1192 - 420 * rise, 994 - 464 * rise, 3310, 0.93 * rise);
      light(c, 746, 238, 1070, 0.92 * rise);
    }
  };
}

// A brief reverse angle after the final footstep. The boy is lit by the gate
// he once looked up at. The held closing frame still belongs to the adult.
export function firstGlimpse(
  c: Context,
  river: HTMLImageElement,
  cloud: HTMLImageElement,
  boat: HTMLImageElement,
  boy: HTMLImageElement,
  t: number,
  opacity: number,
) {
  c.save();
  c.globalAlpha *= opacity;
  plate(c, river, 1.5 + t * .025, 1220, 535);
  mist(c, cloud, 1160 - t * 48, 480, 2800, .71);
  const width = 4620 + t * 146;
  medicineBoat(c, boat, boy, t, 610 - width * .7 + t * 8, 965 + width * .073, width, true);
  light(c, 1340, 127, 1030, .56);
  mist(c, cloud, 984 + t * 74, 910, 2030, .26);
  c.restore();
}
