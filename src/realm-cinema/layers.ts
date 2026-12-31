export const ease = (t: number, start: number, end: number) => {
  const f = Math.max(0, Math.min(1, (t - start) / (end - start)));
  return f * f * (3 - 2 * f);
};
export const pulse = (t: number, peak: number, length: number) =>
  1 - ease(Math.abs(t - peak), 0, length);

export async function load(name: string) {
  const image = new Image();
  image.src = "/art/" + (name.includes("/") ? name : "realm-cinema/" + name) + ".webp";
  await image.decode();
  return image;
}

export function surface(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext("2d")!;
}

// Blend whole shots, including additive light. Drawing both at the requested
// time keeps seeks deterministic. Reuse one buffer for all cuts in a film.
export function dissolve(
  c: CanvasRenderingContext2D,
  cuts: readonly { time: number; duration: number }[],
  shot: (t: number, index: number) => void,
) {
  const incoming = surface(1600, 900);
  return (t: number) => {
    const index = cuts.findIndex(cut => t < cut.time);
    const cut = cuts[index];
    const mix = cut ? ease(t, cut.time - cut.duration, cut.time) : 0;
    if (mix > 0) {
      shot(t, index + 1);
      incoming.drawImage(c.canvas, 0, 0);
    }
    shot(t, cut ? index : cuts.length);
    if (mix > 0) {
      c.save();
      c.globalAlpha = mix;
      c.drawImage(incoming.canvas, 0, 0);
      c.restore();
    }
  };
}

export function layers(c: CanvasRenderingContext2D, golden: boolean) {
  // Cache translucent sprites so hundreds of sparks share a single gradient.
  const spot = surface(96, 96);
  const g = spot.createRadialGradient(48, 48, 0, 48, 48, 48);
  g.addColorStop(0, "#ffffec");
  g.addColorStop(.18, golden ? "#ffbe5b99" : "#91ffdc99");
  g.addColorStop(1, golden ? "#ff750000" : "#54dfed00");
  spot.fillStyle = g;
  spot.fillRect(0, 0, 96, 96);

  const mist = surface(640, 280);
  for (let i = 0; i < 100; i++) {
    const x = 320 + 211 * Math.sin(i * 9.83), y = 140 + 40 * Math.cos(i * 8.54);
    const r = 76 + 22 * Math.sin(i * 2.6);
    const cloud = mist.createRadialGradient(x, y, 0, x, y, r);
    cloud.addColorStop(0, golden ? "#fff2d449" : "#e6fbff49");
    cloud.addColorStop(1, "#fcffff00");
    mist.fillStyle = cloud;
    mist.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function glow(x: number, y: number, r: number, alpha: number, ry = r) {
    if (alpha <= 0) return;
    c.save();
    c.globalCompositeOperation = "lighter";
    c.globalAlpha *= alpha;
    c.drawImage(spot.canvas, x - r, y - ry, r * 2, ry * 2);
    c.restore();
  }
  function bank(x: number, y: number, width: number, h: number, alpha: number) {
    c.save();
    c.globalAlpha *= alpha;
    c.drawImage(mist.canvas, x - width / 2, y - h / 2, width, h);
    c.restore();
  }
  function zoom(scale: number, x = 800, y = 450) {
    c.translate(x * (1 - scale), y * (1 - scale));
    c.scale(scale, scale);
  }
  function dust(t: number, rise: number, amount: number) {
    c.save();
    c.globalCompositeOperation = "lighter";
    for (let i = 1; i < 144; i++) {
      const depth = 1 + i % 6;
      const x = (i * 317 + depth * (t * 3 + 10 * Math.sin(i + t))) % 1730 - 60;
      const y = 980 - (i * 179 + depth * (5 * t + rise)) % 1060;
      c.globalAlpha = amount * Math.sin(i + t * 1.8) ** 2;
      const r = depth * 1.7;
      c.drawImage(spot.canvas, x - r, y - r, r * 2, r * 2);
    }
    c.restore();
  }

  // Project spirals in front of and behind the subject. Each tail follows its
  // head's past positions, so the arcs remain continuous at any playback rate.
  function spiral(t: number, front: boolean, x: number, y: number, width: number, tilt: number, alpha: number) {
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    c.globalCompositeOperation = "lighter";
    c.strokeStyle = golden ? "#ffd27d" : "#a1fff5";
    for (let i = 0; i < 69; i++) {
      const phase = (i * .61803 + t * .26) % 1;
      const theta = i * 5.02 + t * (1.35 + i % 4 * .19);
      const z = Math.sin(theta);
      if (front !== (z > 0)) continue;
      const opacity = alpha * Math.sin(phase * Math.PI) * (.62 + .35 * z);
      const radius = width * (1.08 - phase);
      const height = (phase - .6) * width * .4;
      const thick = 1 + i % 4;
      const u = Math.cos(theta) * radius, v = height + z * radius * .29;
      c.globalAlpha = opacity;
      c.drawImage(spot.canvas, u - thick * 4, v - thick * 4, thick * 8, thick * 8);
      c.lineWidth = thick * .48;
      c.beginPath();
      c.moveTo(u, v);
      for (let j = 1; j <= 9; j++) {
        const a = theta - j * .043;
        const r = radius + width * j * .006;
        c.lineTo(Math.cos(a) * r, height + Math.sin(a) * r * .29 - j * width * .0024);
      }
      c.globalAlpha = opacity * .62;
      c.stroke();
    }
    c.restore();
  }
  function sitter(actor: HTMLImageElement, y: number, width: number) {
    c.save();
    c.translate(800, y);
    c.scale(1, .145);
    const shadow = c.createRadialGradient(0, 0, 0, 0, 0, width * .63);
    shadow.addColorStop(0, "#080f1bd9");
    shadow.addColorStop(1, "#07112500");
    c.fillStyle = shadow;
    c.fillRect(-width, -width, width * 2, width * 2);
    c.restore();
    // The shared male sprites are 384 × 512 with the robe hem on row 506.
    const legacy = actor.src.endsWith("/hero-female-meditate.webp");
    const seat = legacy ? 1.36 : 506 / 384;
    c.drawImage(actor, 800 - width / 2, y - width * seat, width, width * (legacy ? 1.5 : 512 / 384));
  }
  return { c, bank, glow, zoom, dust, spiral, sitter };
}
export type Layers = ReturnType<typeof layers>;
