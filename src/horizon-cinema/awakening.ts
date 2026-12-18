import { ease, layer, light, mist, plate, pose, type Context } from "./layers";
import { flightProfile } from "./flight";

const tau = 2 * Math.PI;
// Every two neighbouring shards share a jagged seam, so their motion starts at the visible cracks.
function breakCore(c: Context, orb: HTMLImageElement) {
  const seams = Array.from({ length: 11 }, (_, i) => {
    const a = (i * tau) / 11 + 0.16 * Math.cos(i * 2.7);
    return Array.from({ length: 12 }, (_, j) => {
      const r = j === 11 ? 1.45 : j / 10;
      const angle = a + Math.sin(i + j * 5) * 0.093;
      return {
        x: r * 0.919 * Math.cos(angle) - 0.032,
        y: r * 0.929 * Math.sin(angle) - 0.012,
      };
    });
  });
  const parts = seams.map((line, i) => {
    const path = new Path2D();
    for (const p of [...line, ...seams[(i + 1) % 11]!.slice().reverse()])
      path.lineTo(p.x, p.y);
    path.closePath();
    return path;
  });
  return (t: number) => {
    const dt = Math.max(0, t - 8.92);
    if (dt > 2.85) return;
    const radius = 28 + 146 * ease(t, 3.36, 5.6) + 81 * ease(t, 5.6, 9.6);
    const y = 506 - 68 * ease(t, 3, 5) + 8 * Math.cos(t * 3);
    const cracks = ease(t, 5.6, 8.96);
    light(c, 800, y, radius * 2, 0.56 + cracks * 0.4);
    c.save();
    c.translate(800, y);
    c.rotate(0.16 * t);
    if (!dt) c.drawImage(orb, -radius, -radius, 2 * radius, 2 * radius);
    for (let i = 0; i < parts.length; i++) {
      const a = (tau * (i + 0.5)) / 11,
        speed = 220 + 119 * Math.cos(i * 3.3);
      const line = seams[i];
      const length = ease(t, 5.63 + (i % 4) * 0.61, 6.48 + (i % 4) * 0.78) * 10;
      if (!length) continue;
      c.save();
      if (dt) {
        c.globalAlpha *= 1 - ease(dt, 0.1, 2.82);
        const drift = dt * speed * (1 + dt * 0.59);
        c.translate(Math.cos(a) * drift, Math.sin(a) * drift);
        c.rotate(dt * Math.sin(i * 4) * 0.57);
      }
      c.scale(radius, radius);
      if (dt) {
        c.save();
        c.clip(parts[i]);
        c.drawImage(orb, -1, -1, 2, 2);
        c.restore();
      }
      c.beginPath();
      for (let j = 0; j <= length; j++) c.lineTo(line[j].x, line[j].y);
      c.strokeStyle = "#fff2ae";
      c.lineWidth = 0.004 + cracks * 0.018;
      c.stroke();
      c.strokeStyle = "#ffa9365e";
      c.lineWidth = 0.04 * cracks;
      c.stroke();
      c.restore();
    }
    c.restore();
    light(
      c,
      800,
      y,
      140 + 440 * cracks,
      cracks * 0.65 * (1 - ease(dt, 0.15, 1.53)),
    );
  };
}

function thoughts(c: Context, t: number) {
  for (const side of [-1, 1]) {
    const p = ease(t, side === 1 ? 15.5 : 15.88, 22.8),
      fade = 1 - ease(t, 22, 24.8);
    if (p <= 0 || !fade) continue;
    const point = (v: number) => ({
      x: 800 + side * (476 * Math.sin(v * 2.31) + 80 * Math.sin(v * 7.43)),
      y: 337 + 300 * Math.sin(v * 4.3) + 62 * Math.sin(v * 7.24) + v * 65,
    });
    const head = point(p);
    c.save();
    c.globalAlpha = fade;
    c.globalCompositeOperation = "lighter";
    for (let n = 0; n < 4; n++) {
      c.beginPath();
      for (let i = 0; i <= 54; i++) {
        const v = Math.max(0, p - (1 - i / 54) * 0.42);
        const pos = point(v);
        c.lineTo(
          pos.x,
          pos.y + n * Math.sin(v * 27 + t) * 6 * Math.sin((i * Math.PI) / 54),
        );
      }
      const tail = point(Math.max(0, p - 0.42));
      const glow = c.createLinearGradient(tail.x, tail.y, head.x, head.y);
      glow.addColorStop(0, "#ffbf5800");
      glow.addColorStop(1, n ? "#ffbe4d6b" : "#fff6d8");
      c.strokeStyle = glow;
      c.lineWidth = n ? 1.5 : 4;
      c.stroke();
    }
    light(c, head.x, head.y, 111, 1);
    c.restore();
  }
}

export async function awakening(
  c: Context,
  cloud: HTMLImageElement,
  wall: HTMLImageElement,
  gender: string,
) {
  const [storm, clear, bolt, hero, soul, orb, valley, flight] = await Promise.all([
    layer("nascent-tribulation/tribulation-platform-v1"),
    layer("nascent-tribulation/tribulation-cleared-v1"),
    layer("nascent-tribulation/lightning-strike-v1"),
    layer(
      gender === "male"
        ? "hero-life/golden-meditate"
        : "characters/hero-female-meditate",
    ),
    layer("soul"),
    layer("orb"),
    layer("valley"),
    gender === "male" ? flightProfile(3) : undefined,
  ]);
  const drawCore = breakCore(c, orb);
  return (t: number) => {
    const inner = ease(t, 3.2, 4.76),
      horizon = ease(t, 16.6, 18.9);
    if (inner < 1) {
      const z = 1.05 + 0.2 * t + 1.26 * inner;
      c.save();
      c.translate(800, 545);
      c.scale(z, z);
      c.translate(-800, -545);
      plate(c, storm, 1);
      c.globalAlpha = 0.56 * ease(t, 0.48, 4);
      plate(c, clear, 1);
      c.globalAlpha = 1 - ease(t, 0, 1.8);
      c.globalCompositeOperation = "lighter";
      c.drawImage(bolt, 518, -420, 564, 1128);
      c.globalCompositeOperation = "source-over";
      c.strokeStyle = "#cdeaff";
      c.lineWidth = 2;
      for (let i = 1; i <= 3; i++) {
        const r = i * 44 + 230 * t;
        c.beginPath();
        c.ellipse(800, 633, r, 0.18 * r, 0, 0, tau);
        c.stroke();
      }
      c.globalAlpha = 1;
      c.fillStyle = "#0a121b9e";
      c.beginPath();
      c.ellipse(800, 633, 134, 20, 0, 0, tau);
      c.fill();
      const w = gender === "male" ? 330 : 204;
      c.drawImage(
        hero,
        800 - w / 2,
        (gender === "male" ? 634 : 652) - (w * hero.height) / hero.width,
        w,
        (w * hero.height) / hero.width,
      );
      light(c, 800, 540, 87 + 220 * inner, 0.26 + 0.7 * ease(t, 1.4, 3.7));
      mist(c, cloud, 1230 - 258 * t, 685, 1320, 0.36);
      c.restore();
    }
    if (inner > 0 && horizon < 1) {
      c.save();
      c.globalAlpha = inner;
      plate(c, wall, 1.92 - 0.047 * t, 800, 415);
      c.fillStyle = "#071527b9";
      c.fillRect(0, 0, 1600, 900);
      for (let i = 0; i < 100; i++) {
        const a = i * 4.77 + t * (0.3 + 0.23 * Math.cos(i)),
          r = 81 + ((i * 67 + t * 46) % 956);
        c.globalAlpha = inner * Math.sin(i + t) ** 2;
        c.fillStyle = "#ffdf9e";
        c.fillRect(
          800 + Math.cos(a) * r,
          437 + Math.sin(a) * r * 0.7,
          2 + (i % 4),
          2 + (i % 4),
        );
      }
      c.globalAlpha = inner;
      drawCore(t);
      c.restore();
    }
    if (horizon > 0) {
      c.save();
      c.globalAlpha = horizon;
      plate(c, valley, 1.53 - 0.51 * ease(t, 16, 25), 830, 320);
      mist(c, cloud, 1190 + (t - 17) * 47, 335, 950, 0.38);
      if (flight) {
        // Let the two threads of consciousness cross the mountains before
        // pulling back to reveal the newly awakened traveller.
        const reveal = ease(t, 20.6, 23.1);
        if (reveal > 0) {
          const pull = ease(t, 20.6, 25);
          c.save();
          c.globalAlpha *= reveal;
          const x = 182 + 226 * pull, y = 502 - 68 * pull;
          light(c, x, y, 420, .45);
          flight(c, x, y, 561 - 182 * pull);
          c.restore();
        }
      }
      mist(c, cloud, 667 - (t - 17) * 84, 627, 980, 0.4);
      c.restore();
    }
    if (t >= 8.92 && horizon < 1) {
      const birth = ease(t, 8.92, 11.9),
        y = 455 - 125 * birth + 9 * Math.sin(t * 2);
      const h = 47 + 318 * birth + 118 * ease(t, 12, 15.3) - 322 * horizon;
      c.save();
      c.globalAlpha = 1 - horizon;
      light(c, 800, y, h * 1.19, 0.6);
      pose(c, soul, 800, y, h, t >= 14.14);
      light(
        c,
        800,
        y - h * 0.22,
        222,
        0.56 * Math.exp(-((t - 14.14) ** 2) * 24),
      );
      c.restore();
      light(c, 800, 429, 676, 0.91 * (1 - ease(t, 9, 10.4)));
    }
    thoughts(c, t);
    if (inner > 0) {
      const peak = ease(t, 15, 17.6) * (1 - ease(t, 17.6, 20.5));
      for (const s of [-1, 1])
        mist(
          c,
          cloud,
          800 + s * (700 + 117 * Math.sin(t * 0.7) - 494 * peak),
          889 - 386 * peak,
          1740,
          inner * (0.51 + 0.42 * peak),
        );
    }
  };
}
