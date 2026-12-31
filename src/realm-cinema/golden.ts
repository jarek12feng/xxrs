import { dissolve, ease, pulse, surface, load, type Layers } from "./layers";
import { flightProfile } from "../horizon-cinema/flight";

export async function golden(stage: Layers, actor: HTMLImageElement, gender: "male" | "female") {
  const [[wick, storm, chamber, sun, wall], flight] = await Promise.all([
    Promise.all(["wick", "storm", "chamber", "sun", "wall"].map(load)),
    gender === "male" ? flightProfile(2) : undefined,
  ]);
  const { c, bank, dust, glow, sitter, spiral, zoom } = stage;
  // Feather a separate inner eye, turning faster than the outer thunderheads.
  const eye = surface(812, 812);
  eye.drawImage(storm, -394, -14, 1600, 900);
  eye.globalCompositeOperation = "destination-in";
  const mask = eye.createRadialGradient(406, 406, 186, 406, 406, 406);
  mask.addColorStop(0, "#fff");
  mask.addColorStop(1, "#ffffff00");
  eye.fillStyle = mask;
  eye.fillRect(0, 0, 812, 812);

  function flame(t: number) {
    c.save();
    zoom(1 + .095 * t, 492, 373);
    c.drawImage(wick, 0, 0, 1600, 900);
    // The wick tip is fixed in the painting. The flame bends progressively
    // with height, keeping a small hot core steady even in the gust.
    c.translate(450, 381);
    const wind = ease(t, 1.8, 2.7);
    const flicker = Math.sin(t * 9) + .48 * Math.sin(t * 21);
    const tip = wind * 149 + Math.sin(t * 7) * 10 + flicker * 6;
    const height = 177 + flicker * 7 - 70 * wind;
    glow(tip * .35, -58, 350, .39 + .025 * flicker);
    glow(0, 42, 98, .24 + .04 * flicker, 37);
    // Soft overlapping light along a curved axis avoids a hard vector edge.
    for (let i = 0; i < 44; i++) {
      const u = i / 44;
      const x = tip * u ** 1.6 + Math.sin(8 * u - 10 * t) * 5 * u;
      const r = 33 * (1 - u) ** .76 * (.5 + .8 * ease(u, 0, .22));
      glow(x, -height * u, r * 1.55, .28, r * 1.8);
      glow(x, -height * u, r * .66, .42 * (1 - u), r);
    }
    glow(0, 0, 21, .85);
    c.restore();
  }
  function vortex(t: number) {
    const time = t < 10 ? t - 3.5 : t - 10;
    c.save();
    c.translate(800, 420);
    const scale = 1.27 + time * .101;
    c.scale(scale, scale);
    c.rotate((time - 2) * .06);
    c.drawImage(storm, -800, -420, 1600, 900);
    c.rotate(time * .39);
    c.drawImage(eye.canvas, -406, -406);
    c.restore();
    glow(800, 420, 470, .37 + .22 * Math.sin(t * 4));
    for (const front of [false, true]) spiral(t, front, 800, 420, 912, t * .33, .72);
  }

  function condense(t: number) {
    const gather = ease(t, 7.5, 11.1);
    c.save();
    const centre = flight ? 554 : 514;
    zoom(1.13 + gather * .88, 800, centre);
    c.drawImage(chamber, 0, 0, 1600, 900);
    c.fillStyle = "#081e34a3";
    c.fillRect(0, 0, 1600, 900);
    glow(800, 427, 520, .6);
    sitter(actor, 742, 469);
    const size = 115 * gather;
    for (const front of [false, true]) spiral(t, front, 800, centre, 770 - gather * 685, -.39, 1);
    glow(800, centre, 213, .59);
    c.drawImage(sun, 800 - size / 2, centre - size / 2, size, size);
    c.restore();
  }

  const draw = dissolve(c, [
    { time: 3.5, duration: .63 },
    { time: 7.5, duration: .51 },
    { time: 11.1, duration: .42 },
    { time: 16.4, duration: .76 },
  ], (t, index) => {
    if (index === 0) flame(t);
    else if (index === 1) vortex(t);
    else if (index === 2) condense(t);
    else if (index === 3) {
      vortex(t);
      const ignite = ease(t, 13, 13.7);
      if (ignite < 1) {
        const size = 411 + ease(t, 11.1, 13.3) * 199 - ignite * 609;
        glow(800, 420, size * .94, .78);
        c.drawImage(sun, 800 - size / 2, 420 - size / 2, size, size);
        spiral(t, true, 800, 420, size, -.23, .94);
      }
      const pierce = ease(t, 13.7, 16.4);
      glow(800, 420, 84 + 438 * pierce ** 3, ignite, 1560);
      glow(800, 420, 1300, ignite * (.82 - .67 * pierce), 23);
    } else {
      c.save();
      zoom(1.31 - .079 * (t - 16.4), 824, 248);
      c.drawImage(wall, 0, 0, 1600, 900);
      glow(828, 250, 389, .48);
      bank(1540 - (t - 16.4) * 93, 509, 1880, 318, .56);
      c.restore();
      if (flight) {
        const rise = ease(t, 16.4, 19.7);
        const x = 365 + 160 * rise;
        const y = 617 - 197 * rise;
        glow(x, y, 370, .48);
        flight(c, x, y, 480 - 95 * rise);
      }
      bank(200 + (t - 16.4) * 120, 852, 1850, 446, .54);
    }
  });
  return (t: number) => {
    draw(t);
    dust(t, t * 22, .32 + .39 * ease(t, 2.87, 3.5));
    // Follow the flame into the eye, then the core out through the cloud.
    glow(620, 307, 620, .32 * pulse(t, 3.2, .54));
    glow(800, 472, 520, .25 * pulse(t, 7.25, .49));
    glow(800, 458, 716, .44 * pulse(t, 10.9, .48));
    glow(800, 420, 1150, .55 * pulse(t, 13.7, .5));
    glow(825, 288, 825, .31 * pulse(t, 16.05, .76));
  };
}
