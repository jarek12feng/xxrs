import { ease, layer, light, mist, plate, pose, type Context } from "./layers";
import { flightProfile } from "./flight";

function sail(c: Context, img: HTMLImageElement, t: number) {
  const approach = ease(t, 8, 16);
  const h = 295 + 225 * approach,
    x = 1210 - 355 * approach,
    y = 652 + 162 * approach + 3 * Math.sin(2 * t);
  c.save();
  c.translate(x, y);
  c.rotate(0.009 * Math.sin(t * 1.7));
  // Waterline follows the sharply raked hull. A rolling band of foam covers the keel.
  c.scale(h / 300, h / 300);
  c.fillStyle = "#0b263880";
  c.beginPath();
  c.ellipse(16, -19, 124, 17, -0.21, 0, Math.PI * 2);
  c.fill();
  c.drawImage(img, -150, -278, 300, 300);
  // Sweep the wake aft along the hull, letting the bow cut through the swell.
  // Preserve the scene opacity while the sea emerges through the cloud wall.
  const reveal = c.globalAlpha;
  const keel = (u: number) => 2 - 49 * u - 62 * u * u;
  c.lineCap = "round";
  for (let band = 0; band < 2; band++) {
    c.strokeStyle = band ? "#b6ece3" : "#267a85";
    c.lineWidth = band ? 3 : 8;
    c.globalAlpha = reveal * .58;
    c.beginPath();
    c.moveTo(-102, 2);
    c.quadraticCurveTo(0, -6, 110, -39);
    c.stroke();
  }
  for (let i = 0; i < 224; i++) {
    const u = (i * .618034 + t * .16) % 1;
    const wave = Math.sin(i * 3.73 + t * 2.7);
    const x = -104 + 418 * u;
    const y = keel(u) + Math.sin(i * 8.3) * (3 + 18 * u) + wave * 2;
    const length = (4 + 12 * u) * (1 + .53 * wave);
    c.globalAlpha = reveal * .86 * (1 - u) ** 1.4;
    c.strokeStyle = i % 4 ? "#edfffb" : "#7aced3";
    c.lineWidth = .52 + (i % 7) * .21;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + length * .42, y - 2.6 + wave, x + length, y - length * (.12 + .3 * u));
    c.stroke();
  }
  c.restore();
}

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
    const dash = ease(t, 3, 7.85),
      open = ease(t, 8.15, 9.6),
      shield = ease(t, 0.25, 2.3) * (1 - ease(t, 8, 10));
    const wind = 1 + dash * 4;
    if (open < 1)
      plate(
        c,
        wall,
        1 + t * 0.046 + dash * 0.55 + ease(t, 7, 9.6) * 1.6,
        800,
        412,
      );
    if (open > 0) {
      c.save();
      c.globalAlpha = open;
      plate(c, sea, 1.17 - 0.17 * ease(t, 8, 16), 540, 240);
      c.fillStyle = "#ffefb6";
      for (let i = 0; i < 105; i++) {
        c.globalAlpha = open * Math.sin(t * 2 + i) ** 2 * 0.82;
        c.fillRect(
          322 + 101 * Math.cos(i * 2.7) + 15 * Math.sin(i + t),
          250 + ((i * 179) % 650),
          3 + (i % 13),
          2,
        );
      }
      c.globalAlpha = open;
      sail(c, ship, t);
      mist(c, cloud, 1150 + (t - 10) * 45, 363, 670, 0.33);
      c.restore();
    }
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
    const x =
        800 +
        84 * Math.sin(t * 1.1) * dash * (1 - open) -
        352 * ease(t, 8.2, 12),
      y = 500 + 46 * Math.sin(t * 1.6) * dash + 72 * open - 47 * shield;
    const h =
      470 -
      226 * ease(t, 0, 3.2) -
      112 * dash +
      157 * ease(t, 6.2, 8.8) -
      81 * ease(t, 10, 15);
    if (steps && open < 1) {
      const w = 1320 + 137 * t + 600 * dash;
      c.save();
      c.globalAlpha = 1 - open;
      c.drawImage(
        actor,
        800 - w / 2 + 8 * Math.sin(t * 5),
        418 + 9 * Math.cos(t * 10) + 130 * dash,
        w,
        w * 0.56,
      );
      c.restore();
      light(c, 800, 830, 440, shield * 0.62);
    } else if (!steps) {
      light(c, x, y, h, 0.35);
      const flying = t >= 3.18 && t < 9;
      if (flight && t >= 9) flight(c, x, y, h);
      else pose(c, actor, x, y, h, flying);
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
    const burst = ease(t, 7.3, 8.9) * (1 - ease(t, 8.9, 10.5));
    light(c, 800, 414, 830, 0.63 * burst);
    for (const side of [-1, 1]) {
      mist(
        c,
        cloud,
        800 + side * (700 + open * 362 - 448 * burst),
        780 - 260 * burst,
        1750,
        0.63 + 0.25 * burst,
      );
    }
    mist(c, cloud, -840 + ease(t, 5, 7.3) * 3280, 471, 1780, 0.75);
  };
}
