// Offline arrangement of the existing 38.4-second loop. The WAV remains the dry master.
import { spawnSync } from "node:child_process";

const ffmpeg = process.env.FFMPEG || "ffmpeg";
const rate = 44100;
const source = spawnSync(ffmpeg, [
  "-v", "error", "-i", "audio-masters/original-v1/trial.wav",
  "-ar", String(rate), "-ac", "2", "-f", "f32le", "-",
], { maxBuffer: 16 * 1024 * 1024 });
if (source.status !== 0) throw source.error ?? Error(source.stderr.toString());
const loop = new Float32Array(source.stdout.buffer, source.stdout.byteOffset, source.stdout.length / 4);
const step = .3 * rate;
const phrase = 16 * step;
if (loop.length !== 8 * phrase * 2) throw Error("Unexpected trial master length");

// Eight phrases. Pull back after the first exchange, build into the reply,
// then leave the last beats open. Use the same level at both sides of the seam.
const dynamics = [.94, .91, .75, .63, .76, .97, 1, .84];
for (let i = 0; i < loop.length / 2; i++) {
  const bar = Math.floor(i / phrase);
  const fade = .5 - .5 * Math.cos(Math.PI * (i % phrase) / phrase);
  const gain = dynamics[bar] * (1 - fade) + dynamics[(bar + 1) % 8] * fade;
  loop[i * 2] *= gain;
  loop[i * 2 + 1] *= gain;
}

// A short head strike and two detuned shell modes. Wrap the decay into the
// next pass instead of truncating it or fading the entire track to silence.
function hit(start, hz, gain, pan, rim = false) {
  const offset = Math.round(start * step);
  const duration = rim ? .31 : 1.25;
  for (let j = 0; j < duration * rate; j++) {
    const t = j / rate;
    const p = Math.PI * 2 * hz * t;
    const body = Math.sin(p + (rim ? .8 : 4) * (1 - Math.exp(-32 * t)));
    const skin = .44 * Math.sin(1.59 * p) + .24 * Math.sin(2.13 * p);
    const attack = Math.sin(5.13 * p + 1.3 * Math.sin(3.37 * p)) * Math.exp(-100 * t);
    const v = gain * Math.min(1, t * 600, (duration - t) * 30) *
      ((body + skin * Math.exp(-6 * t)) * Math.exp(-(rim ? 24 : 5.4) * t) + .34 * attack);
    const k = ((offset + j) * 2) % loop.length;
    loop[k] += v * (1 - pan);
    loop[k + 1] += v * (1 + pan);
  }
}
const rhythms = [
  [0, 3, 6, 8, 12], [0, 3, 6, 9, 12, 14],
  [0, 6, 12], [0, 8],
  [0, 3, 6, 8, 11, 14], [0, 3, 6, 8, 9, 12, 14, 15],
  [0, 3, 6, 8, 11, 12, 14], [0, 3, 6, 8, 12],
];
for (const [bar, hits] of rhythms.entries()) {
  const base = [73.42, 73.42, 55, 65.41][bar % 4];
  for (const at of hits) {
    const heavy = at % 8 === 0;
    hit(bar * 16 + at, base * (heavy ? 1 : 1.5), dynamics[bar] * (heavy ? .19 : .098), heavy ? -.06 : .26);
  }
  if ([1, 4, 5, 6].includes(bar)) {
    for (const at of [4.5, 10.5, 13.5]) hit(bar * 16 + at, base * 4, .032, -.45, true);
  }
}
const result = spawnSync(ffmpeg, [
  "-y", "-v", "error", "-f", "f32le", "-ar", String(rate), "-ac", "2", "-i", "-",
  "-c:a", "libvorbis", "-q:a", "5", "public/audio/original-v1/trial.ogg",
], { input: Buffer.from(loop.buffer, loop.byteOffset, loop.byteLength), stdio: ["pipe", "inherit", "inherit"] });
if (result.status !== 0) throw result.error ?? Error("Trial encoding failed");
