// Authored in a 1600 × 900 frame. Only the presentation clock drives the layers.
const W = 1600, H = 900;
const ease = (t: number, start: number, end: number) => {
  const x = Math.max(0, Math.min(1, (t - start) / (end - start)));
  return x * x * (3 - 2 * x);
};
async function layer(name: string) {
  const image = new Image();
  image.src = `/art/cloud-prologue/${name}.webp`;
  await image.decode();
  return image;
}

// Build one soft cloud bank once, then move near and far banks independently.
function mistLayer() {
  const bank = document.createElement("canvas");
  bank.width = 640;
  bank.height = 300;
  const c = bank.getContext("2d")!;
  for (let i = 0; i < 140; i++) {
    const x = 320 + 212 * Math.sin(i * 7.16), y = 150 + 44 * Math.sin(i * 1.74);
    const r = 55 + 49 * Math.cos(i * 2.51);
    const gradient = c.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, "#eff7fc62");
    gradient.addColorStop(1, "#cedfea00");
    c.fillStyle = gradient;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  return bank;
}

export async function preparePrologue(canvas: HTMLCanvasElement) {
  const [river, boat, boy, gate, traveler, prints] = await Promise.all(
    ["river", "boat", "boy", "gate", "traveler", "prints"].map(layer),
  );
  const c = canvas.getContext("2d", { alpha: false })!;
  const mist = mistLayer();
  const shade = c.createRadialGradient(800, 420, 360, 800, 420, 960);
  shade.addColorStop(0, "#03121c00");
  shade.addColorStop(1, "#03121c9c");

  function fog(x: number, y: number, w: number, h: number, opacity: number) {
    c.save();
    c.globalAlpha *= opacity;
    c.drawImage(mist, x - w / 2, y - h / 2, w, h);
    c.restore();
  }
  function glow(x: number, y: number, radius: number, intensity: number) {
    if (intensity <= 0) return;
    c.save();
    c.globalCompositeOperation = "lighter";
    c.globalAlpha *= intensity;
    const gradient = c.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, "#ffe9ab");
    gradient.addColorStop(.28, "#ffbb6666");
    gradient.addColorStop(1, "#ffb35500");
    c.fillStyle = gradient;
    c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    c.restore();
  }
  function motes(t: number, count: number) {
    c.save();
    c.fillStyle = "#fff2ba";
    for (let i = 0; i < count; i++) {
      const depth = 1 + i % 5;
      const x = (i * 433 + t * depth * 8) % W;
      const y = H - (i * 197 + t * depth * 10) % H;
      c.globalAlpha = .65 * Math.sin(i + t * 1.2) ** 2;
      c.beginPath();
      c.arc(x, y, depth * .55, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }
  function valley(t: number, zoom: number, anchorX: number, anchorY: number) {
    c.save();
    c.translate(anchorX * (1 - zoom), anchorY * (1 - zoom));
    c.scale(zoom, zoom);
    c.drawImage(river, 0, 0, W, H);
    glow(1447, 561, 72, .36 + .08 * Math.sin(t * 5));
    // Reflected light brightens and narrows towards the far shore.
    c.fillStyle = "#fff5db";
    for (let i = 0; i < 140; i++) {
      const distance = (i * 71 % 139) / 139;
      const x = (i % 3 === 0 ? 1447 : 675) + Math.sin(i * 3.3 + t * .21) * (12 + distance * 155);
      c.globalAlpha = .38 * Math.sin(i + t * 2) ** 4;
      c.fillRect(x, 594 + distance * 282, 2 + 18 * distance, .7 + distance);
    }
    c.restore();
  }
  // Boat local coordinates are the deck painting's source pixels.
  function sampan(t: number, left: number, water: number, width: number, raised: boolean) {
    c.save();
    c.translate(left + width / 2, water + Math.sin(t * 2.2) * 3.5);
    c.rotate(Math.sin(t * 1.75) * .006);
    c.scale(width / 2172, width / 2172);
    c.translate(-1086, -619);
    c.drawImage(boat, 0, 0);
    glow(894, 210, 178, .5 + .05 * Math.sin(6 * t));
    c.fillStyle = "#1b18169c";
    c.beginPath();
    c.ellipse(1520, 455, 220, 17, 0, 0, 2 * Math.PI);
    c.fill();
    const height = (raised ? 407 : 363) + 1.8 * Math.sin(t * 2.6);
    c.drawImage(boy, raised ? 955 : 0, 0, 955, 823, 1520 - height * .58, 461 - height, height * 955 / 823, height);
    c.restore();
  }
  function crossing(t: number) {
    valley(t, 1.005 + .012 * t, 1080, 480);
    fog(795 + t * 21, 560, 1840, 315, .37);
    const x = 47 + 105 * t, width = 483 + t * 33, y = 704 + 12 * t;
    c.save();
    // Break the reflection at each small wave without deforming the boat.
    c.translate(x, y + Math.sin(t * 2.2) * 3.5);
    c.scale(1, -1);
    for (let i = 0; i < 32; i++) {
      c.globalAlpha = .35 * (1 - i / 32);
      c.drawImage(boat, 0, 619 - (i + 1) * 16, 2172, 16,
        Math.sin(i * 3.5 + t * 4) * (i * .38), -(i + 1) * width / 138, width, width / 138);
    }
    c.restore();
    sampan(t, x, y, width, false);
    for (let i = 0; i < 36; i++) {
      const age = (i / 36 + t * .37) % 1;
      c.fillStyle = `rgba(215,243,255,${(1 - age) * .46})`;
      c.fillRect(x + width * (.87 - age) + Math.sin(i) * 25, y + Math.sin(i * 32) * 5 + age * 19, 8 + 53 * age, 1.7);
    }
    fog(235 - 55 * t, 834, 1760, 485, .43);
  }
  function passenger(t: number, returning: boolean) {
    const local = t - (returning ? 21 : 4);
    const raised = returning || t > 7;
    valley(t, 1.38 + .028 * local, 1220, 535);
    fog(1150 - local * 50, 506, 2550, 960, .67);
    const width = returning ? 5600 - local * 313 : 3560 + local * 169;
    const base = returning ? 1140 - local * 59 : 792 + local * 44;
    sampan(t, 605 - width * .70 + 16 * local, base + width * .073, width, raised);
    const light = returning ? 1 - ease(t, 21.5, 24) : ease(t, 5.2, 7.2);
    glow(1345, 108, 1130, light * .65);
    motes(t, 38);
    if (!returning) fog(657 - 1960 * (t - 7), 401, 2440, 1750, .99);
  }

  function threshold(t: number) {
    const portrait = t >= 11.9 && t < 14;
    const advance = ease(t, 16, 17.95);
    const vanish = ease(t, 17.25, 18.25);
    const open = ease(t, 8.25, 10.95);
    const zoom = portrait ? 3.5 + (t - 11.9) * .14 :
      t < 14 ? 1 + .11 * open : 1.18 + .09 * (t - 15.5);
    c.save();
    c.translate(800 - (portrait ? 140 : 0), 450);
    c.scale(zoom, zoom);
    c.translate(-800, -(portrait ? 443 : 450 + 31 * ease(t, 15.5, 18.5)));
    c.drawImage(gate, 0, 0, W, H);
    fog(420 - 107 * open, 524, 1130, 445, .56);
    fog(1190 + 142 * open, 500, 940, 343, .5);
    const pose = portrait ? 0 : t < 16.1 ? 1 : t < 16.95 ? 2 : 3;
    const height = 216 - advance * 47;
    const step = Math.sin(advance * 2 * Math.PI) ** 2;
    const foot = 589 - advance * 15 - step * 3;
    c.globalAlpha = 1 - vanish;
    c.fillStyle = "#2c252288";
    c.beginPath();
    c.ellipse(800, foot, 47, 5, 0, 0, Math.PI * 2);
    c.fill();
    const scale = height / 684;
    c.drawImage(traveler, pose * 543, 0, 543, 724,
      800 - (pose === 0 ? 291 : 275) * scale, foot - 695 * scale, 543 * scale, 724 * scale);
    c.restore();
    glow(portrait ? 1180 : 800, 439, 580 + vanish * 630, .12 + vanish * .88);
    fog(593 - open * 740, 475, 1930, 1660, .96 - open * .54);
    fog(1020 + open * 760, 431, 1930, 1790, .94 - open * .49);
    motes(t, 128);
  }

  return (t: number) => {
    if (t < 4.15) crossing(t);
    else if (t < 8.45 || t >= 21.45) passenger(t, t >= 21.45);
    else if (t >= 14 && t < 15.65) {
      valley(t, 3.15 + (t - 14) * .15, 1570, 600);
      fog(476 + 53 * (t - 14), 476, 1590, 1000, .38);
    } else if (t < 18.65) threshold(t);
    else {
      const push = (t - 18.65) * 35;
      c.drawImage(prints, -push, -.56 * push, W + push * 2, H + push * 1.125);
      glow(610, 145, 680, .42 - push * .003);
      motes(t, 58);
    }
    c.fillStyle = shade;
    c.fillRect(0, 0, W, H);
    const veil = ease(t, 7.85, 8.45) - ease(t, 8.45, 9.3);
    const sunlight = ease(t, 17.9, 18.65) - ease(t, 18.65, 19.45);
    if (veil || sunlight) {
      c.fillStyle = sunlight ? "#fff7e1" : "#e1edf1";
      c.globalAlpha = sunlight || veil;
      c.fillRect(0, 0, W, H);
      c.globalAlpha = 1;
    }
    if (t < 1.5) {
      c.fillStyle = `rgba(6,19,27,${1 - ease(t, 0, 1.5)})`;
      c.fillRect(0, 0, W, H);
    }
  };
}
