// Writes the two procedural ambience masters used by the road chapter.
//
// No samples are used: both loops are filtered noise with periodic modulation,
// so they repeat without a seam. They are placeholders for recorded ambience
// and are regenerated deterministically from the fixed seed below.
//
// Usage: node tools/synthesize-ambience.mjs
// Then: node tools/compress-audio.mjs
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const RATE = 32000;
const SECONDS = 24;
const FADE = 2 * RATE;
const N = SECONDS * RATE;

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}
const twoPi = Math.PI * 2;
/** Periodic in SECONDS so the loop point has no phase jump. */
const wave = (cycles, t) => Math.sin((twoPi * cycles * t) / SECONDS);

function lowpass(sample, state, cutoff) {
  const a = 1 - Math.exp((-twoPi * cutoff) / RATE);
  state.value += a * (sample - state.value);
  return state.value;
}

function wind(seed, channel) {
  const random = rng(seed + channel * 7919);
  const rumble = { value: 0 }, air = { value: 0 }, edge = { value: 0 };
  const out = new Float32Array(N + FADE);
  for (let i = 0; i < out.length; i++) {
    const t = i / RATE;
    // Leave space between gusts. Two low passes remove the steady bright
    // hiss of the old single-pole noise bed; roll off sub-bass as well.
    const gust = 0.50 + 0.25 * wave(3, t + channel * 0.6)
      + 0.17 * wave(5, t) + 0.08 * wave(9, t + channel * 0.2);
    const airNoise = lowpass(random() * 2 - 1, air, 240 + 210 * gust);
    const body = lowpass(airNoise, edge, 370 + 330 * gust);
    out[i] = (body - lowpass(body, rumble, 105)) * gust;
  }
  return out;
}

function market(seed, channel) {
  const random = rng(seed + channel * 104729);
  const murmur = { value: 0 };
  const bells = [
    [3.1, 936, 0.5],
    [7.6, 1245, 0.35],
    [12.4, 782, 0.45],
    [16.8, 1568, 0.3],
    [20.2, 1046, 0.4],
  ];
  const out = new Float32Array(N + FADE);
  for (let i = 0; i < out.length; i++) {
    const t = i / RATE;
    const swell =
      0.5 +
      0.22 * wave(2, t + channel * 0.6) +
      0.12 * wave(5, t + channel * 1.1) +
      0.08 * wave(9, t + channel * 2.3);
    const crowd = lowpass(random() * 2 - 1, murmur, 520);
    let bell = 0;
    for (const [at, hz, gain] of bells) {
      const dt = t - at;
      if (dt >= 0 && dt < 1.2)
        bell += Math.sin(twoPi * hz * dt) * Math.exp(-dt * 5) * gain;
    }
    out[i] = crowd * swell * 2.2 + bell * (channel ? 0.6 : 1) * 0.12;
  }
  return out;
}

/** Folds the extra tail into the head so the file loops seamlessly. */
function seamless(x) {
  const out = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    if (i >= FADE) {
      out[i] = x[i];
      continue;
    }
    const a = i / FADE;
    out[i] = x[i] * Math.sqrt(a) + x[N + i] * Math.sqrt(1 - a);
  }
  return out;
}

/** Most beds use -31 dBFS RMS. Leave the wind 6 dB lower in exposed rests. */
function normalize(channels, target) {
  let peak = 0,
    energy = 0,
    count = 0;
  for (const c of channels)
    for (const v of c) {
      peak = Math.max(peak, Math.abs(v));
      energy += v * v;
      count++;
    }
  const rms = Math.sqrt(energy / count) || 1;
  const gain = Math.min(0.891 / peak, target / rms);
  return channels.map((c) => c.map((v) => v * gain));
}

function wav(channels) {
  const frames = channels[0].length;
  const data = Buffer.alloc(frames * channels.length * 2);
  for (let i = 0; i < frames; i++)
    channels.forEach((c, ch) => {
      const v = Math.max(-1, Math.min(1, c[i]));
      data.writeInt16LE(Math.round(v * 32767), (i * channels.length + ch) * 2);
    });
  const head = Buffer.alloc(44);
  head.write("RIFF", 0);
  head.writeUInt32LE(36 + data.length, 4);
  head.write("WAVEfmt ", 8);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20);
  head.writeUInt16LE(channels.length, 22);
  head.writeUInt32LE(RATE, 24);
  head.writeUInt32LE(RATE * channels.length * 2, 28);
  head.writeUInt16LE(channels.length * 2, 32);
  head.writeUInt16LE(16, 34);
  head.write("data", 36);
  head.writeUInt32LE(data.length, 40);
  return Buffer.concat([head, data]);
}

const out = "audio-masters/foundation-v2";
const beds = {
  "mountain-wind": [wind(20261115, 0), wind(20261115, 1)],
  "market-hum": [market(20261115, 0), market(20261115, 1)],
};
for (const [id, channels] of Object.entries(beds)) {
  writeFileSync(join(out, `${id}.wav`), wav(normalize(channels.map(seamless), id === "mountain-wind" ? 0.0141 : 0.0282)));
  console.log(`wrote ${join(out, `${id}.wav`)}`);
}
