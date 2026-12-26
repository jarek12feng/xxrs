import { ease, light, mist, plate, type Context } from "./layers";

// 沧海无涯 · 穿越云壁。鼓止后长音托住云隙，第二个和弦放开视野，最后一声才见帆。
export function seaShot(t: number) {
  const part = ease(t, 8.62, 9.85);
  const pull = ease(t, 8.87, 11.85);
  const drift = ease(t, 9, 15);
  return {
    part,
    exposure: ease(t, 8.12, 8.96) * (1 - ease(t, 8.96, 9.56)),
    zoom: 1 + 1.08 * (1 - pull) + .14 * (1 - drift),
    // The first glimpse is the path of sunlight. Follow it out towards the islands.
    pivot: 38 + 395 * pull,
    shipX: 1680 - 475 * ease(t, 11.48, 15.74),
    shipY: 671 + 104 * ease(t, 11.4, 15.8),
  };
}

function sunlight(c: Context, t: number, zoom: number, pivot: number) {
  const x = 307 * zoom + (1 - zoom) * pivot;
  const horizon = 146 * zoom + (1 - zoom) * 42;
  const exposure = c.globalAlpha;
  light(c, x, horizon - 44 * zoom, 210 * zoom, .32);
  c.fillStyle = "#fff8cf";
  for (let i = 0; i < 165; i++) {
    const depth = ((i * 179) % 167) / 167;
    const wave = i * 13.9 + t * (2.5 + i % 5 * .35);
    const flash = Math.max(0, Math.sin(wave));
    if (flash < .32) continue;
    c.globalAlpha = exposure * .74 * flash ** 3;
    const width = (2 + (i % 13) * depth) * zoom;
    c.fillRect(x + (44 + 105 * depth) * Math.sin(i * 7.7) * zoom + depth * Math.cos(wave) * 7,
      horizon + (11 + depth * depth * 720) * zoom, width, .75 + depth * 1.45);
  }
  c.globalAlpha = exposure;
}

// The nearer birds bank across the field faster than the rest of the flock.
function gulls(c: Context, t: number) {
  if (t <= 10.2) return;
  c.save();
  c.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const depth = 1 - i * .11;
    const dt = t - 10.2;
    const x = 1650 + i * 68 - dt * (148 + 126 * depth);
    if (x > 1650) continue;
    const bank = Math.sin(dt * 1.4 + i * .8);
    const y = 350 - dt * 52 + depth * 65 * bank + (i % 3) * 28;
    const span = 6 + 12 * depth;
    const beat = .4 * Math.cos(dt * 5.8 + i) * Math.max(0, bank);
    c.save();
    c.translate(x, y);
    c.rotate(-.15 + bank * .29);
    c.lineWidth = 1.1 + 1.2 * depth;
    c.strokeStyle = y > 210 ? "#fffbe4" : "#3d515b";
    c.globalAlpha = .55 + depth * .3;
    c.beginPath();
    c.moveTo(-span, span * beat);
    c.quadraticCurveTo(-span * .48, -span * .38, 0, 0);
    c.quadraticCurveTo(span * .5, -span * .42, span, span * beat);
    c.stroke();
    c.restore();
  }
  c.restore();
}

export function openSea(c: Context, sea: HTMLImageElement, cloud: HTMLImageElement,
  ship: HTMLImageElement, t: number, shot: ReturnType<typeof seaShot>) {
  const { zoom, pivot, part, shipX, shipY } = shot;
  c.save();
  plate(c, sea, zoom, pivot, 42);
  sunlight(c, t, zoom, pivot);
  mist(c, cloud, 1170 + (t - 10) * 30, 342, 740, .25);
  gulls(c, t);
  const shipHeight = 155 + 55 * ease(t, 11.5, 15.6);
  if (shipX - shipHeight / 2 < 1600) sail(c, ship, t, shipX, shipY, shipHeight);
  c.restore();
  // Clear the foreground faster than the bank of vapour over the islands.
  for (const side of [-1, 1]) {
    mist(c, cloud, 775 + side * (290 + 1090 * part), 464 - 420 * part, 1730, .95 * (1 - part));
    mist(c, cloud, 800 + side * (520 + 523 * part + 78 * (t - 9)),
      648 + 190 * part, 1650, .85 - .37 * part);
  }
}

function sail(c: Context, img: HTMLImageElement, t: number, x: number, y: number, h: number) {
  c.save();
  c.translate(x, y + 2.4 * Math.sin(2.1 * t));
  c.rotate(0.016 * Math.sin(t * 1.7));
  // Waterline follows the sharply raked hull. A rolling band of foam covers the keel.
  c.scale(h / 300, h / 300);
  c.fillStyle = "#0b263880";
  c.beginPath();
  c.ellipse(16, -19, 124, 17, -0.21, 0, Math.PI * 2);
  c.fill();
  c.drawImage(img, -150, -278, 300, 300);
  // Sweep the wake aft along the hull, letting the bow cut through the swell.
  const keel = (u: number) => 2 - 49 * u - 62 * u * u;
  c.lineCap = "round";
  for (let band = 0; band < 2; band++) {
    c.strokeStyle = band ? "#b6ece3" : "#267a85";
    c.lineWidth = band ? 3 : 8;
    c.globalAlpha = .58;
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
    c.globalAlpha = .86 * (1 - u) ** 1.4;
    c.strokeStyle = i % 4 ? "#edfffb" : "#7aced3";
    c.lineWidth = .52 + (i % 7) * .21;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + length * .42, y - 2.6 + wave, x + length, y - length * (.12 + .3 * u));
    c.stroke();
  }
  c.restore();
}
