// Render location ambiences offline. Both channels share the timing of
// individual drops and bells, with independent filtered air and slight panning.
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
  const murmur = { value: 0 }, distance = { value: 0 }, bass = { value: 0 };
  const bells = [
    [3.1, 472, 0.5], [3.35, 387, 0.36],
    [7.6, 620, 0.35],
    [12.4, 424, 0.45], [12.52, 311, 0.24],
    [16.8, 777, 0.3],
    [20.2, 523, 0.4],
  ];
  const out = new Float32Array(N + FADE);
  for (let i = 0; i < out.length; i++) {
    const t = i / RATE;
    const swell =
      0.5 +
      0.22 * wave(2, t + channel * 0.6) +
      0.12 * wave(5, t + channel * 1.1) +
      0.08 * wave(9, t + channel * 2.3);
    const low = lowpass(random() * 2 - 1, murmur, 410);
    const crowd = lowpass(low, distance, 480) - lowpass(low, bass, 130);
    let bell = 0;
    for (const [at, hz, gain] of bells) {
      const dt = t - at;
      if (dt >= 0 && dt < 1.2)
        bell += (Math.sin(twoPi * hz * dt) + .3*Math.sin(twoPi*hz*2.34*dt))
          * Math.exp(-dt * 29) * gain * Math.min(1,dt*700);
    }
    out[i] = crowd * swell * swell + bell * (channel ? 0.7 : 1) * 0.23;
  }
  return out;
}

function resonance(out, at, hz, level, decay, bend = 0) {
  const start = Math.round(at * RATE);
  const end = Math.min(out.length, start + Math.ceil(7 * decay * RATE));
  for (let i = start; i < end; i++) {
    const t = (i - start) / RATE;
    const phase = hz * (t + bend * (t - decay * (1 - Math.exp(-t / decay))));
    out[i] += Math.sin(twoPi * phase) * level * Math.min(1,t*640) * Math.exp(-t/decay);
  }
}

function eaves(ch) {
  const out = wind(1837, ch);
  for (const [t,hz,level,side] of [
    [2.7, 880, .12, 0], [3.04, 1174, .06, 1], [9.6, 659, .09, 1],
    [16.4, 784, .14, 1], [16.63, 1174, .08, 0], [17.5, 880, .045, 0],
  ]) {
    const gain = level * (side === ch ? 1 : .67);
    resonance(out,t,hz,gain,.48);
    resonance(out,t,hz*2.71,gain*.23,.19);
    resonance(out,t+.12,hz*.998,gain*.14,.52);
  }
  return out;
}

function water(rain, ch) {
  const out = new Float32Array(N + FADE);
  const stream = rng(5172+ch), drops = rng(rain ? 8719 : 151);
  const body = {value:0}, edge = {value:0}, bass = {value:0};
  for (let i=0;i<out.length;i++) {
    const t=i/RATE;
    const swell=.46+.24*wave(5,t)+.17*wave(11,t+ch*.08)+.1*wave(23,t);
    const x=lowpass(stream()*2-1,body,rain ? 1180 : 270+440*swell);
    const spray=lowpass(x,edge,rain ? 1510 : 730);
    out[i]=(spray-lowpass(spray,bass,rain ? 450 : 140))*(rain ? .08+.15*swell : .62*swell);
  }
  // Very short pitched splashes over a low wash. Rain taps the eaves more
  // often, while the longer, rising bubbles come in groups between ripples.
  for (let t=.01;t<SECONDS+2;t+=(.15+drops())*(rain ? .048 : .108)) {
    const hz=(rain ? 680 : 320)+drops()*(rain ? 1900 : 980);
    const pan=drops(), near=drops()**4;
    const level=(.01+.12*near)*(.45+(ch ? pan : 1-pan)*.55);
    const decay=(.003+drops()*.006)*(rain ? .65 : 1);
    const start=Math.round(t*RATE);
    const tap = {value:0};
    for(let j=0;j<decay*RATE*6 && start+j<out.length;j++){
      const scatter=lowpass(stream()*2-1,tap,1800+hz);
      out[start+j]+=scatter*level*Math.exp(-j/(decay*RATE))*Math.min(1,j/16);
    }
    resonance(out,t,hz,level*(rain ? .14 : .42),decay,rain ? -.04 : .18);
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

/** Normalize before the per-location trims in the runtime mixer. */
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
  "wind-chimes": [eaves(0), eaves(1)],
  "rain-shelter": [water(true,0), water(true,1)],
  waterside: [water(false,0), water(false,1)],
};
const levels = { "mountain-wind": .0141, "market-hum": .0141, "rain-shelter": .0141 };
for (const [id, channels] of Object.entries(beds)) {
  writeFileSync(join(out, `${id}.wav`), wav(normalize(channels.map(seamless), levels[id] ?? .0282)));
  console.log(`wrote ${join(out, `${id}.wav`)}`);
}
