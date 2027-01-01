import { ease, load, pulse } from "../realm-cinema/layers";

type Brush = CanvasRenderingContext2D;

// The fingertip on the first plate touches the pool at (1070, 782).
function water(c: Brush, t: number) {
  for (const onset of [1.52, 1.72, 2.02]) {
    const u = t - onset;
    if (u <= 0 || u > 1.7) continue;
    const radius = 200 * Math.sqrt(u);
    c.save();
    c.globalAlpha = .76 * (1 - ease(u, 0, 1.7));
    c.lineWidth = 2;
    for (const side of [1, -1]) {
      c.beginPath();
      c.ellipse(1070, 782 + side * 2, radius, radius * .175, 0, -.1, Math.PI + .18);
      c.strokeStyle = side > 0 ? "#523e34" : "#fff6dc";
      c.stroke();
    }
    c.restore();
  }
}

// Wind carries pear petals down across the cut, then lifts the autumn leaves.
function leaves(c: Brush, t: number) {
  for (let i = 0; i < 22; i++) {
    const start = (i * 2.73) % 6 - 1;
    const elapsed = t - start;
    if (elapsed <= 0 || elapsed > 5) continue;
    const autumn = start > 2.15;
    const phase = elapsed * 2.7 + i * 4;
    const x = (i * 647) % 1700 - 127 * elapsed + 50 * Math.sin(phase);
    const y = 122 * elapsed + 11 * elapsed ** 2 - 20 + 28 * Math.cos(phase);
    if (x < 0 || y > 930) continue;
    const size = 5 + (i * 11) % 13;
    c.save();
    c.translate(x, y);
    c.rotate(phase * .64);
    c.scale(size, size * Math.cos(phase));
    c.globalAlpha = .86 * ease(elapsed, 0, .24) * (1 - ease(elapsed, 4.1, 5));
    c.fillStyle = autumn ? "#ffcc63" : "#fff2df";
    c.beginPath();
    c.moveTo(0, .8);
    c.bezierCurveTo(-.9, .1, -.68, -.74, 0, -.48);
    c.bezierCurveTo(.65, -.94, .9, .11, 0, .8);
    c.fill();
    c.restore();
  }
}

export async function prepareComingOfAge(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d", { alpha: false });
  if (!c) throw new Error("Missing cinema canvas");
  const [spring, autumn] = await Promise.all([
    load("coming-of-age/spring"), load("coming-of-age/autumn"),
  ]);
  const sun = c.createRadialGradient(1070, 782, 0, 1070, 782, 1450);
  sun.addColorStop(0, "#fffdec");
  sun.addColorStop(.43, "#ffe7b3");
  sun.addColorStop(1, "#fff6df80");
  return (t: number) => {
    const cut = 3.04;
    const grown = t >= cut;
    const push = grown ? .09 * (1 - ease(t, cut, 7.2)) : .082 * ease(t, 0, cut);
    c.save();
    c.translate(-push * 900, -push * (grown ? 235 : 540));
    c.scale(1 + push, 1 + push);
    c.drawImage(grown ? autumn : spring, 0, 0, 1600, 900);
    if (!grown) water(c, t);
    c.restore();

    leaves(c, t);
    c.save();
    c.globalAlpha = pulse(t, cut, .86);
    c.fillStyle = sun;
    c.fillRect(0, 0, 1600, 900);
    c.restore();

    c.save();
    c.globalAlpha = ease(t, 3.88, 4.92);
    c.font = '52px "Songti SC", "SimSun", serif';
    c.shadowColor = "#132729";
    c.shadowBlur = 6;
    c.shadowOffsetY = 2;
    c.fillStyle = "#fff5d6";
    // Keep the whole inscription on the shaded ridge as the camera pulls back.
    for (const [line, glyph] of Array.from("十八岁").entries()) c.fillText(glyph, 1105, 392 + line * 65);
    c.restore();
  };
}
