import { ease, layer, light, mist, plate, type Context } from "../horizon-cinema/layers";

// The same steps, first from below and later at eye level. The novice never
// steps forward during the memory: the camera travels from his parcel to the sign.
function memory(c: Context, gate: HTMLImageElement, heroes: HTMLImageElement, t: number) {
  const up = ease(t, 0, 2.94);
  plate(c, gate, 1.72 - .68 * up, 737, 881 - up * 841);
  c.fillStyle = "#46250e44";
  c.fillRect(0, 0, 1600, 900);
  const h = 1570 - up * 833;
  c.drawImage(heroes, 0, 180, 402, 835, 485 - .26 * h, -291 + 642 * up, h * .481, h);
  light(c, 933, 250 + up * 120, 641, .3);
}

function flight(c: Context, ridge: HTMLImageElement, cloud: HTMLImageElement, heroes: HTMLImageElement, t: number) {
  const u = ease(t, 2.85, 5.62);
  plate(c, ridge, 1 + .31 * u, 1000, 329);
  mist(c, cloud, 989 - t * 67, 369 + 133 * u, 1780, .4);
  const d = 1 + (t - 3) ** 2 * .47;
  const h = 821 / d;
  const x = 472 + 732 * (1 - 1 / d);
  const y = 964 - 663 * (1 - 1 / d);
  const wake = c.createLinearGradient(65, 879, x, y);
  wake.addColorStop(0, "#e1faff00");
  wake.addColorStop(1, "#edfffdcc");
  c.fillStyle = wake;
  c.beginPath();
  c.moveTo(-40, 1060);
  c.quadraticCurveTo(576, 736, x, y);
  c.quadraticCurveTo(482, 754, -40, 987);
  c.fill();
  light(c, x, y, 102, .8);
  c.drawImage(heroes, 410, 40, 580, 880, x - .45 * h, y - .84 * h, .659 * h, h);
  mist(c, cloud, 1660 - 1597 * u, 548 + 370 * u, 2078, .72);
  light(c, 727, 83, 560, .29);
}

// A two-point suspension keeps the striker horizontal. Time zero is contact,
// with the bell pivoting at its crown and the log recoiling on a shorter arc.
function toll(c: Context, bell: HTMLImageElement, t: number) {
  const hit = t - 6.06;
  const after = Math.max(0, hit);
  const pull = hit < 0 ? -.59 * Math.sin(hit * 1.89) : .32 * Math.sin(hit * 2.18);
  const x = 601 + 753 * Math.sin(pull);
  const y = 516 - 753 * (1 - Math.cos(pull));
  c.save();
  c.translate(378, -9);
  c.rotate(.061 * Math.sin(after * 4.6) * Math.exp(-after * 1.6));
  c.drawImage(bell, 0, 0, 770, 887, -385, -42, 770, 887);
  c.restore();
  for (const offset of [211, 697]) {
    for (const side of [-16, 16]) {
      c.beginPath();
      c.moveTo(601 + offset + side, -237);
      c.lineTo(x + offset + side, y - 66);
      c.strokeStyle = "#4a2418";
      c.lineWidth = 15;
      c.stroke();
      c.strokeStyle = "#aa6532";
      c.lineWidth = 5;
      c.stroke();
    }
  }
  c.drawImage(bell, 872, 382, 902, 235, x, y - 118, 902, 235);
  if (hit >= 0) light(c, 640, 495, 435, .77 * Math.exp(-hit * 5));
}

function shadow(c: Context, x: number, y: number, radius: number) {
  c.save();
  c.translate(x, y);
  c.scale(1, .18);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, radius);
  g.addColorStop(0, "#2418069e");
  g.addColorStop(1, "#27222200");
  c.fillStyle = g;
  c.fillRect(-radius, -radius, radius * 2, radius * 2);
  c.restore();
}

export function disciples(c: Context, sheet: HTMLImageElement, t: number) {
  // Paired ranks recede up the steps. Align each new pose by the planted heel.
  const opacity = c.globalAlpha;
  for (let i = 18; i >= 0; i--) {
    const depth = 1 / (1 + i * .235);
    const y = 295 + depth * 547;
    const delta = t - 10.08 - i * .047;
    const pose = delta < 0 ? 0 : delta < .27 ? 1 : 2;
    const h = depth * 367;
    for (const side of [-1, 1]) {
      const woman = (i + side + 1) % 4 < 2;
      const foot = woman ? [294, 746, 1219] : [286, 746, 1223];
      const x = 800 + side * (21 + 568 * depth);
      shadow(c, x, y, h * .29);
      c.save();
      c.translate(x, y);
      c.scale(-side * h / 500, h / 500);
      c.globalAlpha = opacity * (.73 + .27 * depth);
      c.drawImage(sheet, pose * 512, woman ? 512 : 0, 512, 512, pose * 512 - foot[pose], woman ? -503 : -498, 512, 512);
      c.restore();
    }
  }
}

function sunlight(c: Context, t: number) {
  c.save();
  c.fillStyle = "#fff6bd";
  for (let i = 0; i < 91; i++) {
    const age = (i * .61 + t * .19) % 1;
    const x = (i * 223 + age * 467) % 1760 - 80;
    const y = 824 - (i * 31 % 550) - age * 264 + 32 * Math.sin(i + t);
    c.globalAlpha = .72 * Math.sin(Math.PI * age);
    c.beginPath();
    c.arc(x, y, 1 + i % 4 * .7, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

export async function prepareHomecoming(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d")!;
  const [gate, heroes, ridge, cloud, bell, hall, ranks] = await Promise.all([
    "initiation/tingsong-gate", "sect-return/heroes", "realm-cinema/ridge",
    "cloud", "sect-return/bell", "sect-return/hall", "sect-return/disciples",
  ].map(layer));
  return (t: number) => {
    c.save();
    if (t < 3) {
      memory(c, gate, heroes, t);
    } else if (t < 5.35) {
      flight(c, ridge, cloud, heroes, t);
    } else if (t < 7.35) {
      plate(c, ridge, 1.56, 616, 640);
      mist(c, cloud, 1020 - 91 * (t - 5), 513, 2320, .74);
      const zoom = 1.15 - .14 * ease(t, 5.35, 7.45);
      c.translate(660 * (1 - zoom), 515 * (1 - zoom));
      c.scale(zoom, zoom);
      toll(c, bell, t);
    } else {
      const land = ease(t, 7.32, 8.1);
      const approach = ease(t, 8.08, 9.87);
      const reveal = ease(t, 9.12, 9.83);
      const retreat = ease(t, 9.8, 14.84);
      if (reveal < 1) plate(c, gate, 1 + .94 * approach, 800, 415);
      if (reveal > 0) {
        c.save();
        c.globalAlpha = reveal;
        const zoom = 1.43 - retreat * .43;
        plate(c, hall, zoom, 800, 571);
        c.translate(800 * (1 - zoom), 571 * (1 - zoom));
        c.scale(zoom, zoom);
        disciples(c, ranks, t);
        c.restore();
      }
      const h = 442 + 514 * approach - 525 * retreat;
      const y = 598 + 221 * land + 362 * approach - 365 * retreat;
      if (land > .73) shadow(c, 800, Math.min(855, y), 143 * land);
      if (t < 8.04) {
        const x = 800 - (1 - land) * 405;
        c.drawImage(heroes, 410, 40, 580, 880, x - .45 * h, y - .84 * h, .659 * h, h);
        light(c, x, y, 117, .56);
      } else {
        c.drawImage(heroes, 1030, 29, 506, 990, 800 - h * .261, y - h * .975, h * .511, h);
      }
      const arrival = 1 - ease(Math.abs(t - 8.04), 0, .43);
      mist(c, cloud, 800, 749, 1710, arrival * .65);
      light(c, 800, 715, 507, arrival * .8);
      light(c, 307, 153, 640, .28 + .22 * retreat);
      light(c, 790, 335, 993, .6 * Math.sin(reveal * Math.PI));
    }
    c.restore();
    const flare = 1 - ease(Math.abs(t - 3), 0, .49);
    light(c, 751, 356, 1420, flare);
    if (t >= 5.35) sunlight(c, t);
  };
}
