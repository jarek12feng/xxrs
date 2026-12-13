import { ease, load, pulse, type Layers } from "../realm-cinema/layers";

export async function well({ c, glow, zoom, bank, dust }: Layers) {
  const [gate, stone, chamber] = await Promise.all([
    load("oath-cinema/gate"), load("characters/golem"), load("foundation-journey/well-echo-chamber"),
  ]);

  function ripple(x: number, y: number, age: number, size: number) {
    if (age < 0 || age >= 1) return;
    c.save();
    c.strokeStyle = "#d8fff5";
    c.globalAlpha = .55 * (1 - age);
    c.lineWidth = 1.8;
    c.beginPath();
    c.ellipse(x, y, age * size, age * size * .105, 0, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }

  function chamberView(t: number) {
    c.save();
    zoom(1 + .21 * ease(t, 6, 9) + .13 * ease(t, 9, 13), 760, 385);
    c.drawImage(chamber, 0, 0, 1600, 900);
    glow(1299, 250, 88 + 11 * Math.sin(t * 17), .46);
    for (let i = 0; i < 3; i++) {
      ripple(866, 582, (t * .46 + i / 3) % 1, 183);
    }
    // Trace the hand-cut channels in the plate's native coordinates.
    // Let the moving light catch on the ridges, leaving a faint wet glint.
    c.save();
    c.scale(1600 / 1672, 900 / 941);
    c.globalCompositeOperation = "lighter";
    c.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const progress = ease(t, 8.35 + i * .39, 10.52 + i * .39);
      if (progress <= 0) continue;
      const x = 195 + 1190 * progress;
      const light = c.createLinearGradient(x - 260, 0, x + 26, 0);
      light.addColorStop(0, "#9ebbaa26");
      light.addColorStop(.62, "#97c8bc5c");
      light.addColorStop(.89, i === 1 ? "#ffda8aca" : "#a7efe4cb");
      light.addColorStop(1, "#73978000");
      const h = 20 * i;
      c.beginPath();
      c.moveTo(226, 401 + h);
      c.bezierCurveTo(345, 350 + h, 363, 498 + h, 540, 425 + h);
      c.bezierCurveTo(712, 354 + h, 728, 512 + h * .5, 888, 499 + h * .37);
      c.bezierCurveTo(1005, 465 + h * .4, 977, 431 + h * .5, 1084, 423 + h * .6);
      c.bezierCurveTo(1164, 403 + h, 1152, 344 + h, 1290, 375 + h);
      c.strokeStyle = light;
      c.setLineDash([48, 2, 19, 5, 86, 1, 28, 3]);
      for (const width of [27, 8, 1.8]) {
        c.lineWidth = width;
        c.globalAlpha = 1.24 / width;
        c.stroke();
      }
      glow(x, 614 + 5 * i, 134, .21 * Math.sin(Math.PI * progress), 5);
    }
    c.restore();
    bank(290 + 50 * t, 608, 1400, 166, .24);
    c.restore();
  }

  function guardian(t: number) {
    // Keep the feet out of frame. Weight shifts before each heavy step.
    const walk = ease(t, .48, 1.54) + ease(t, 1.55, 2.62);
    c.save();
    c.translate(628 - 640 * walk, 78 + 28 * Math.cos(Math.PI * walk * 2));
    c.rotate(-.044 * Math.sin(walk * Math.PI));
    c.drawImage(stone, -395, -43, 790, 1185);
    glow(131, 265, 155, .86 * (1 - ease(t, .13, 1.34)));
    c.restore();
  }

  function doorway(t: number) {
    const opening = ease(t, 5.1, 7.86);
    if (opening) chamberView(t);
    c.save();
    zoom(t < 2.7 ? 1.13 - .04 * t :
      1.88 - .86 * ease(t, 3.4, 5.69) + 2.07 * ease(t, 6.22, 9.24), 806, 402);
    if (!opening) {
      c.drawImage(gate, 0, 0, 1600, 900);
      // The tide dial rotates half a turn. Its split realigns with the seam.
      if (t >= 2.7) {
        c.save();
        c.translate(806, 401);
        c.beginPath();
        c.arc(0, 0, 250, 0, Math.PI * 2);
        c.clip();
        c.rotate(Math.PI * (ease(t, 2.73, 4.98) - 1));
        c.drawImage(gate, -806, -401, 1600, 900);
        c.restore();
        for (let i = 0; i < 3; i++) {
          const a = Math.PI * ease(t, 2.73, 4.98) + i * 2.094;
          glow(806 + 248 * Math.cos(a), 401 + 248 * Math.sin(a), 109, pulse(t, 4, 1.26));
        }
      }
    } else {
      // Clip the leaves to the tapered lintel so the masonry remains fixed.
      const gap = opening * 374;
      c.save();
      c.beginPath();
      c.rect(0, 0, 1600, 900);
      c.moveTo(499, 103);
      c.lineTo(1102, 103);
      c.lineTo(1170, 756);
      c.lineTo(440, 756);
      c.closePath();
      c.clip("evenodd");
      c.drawImage(gate, 0, 0, 1600, 900);
      c.restore();
      for (const side of [-1, 1]) {
        c.save();
        c.beginPath();
        c.moveTo(806, 103);
        c.lineTo(side < 0 ? 499 : 1102, 103);
        c.lineTo(side < 0 ? 440 : 1170, 756);
        c.lineTo(806, 756);
        c.clip();
        c.translate(side * gap, 0);
        c.beginPath();
        c.rect(side < 0 ? 0 : 806, 0, 806, 760);
        c.clip();
        c.drawImage(gate, 0, 0, 1600, 900);
        glow(806, 405, 91, .8, 720);
        c.restore();
      }
    }
    glow(806, 400, 16 + 478 * opening, .88 * pulse(t, 5.44, 1), 625);
    glow(806, 785, 77 + 407 * opening, opening * .81, 139);
    for (const x of [185, 1410]) {
      for (let i = 0; i < 30; i++) {
        const y = (i * 193 + t * (324 + i * 12)) % 758;
        glow(x + 50 * Math.sin(i * 7.21) + (x < 800 ? 1 : -1) * (758 - y) * .126, y, 2.6, .68, 16);
      }
      ripple(x, 761, (t * .91) % 1, 191);
      ripple(x, 761, (t * .91 + .5) % 1, 191);
    }
    if (t < 2.7) guardian(t);
    c.restore();
  }

  return (t: number) => {
    if (t < 8.6) doorway(t);
    else chamberView(t);
    bank(300 + 74 * t, 856, 2400, 280, .34);
    dust(t, 8 * t, .56);
  };
}
