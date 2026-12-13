// Original non-looping scores. Optional arguments select pieces, e.g. gate stay teach ascend.
import { spawnSync } from "node:child_process";
import { journeyScores } from "./journey-scores.mjs";

const pieces = {
  ...journeyScores,
  foundation: {
    length: 18, root: 50, peak: 10.7,
    winds: [[13.24, 1.5, 7], [14.62, 1.4, 9], [15.86, 2.09, 12]],
    strings: [[.4, 0], [1.55, 7], [3, 12], [4, 14], [6, 7], [7.45, 12], [8.7, 16], [9.55, 19], [10.1, 24], [11.7, 19], [13.3, 12], [14.7, 14], [16.05, 19]],
    swells: [[0, 7, -12], [3.5, 8, -5], [7.5, 5, 0], [10.7, 7.2, -12]],
  },
  golden: {
    length: 20, root: 45, peak: 11.1,
    strings: [[.2, 12], [2.1, 19], [2.31, 24], [3.5, 7], [4.9, 0], [6.2, 7], [7.55, 10], [8.6, 12], [9.35, 15], [9.83, 19], [10.14, 22], [10.32, 24], [12.3, 19], [13.7, 24], [14, 31], [16.4, 22], [17.2, 19], [18, 12]],
    swells: [[0, 6, 0], [3.2, 7, -5], [6.5, 5, 3], [10.8, 6, -12], [13.7, 6, 0]],
  },
  wall: {
    length: 15, root: 48, peak: 9,
    strings: [[0, 0], [.95, 7], [2.2, 12], [3.22, 0], [3.71, 7], [4.18, 12], [4.67, 14], [5.16, 7], [6, 12], [6.53, 16], [7.15, 19], [7.7, 21], [8.16, 26], [9, 24], [10.44, 19], [11.22, 16], [12.5, 14], [13.3, 12]],
    swells: [[0, 5, -12], [2.3, 7, -5], [5, 4, 2], [8.5, 6, 0], [9, 6, -12]],
  },
  nascent: {
    length: 25, root: 50, peak: 9,
    winds: [[9.4, 2.75, 16], [11.9, 2.48, 19], [14.22, 3.22, 21], [17.8, 2.6, 19], [20.22, 1.7, 16], [21.66, 3.26, 14]],
    strings: [[.1, -12], [4.48, 0], [5.8, 7], [7.3, 12], [8.58, 19], [9.1, 24], [10.8, 21], [12, 19], [13.31, 14], [14.6, 12], [15.96, 19], [16.13, 26], [18, 0], [19.21, 7], [20.5, 12], [21.7, 14], [23, 19]],
    swells: [[0, 3.6, -17], [4.6, 4.3, -12], [8.5, 7.3, 0], [12.6, 6, 7], [16.3, 8.6, -12], [18, 6.8, 0]],
  },
};

const rate = 44100;
const tau = Math.PI * 2;
function render(name, { length, root, peak, strings, swells, winds = [] }) {
  const mix = new Float32Array(rate * 2 * length);
  function voice(at, duration, pitch, pan, gain, sample) {
    const offset = Math.round(at * rate);
    const speed = tau * 440 * 2 ** ((root + pitch - 69) / 12);
    for (let j = 0; j < duration * rate && offset + j < mix.length / 2; j++) {
      const t = j / rate;
      const v = sample(t, t * speed) * gain * Math.min(1, (duration - t) * 5);
      mix[(offset + j) * 2] += v * (1 - pan);
      mix[(offset + j) * 2 + 1] += v * (1 + pan);
    }
  }
  const pluck = (t, p) => Math.min(1, t * 100) * Math.exp(-1.65 * t) *
    (Math.sin(p + .12 * Math.sin(t * 28)) + .42 * Math.sin(2.003 * p) * Math.exp(-2 * t)
      + .29 * Math.sin(3.008 * p) * Math.exp(-4 * t) + .13 * Math.sin(5.02 * p) * Math.exp(-6 * t));
  // Keep the shared melodic line but give each threshold a distinct response.
  const lowString = (t, p) => {
    const phase = p + 1.9 * (1 - Math.exp(-7 * t)) + .18 * Math.sin(t * 25);
    return Math.min(1, t * 32) * Math.exp(-.95 * t) *
      (Math.sin(phase) + .43 * Math.sin(phase * 2.01) + .24 * Math.sin(phase * 4.02) * Math.exp(-3 * t));
  };
  const drum = (t, p) => Math.min(1, t * 220) * Math.exp(-6 * t) *
    (Math.sin(p + 3.8 * (1 - Math.exp(-24 * t))) + .31 * Math.sin(1.56 * p) * Math.exp(-5 * t));
  if (name === "foundation") {
    for (const [at, pitch] of [[.32,-12], [3.96,-5], [7.56,0], [10.7,-12], [13.2,-5]]) {
      voice(at, 3.6, pitch, -.24, .16, lowString);
      voice(at + .36, 3.1, pitch, .57, .042, lowString);
    }
  }
  if (name === "golden") {
    // Shorten the intervals with the vortex, then leave space before ignition.
    for (const at of [3.5, 4.9, 6.2, 7.55, 8.6, 9.35, 9.83, 10.14, 10.32, 11.1, 13.7]) {
      voice(at, 1.1, -7, 0, at === 11.1 ? .27 : .17, drum);
    }
  }
  if (name === "nascent") {
    // The answering voices separate as the two thoughts reach the valley.
    for (const [at, pitch] of [[16,19], [17.2,21], [18.45,24], [20.5,19], [21.7,14]]) {
      for (const side of [-1, 1]) voice(at + side * .083, 3.1, pitch + side * .066, side * .74, .047,
        (t,p) => Math.sin(Math.PI*t/3.1) ** 2 * (Math.sin(p) + .22 * Math.sin(p*2.003)));
    }
  }
  for (const [t, pitch] of strings) {
    voice(t, 3, pitch, -.2, .19, pluck);
    voice(t + .214, 3, pitch + .025, .5, .06, pluck);
  }
  for (const [at, duration, pitch] of winds) {
    voice(at, duration, pitch, .21, .106, (t, p) => {
      const breath = Math.sin(Math.PI * t / duration) ** .72;
      const phase = p + .16 * Math.sin(31 * t) * breath + 1.2 * Math.exp(-9*t);
      return breath * (Math.sin(phase) + .23 * Math.sin(2*phase) + .09 * Math.sin(3*phase));
    });
  }
  for (const [at, duration, pitch] of swells) {
    for (const [interval, pan, gain] of [[0, -.15, .118], [7.02, .32, .061], [12, -.38, .043]]) {
      voice(at, duration, pitch + interval, pan, gain, (t, p) =>
        Math.sin(Math.PI * t / duration) ** 2 * (Math.sin(p + .16 * Math.sin(22 * t)) + .19 * Math.sin(p * 2.002)));
    }
  }
  voice(peak, 6, name === "golden" ? 0 : 12, .05, .14, (t, p) =>
    Math.min(1, t * 85) * Math.exp(-.8 * t) *
      (Math.sin(p) + .58 * Math.sin(p * 1.004) + .24 * Math.sin(p * 2.718) * Math.exp(-t)));
  if (name === "nascent") voice(0, 3, -19, .05, .17, (t, p) =>
    Math.min(1, 30 * t) * Math.exp(-1.3 * t) * Math.sin(p + 5 * Math.sin(p * .46) + 2 * Math.sin(p * .98)));
  for (let i = 0; i < mix.length; i++) {
    const seconds = i / (2 * rate);
    const rest = name === "golden" ? .76 * Math.exp(-(((seconds - 10.96) / .19) ** 2))
      : name === "nascent" ? .86 * Math.exp(-(((seconds - 3.75) / .77) ** 2)) : 0;
    mix[i] = Math.tanh(1.27 * mix[i]) * (1 - rest) * Math.min(1, length - seconds);
  }
  const result = spawnSync(process.env.FFMPEG || "ffmpeg", [
    "-y", "-loglevel", "error", "-f", "f32le", "-ar", String(rate), "-ac", "2", "-i", "-",
    "-c:a", "libvorbis", "-q:a", "5", `public/audio/original-v1/cinema-${name}.ogg`,
  ], { input: Buffer.from(mix.buffer), stdio: ["pipe", "inherit", "inherit"] });
  if (result.status !== 0) throw result.error ?? Error("Vorbis encoding failed");
}
for (const name of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(pieces)) render(name, pieces[name]);
