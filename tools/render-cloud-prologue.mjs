// Original score for 云门一瞥. Run with Node and ffmpeg (Vorbis) from the project root.
import { spawnSync } from "node:child_process";
const rate = 44100;
const stereo = new Float32Array(25 * rate * 2);
const tau = 2 * Math.PI;

function voice(at, seconds, hz, volume, pan, timbre) {
  const offset = Math.round(rate * at);
  const length = Math.round(seconds * rate);
  for (let i = 0; i < length && i + offset < stereo.length / 2; i++) {
    const t = i / rate;
    const amplitude = volume * Math.min(1, (seconds - t) * 4) * timbre(t, t * tau * hz);
    const index = (offset + i) * 2;
    stereo[index] += amplitude * (1 - pan);
    stereo[index + 1] += amplitude * (1 + pan);
  }
}
const pluck = (t, p) => Math.min(1, t * 145) * Math.exp(-1.36 * t) * (
  Math.sin(p + .3 * Math.sin(26 * t) * Math.min(1, t)) +
  .46 * Math.sin(p * 2.002) * Math.exp(-2 * t) +
  .23 * Math.sin(p * 3.009) * Math.exp(-3 * t) +
  .16 * Math.sin(p * 5.01) * Math.exp(-7 * t));
const bell = (t, p) => Math.min(1, t * 90) * Math.exp(-.58 * t) * (
  Math.sin(p) + .6 * Math.sin(1.004 * p) + .32 * Math.sin(2.715 * p) * Math.exp(-t) +
  .22 * Math.sin(p * 4.23) * Math.exp(-2 * t));

// A low open fifth gradually lifts above the water, then leaves space for the bell.
for (const [at, duration, root] of [[0, 8, 73.416], [5, 8, 110], [9, 8.7, 146.832], [18.7, 6.1, 73.416]]) {
  for (const [ratio, pan] of [[1, -.2], [1.501, .35], [2.003, -.42]]) {
    voice(at, duration, ratio * root, .074 / ratio, pan, (t, p) =>
      Math.sin(Math.PI * t / duration) ** 2 * (Math.sin(p + .21 * Math.sin(18 * t)) + .23 * Math.sin(p * 2)));
  }
}
for (const [at, hz, strength] of [
  [1.21, 146.83, 1], [2.94, 220, .67], [4.25, 293.66, .86],
  [5.4, 329.63, .45], [6.98, 440, .78], [8.4, 220, .72],
  [9.33, 293.66, .93], [9.62, 440, .6], [10.08, 659.26, .55],
  [11.9, 587.33, .68], [13.97, 369.99, .75], [15.68, 329.63, .63],
  [16.06, 220, .35], [21.48, 293.66, .8], [22.61, 146.83, .52],
]) {
  voice(at, 4, hz, strength * .23, -.18, pluck);
  voice(at + .245, 3, hz * 1.001, strength * .067, .55, pluck);
}
voice(17.96, 7, 146.83, .23, .05, bell);
voice(18.32, 6, 293.66, .056, -.45, bell);
for (let i = 0; i < stereo.length; i++) {
  const decay = Math.min(1, (stereo.length - i) / (rate * 2));
  stereo[i] = Math.tanh(1.55 * stereo[i]) * decay;
}
const result = spawnSync(process.env.FFMPEG || "ffmpeg", [
  "-y", "-loglevel", "error", "-f", "f32le", "-ar", String(rate), "-ac", "2", "-i", "-",
  "-c:a", "libvorbis", "-q:a", "5", "public/audio/original-v1/cloud-prologue.ogg",
], { input: Buffer.from(stereo.buffer), stdio: ["pipe", "inherit", "inherit"] });
if (result.status !== 0) throw result.error ?? Error("Vorbis encoding failed");
