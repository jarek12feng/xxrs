import { openSea, seaShot } from "./open-sea";
import { ease, layer, light, mist, plate, pose, type Context } from "./layers";
import { flightProfile } from "./flight";

export async function crossing(
  c: Context,
  cloud: HTMLImageElement,
  wall: HTMLImageElement,
  gender: string,
  steps: boolean,
) {
  const [ship, sea, actor, flight] = await Promise.all([
    layer("ship"),
    layer("archipelago"),
    layer(steps ? "steps" : gender === "male" ? "heroes" : "heroine"),
    !steps && gender === "male" ? flightProfile(2) : undefined,
  ]);
  return (t: number) => {
    const shot = seaShot(t);
    const dash = ease(t, 3, 7.85),
      open = ease(t, 8.52, 9.26),
      shield = ease(t, 0.25, 2.3) * (1 - ease(t, 7.68, 8.72));
    const wind = 1 + dash * 4;
    if (open < 1)
      plate(
        c,
        wall,
        1 + t * 0.046 + dash * 0.55 + ease(t, 7, 9.6) * 1.6,
        800,
        412,
      );
    if (open < 1) {
      for (let i = 0; i < 8; i++) {
        const p = (i * 0.369 + t * 0.06 + dash * 0.78) % 1,
          z = 1 / (1.16 - p);
        mist(
          c,
          cloud,
          800 + (i % 2 ? 1 : -1) * 342 * z,
          415 + Math.sin(i * 4) * 236 * z,
          790 * z,
          (1 - open) * 0.75 * Math.sin(Math.PI * p),
        );
      }
      c.save();
      c.globalAlpha = (1 - open) * shield * 0.62;
      c.strokeStyle = "#fff2c8";
      c.beginPath();
      for (let i = 0; i < 85; i++) {
        const a = i * 4.8,
          u = (i * 0.217 + t * 0.13 + dash * 1.81) % 1,
          r = 80 + 925 * u * u;
        const x = Math.cos(a),
          y = Math.sin(a);
        c.moveTo(800 + x * r, 412 + y * r);
        c.lineTo(800 + x * (r + wind * u * 13), 412 + y * (r + wind * u * 13));
      }
      c.stroke();
      c.restore();
    }
    const x = 800 + 84 * Math.sin(t * 1.1) * dash;
    const y = 500 + 46 * Math.sin(t * 1.6) * dash - 47 * shield;
    const h = 470 - 226 * ease(t, 0, 3.2) - 112 * dash + 157 * ease(t, 6.2, 8.8);
    if (steps && open < 1) {
      const w = 1320 + 137 * t + 600 * dash;
      c.save();
      c.globalAlpha = 1 - ease(t, 8.02, 8.81);
      c.drawImage(
        actor,
        800 - w / 2 + 8 * Math.sin(t * 5),
        418 + 9 * Math.cos(t * 10) + 130 * dash,
        w,
        w * 0.56,
      );
      c.restore();
      light(c, 800, 830, 440, shield * 0.62);
    } else if (!steps && open < 1) {
      light(c, x, y, h, 0.35);
      pose(c, actor, x, y, h, t >= 3.18);
    }
    if (shield > 0) {
      const r = steps ? 962 : h * 0.66;
      c.save();
      c.translate(steps ? 800 : x, steps ? 400 : y);
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = shield;
      const rim = c.createRadialGradient(0, 0, 0, 0, 0, r);
      rim.addColorStop(0, "#ffd45300");
      rim.addColorStop(0.84, "#ffac3513");
      rim.addColorStop(1, "#ffd76295");
      c.fillStyle = rim;
      c.beginPath();
      c.arc(0, 0, r, 0, Math.PI * 2);
      c.fill();
      for (let i = 0; i < 5; i++) {
        const a = t * (i % 2 ? 1 : -1) + i * 1.42;
        c.strokeStyle = "#ffdf83";
        c.lineWidth = 1 + (i % 3);
        c.beginPath();
        c.arc(0, 0, r * (1 + 0.024 * Math.sin(t + i)), a, a + 1.04);
        c.stroke();
      }
      c.restore();
      if (!steps)
        light(c, x, y, h * 0.55, 0.65 * Math.exp(-((t - 3.18) ** 2) * 18));
    }
    if (open < 1) {
      const bank = ease(t, 7.42, 8.74);
      for (const side of [-1, 1]) {
        mist(c, cloud, 800 + side * (700 - 448 * bank),
          780 - 300 * bank, 1750, .63 + .35 * bank);
      }
      mist(c, cloud, -840 + ease(t, 5, 7.3) * 3280, 471, 1780, .75);
    }
    if (open > 0) {
      c.save();
      c.globalAlpha = open;
      openSea(c, sea, cloud, ship, t, shot);
      c.restore();
    }
    light(c, 800 - 160 * shot.part, 414 - 220 * shot.part, 1050, .57 * shot.exposure);
    // Leave the horizon clear for two beats. The traveller must be back
    // in view before the curtain starts closing at 13.6s.
    if (!steps && t >= 11.55) {
      const glide = (t - 11.55) / 3.45;
      const left = -150 + 760 * glide - 185 * glide ** 2;
      const high = 625 - 134 * ease(t, 11.55, 14.65) + 5 * Math.sin(2 * t);
      const height = 189 - 80 * glide;
      if (flight) flight(c, left, high, height);
      else pose(c, actor, left, high, height, true);
    }
  };
}
