import { ease, load, pulse, surface, type Layers } from "./layers";

export async function foundation(stage: Layers, actor: HTMLImageElement, gender: "male" | "female") {
  const [room, ridge, jade, robed] = await Promise.all([
    load("chamber"), load("ridge"), load("jade"),
    gender === "male" ? load("hero-life/foundation-meditate") : undefined,
  ]);
  const { c, zoom, glow, dust, spiral, bank, sitter } = stage;

  function valley(t: number, gathering: boolean) {
    c.save();
    zoom(gathering ? 1.64 - .1 * (t - 4) : 1.02 + .019 * (t - 13), 1090, 351);
    c.drawImage(ridge, 0, 0, 1600, 900);
    bank(382 + 24 * t, 387, 1010, 277, .4);
    bank(1980 - 39 * t, 653, 1260, 440, .49);
    glow(784, 100, 380, .5);
    if (gathering) {
      const coil = ease(t, 4, 7.6);
      c.fillStyle = "rgba(3,36,47," + coil * .44 + ")";
      c.fillRect(0, 0, 1600, 900);
      const width = 1020 - 840 * ease(t, 5.7, 7.8);
      for (const front of [false, true]) spiral(t, front, 1091, 305, width, -.19, 1);
      glow(1091, 305, 180 + 290 * coil, coil);
    }
    c.restore();
    bank(1800 - t * 83, 878, 2210, 486, .6);
  }

  function threshold(t: number) {
    const slide = ease(t, 13.2, 16.6);
    valley(t, false);
    if (slide < 1) {
      c.save();
      // Push through the carved door leaves. Only their source pixels slide;
      // the jambs and threshold stay fixed in the chamber.
      zoom(1.04 + 1.72 * ease(t, 12.6, 16.2), 800, 243);
      const gap = 354 * slide;
      c.beginPath();
      c.rect(450, 0, 700, 562);
      c.rect(0, 0, 1600, 900);
      c.clip("evenodd");
      c.drawImage(room, 0, 0, 1600, 900);
      c.restore();
      c.save();
      zoom(1.04 + 1.72 * ease(t, 12.6, 16.2), 800, 243);
      c.beginPath();
      c.rect(449, 0, 702, 563);
      c.clip();
      for (const side of [-1, 1]) {
        c.save();
        c.translate(gap * side, 0);
        c.beginPath();
        c.rect(side < 0 ? 0 : 800, 0, 800, 563);
        c.clip();
        c.drawImage(room, 0, 0, 1600, 900);
        glow(800, 264, 45, .92 * pulse(t, 14, 1.2), 750);
        c.restore();
      }
      c.restore();
    }
    glow(800, 366, 870, .7 * pulse(t, 14.8, 1.64));
    dust(t, t * 19, .42);
  }

  function shot(t: number, index: number) {
    if (index === 0 || index === 2) {
      const gathering = index === 2;
      const lift = ease(t, 7.7, 10.7);
      const y = 720 - lift * 154;
      c.save();
      zoom(gathering ? 1.23 - .215 * ease(t, 7.6, 12.7) : 1.02 + .065 * t);
      c.drawImage(room, 0, 0, 1600, 900);
      const air = ease(t, 1.5, 4);
      bank(650 + t * 31, y + 50, 1890, 296, .47 * air);
      glow(800, y - 101, 484, .64 * air);
      const width = 720 - lift * 161;
      spiral(t, false, 800, y - 84, width, -.11, air);
      if (gathering) {
        const w = 455 + 405 * lift;
        c.save();
        c.globalAlpha = ease(t, 8.1, 10.7);
        c.drawImage(jade, 800 - w / 2, y - w * .086, w, w / 3);
        c.restore();
        glow(800, y + 38, 669, pulse(t, 10.7, .84), 129);
      }
      // Change the costume at the peak of the lotus light, anchored on the
      // same seat. Seeking across this beat must not replay a transition.
      const formed = t >= 10.7 && robed;
      sitter(formed || actor, y + (robed ? 35 * lift : 0), formed ? 410 : 384);
      if (robed) glow(800, y - 125, 377, pulse(t, 10.7, .5), 430);
      spiral(t, true, 800, y - 84, width, -.11, air);
      dust(t, air * 88 + t * 8, .78);
      c.restore();
    } else if (index === 1) valley(t, true);
    else threshold(t);
  }

  // Blend complete shots, including their additive light. Both are evaluated
  // at the requested time so seeking never picks up a stale frame.
  const cuts = [
    { time: 4, duration: .54, x: 1080, y: 305, light: .15 },
    { time: 7.6, duration: .40, x: 800, y: 535, light: .26 },
    { time: 12.7, duration: .62, x: 800, y: 330, light: .12 },
  ];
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
    for (const { time, duration, x, y, light } of cuts) {
      const veil = pulse(t, time, duration);
      if (!veil) continue;
      bank(800 + (t - time) * 480, y + 140, 2090, 550, veil * .31);
      glow(x, y, 480, veil * light, 310);
    }
  };
}
