// Offline, stereo arrangements of the four field loops. Each dry master has
// two 32-beat statements. Keep the same bar lines, length and loop boundary.
import { spawnSync } from "node:child_process";

const rate = 44100;
const tau = 2 * Math.PI;
const ffmpeg = process.env.FFMPEG || "ffmpeg";
const clamp = x => Math.min(1, Math.max(0, x));
const ease = x => .5 - .5 * Math.cos(Math.PI * clamp(x));

// Entries are beat, MIDI pitch, length in beats, velocity. A rest gives the
// underlying phrase room to return. Flute and string attacks never share a pan.
const scores = {
  home: {
    bpm: 68, pan: -.18, depth: .81,
    strings: [
      [0, 50, 3, 1], [.75, 57, 2, .62], [2, 62, 3, .86], [4.5, 64, 2, .72], [5, 62, 2, .84],
      [8, 45, 3, .9], [9, 52, 2, .6], [11, 57, 3, .87], [13, 59, 2, .75], [14.5, 57, 2, .58],
      [16, 47, 3, .95], [17.5, 54, 2, .55], [19, 62, 2, .86], [21.75, 59, 2, .72],
      [24, 43, 3, .83], [25, 50, 2, .65], [26, 55, 3, .77], [28, 62, 2.5, .57],
    ],
    winds: [[6, 69, 1.6, .52], [10, 64, 2.25, .6], [18, 66, 2.1, .7], [20, 64, .8, .5], [21, 62, 1.9, .68], [27, 59, 2, .53]],
  },
  journey: {
    bpm: 84, pan: .23, depth: .72,
    strings: [
      [-30, 57, 2, .62], [-28.5, 62, 2, .65], [-28, 69, 2, .7],
      [0, 50, 2, 1], [.5, 57, 1.5, .66], [1.5, 62, 1.4, .69], [2, 64, 2, .85], [3, 69, 2, .71],
      [4, 66, 2, .77], [5.5, 64, 1.3, .66], [6, 62, 2, .84], [7.5, 57, 1, .54],
      [8, 45, 2, .92], [9, 52, 2, .6], [10.5, 57, 1.5, .87], [12, 64, 2, .79], [14, 59, 1.5, .75],
      [16, 47, 2, .93], [16.5, 54, 1.4, .6], [17.5, 59, 2, .75], [18, 62, 1.7, .86], [19, 66, 2, .72],
      [20, 69, 2, .77], [21.5, 66, 1.3, .6], [22, 62, 2, .8], [23.5, 59, 1.4, .57],
      [24, 43, 2, 1], [25, 50, 1.6, .68], [26, 55, 2, .75], [27.5, 59, 1.5, .72], [28, 62, 2, .81],
    ],
    winds: [[4, 69, 1.5, .75], [5.5, 71, .65, .58], [6, 69, 1.4, .74], [10, 64, 2, .67],
      [12, 69, 1, .78], [13, 67, .9, .65], [14, 64, 1.6, .8], [25, 67, 1.4, .73], [26.5, 69, .65, .62], [27, 67, 1, .73], [28, 62, 2, .65]],
  },
  vista: {
    bpm: 64, pan: -.28, depth: .86,
    strings: [[1, 50, 3, .75], [4, 57, 3, .8], [7, 62, 3, .7], [10, 52, 3, .72], [13, 57, 3, .73],
      [16, 47, 3, .9], [19, 54, 3, .65], [21.5, 62, 3, .69], [24, 43, 3, .97], [25.5, 50, 3, .7], [27, 55, 3, .68]],
    winds: [[-29, 69, 2.6, .57], [-26.5, 74, 1.8, .55], [0, 62, 2.8, .85], [2.75, 64, 1.3, .68],
      [4, 69, 3.2, .86], [9, 71, 1.2, .76], [10, 69, 2.3, .8], [12.25, 64, 2.7, .7],
      [16, 66, 2.2, .73], [18, 69, 1.3, .71], [19.25, 74, 2.6, .75], [21.75, 71, 1.2, .66],
      [24, 67, 2.4, .77], [26.25, 64, 1.3, .65], [27.5, 62, 2.7, .78]],
  },
  mystery: {
    bpm: 56, pan: .24, depth: .72,
    strings: [[.5, 50, 3, .8], [3, 57, 2, .59], [5.5, 64, 2, .48], [9, 50, 3, .82], [11.5, 57, 2, .58],
      [14, 62, 2, .6], [16, 45, 3, .9], [18.5, 52, 3, .66], [21, 59, 2, .5], [25, 43, 3, .77], [27, 50, 3, .6]],
    winds: [[5, 57, 2.1, .6], [8.5, 62, 2.6, .6], [11, 64, 1.7, .55], [13, 57, 1.6, .56],
      [19, 59, 1.4, .57], [20.5, 57, 2.7, .65], [26, 55, 2, .6], [28, 50, 2, .69]],
  },
};

function render(name, { bpm, pan, depth, strings, winds }) {
  const input = spawnSync(ffmpeg, ["-v", "error", "-i", `audio-masters/original-v1/${name}.wav`,
    "-ar", String(rate), "-ac", "2", "-f", "f32le", "-"], { maxBuffer: 32 * 1024 * 1024 });
  if (input.status !== 0) throw input.error ?? Error(input.stderr.toString());
  const track = new Float32Array(input.stdout.buffer, input.stdout.byteOffset, input.stdout.length / 4);
  const beat = rate * 60 / bpm;
  if (track.length !== Math.round(beat * 64) * 2) throw Error(`Unexpected ${name} master length`);
  // Ease the original highs back under the answer, leaving the bass audible.
  const k = 1 - Math.exp(-tau * 275 / rate);
  for (let channel = 0; channel < 2; channel++) {
    let low = 0;
    for (let i = channel; i < track.length; i += 2) {
      const b = i / (2 * beat) - 32;
      low += k * (track[i] - low);
      const blend = depth * ease((b + 1) / 2) * ease((31.75 - b) / 2.75);
      track[i] += blend * (low * .72 - track[i]);
    }
  }
  function play([at, midi, beats, velocity], wind) {
    const hz = 440 * 2 ** ((midi - 69) / 12);
    const start = Math.round((32 + at) * beat);
    const length = Math.round(beats * beat);
    const side = wind ? pan : -pan;
    const amplitude = velocity * (wind ? .107 : .129);
    const delay = Math.round(rate * (wind ? .28 : .19));
    for (let j = 0; j < length; j++) {
      const t = j / rate;
      const phase = tau * hz * t;
      const end = (length - j) / rate;
      let signal;
      if (wind) {
        const p = phase + .052 * hz * Math.exp(-24 * t) + .19 * ease(t / .42) * Math.sin(30 * t);
        const breath = ease(t / .22) * ease(end / .32) * (.9 + .1 * Math.sin(5.1 * t));
        signal = breath * (Math.sin(p) + .19 * Math.sin(2 * p) + .08 * Math.sin(3 * p));
      } else {
        const attack = Math.exp(-5 * t) * (.5 * Math.sin(2.003 * phase) + .28 * Math.sin(3.007 * phase) + .1 * Math.sin(5.03 * phase));
        signal = ease(t / .006) * ease(end / .18) * (attack + Math.exp(-2.2 * t) * Math.sin(phase));
      }
      const sample = signal * amplitude;
      const i = (start + j) * 2;
      track[i] += sample * (1 - side);
      track[i + 1] += sample * (1 + side);
      const echo = i + 2 * delay;
      track[echo] += .18 * sample * (1 + side);
      track[echo + 1] += .18 * sample * (1 - side);
    }
  }
  for (const note of strings) play(note, false);
  for (const note of winds) play(note, true);
  if (track.some(v => !Number.isFinite(v) || Math.abs(v) > .95)) throw Error(`Invalid ${name} mix`);
  const out = spawnSync(ffmpeg, ["-y", "-v", "error", "-f", "f32le", "-ar", String(rate), "-ac", "2",
    "-i", "-", "-c:a", "libvorbis", "-q:a", "5", `public/audio/original-v1/${name}.ogg`],
  { input: track, stdio: ["pipe", "inherit", "inherit"] });
  if (out.status !== 0) throw out.error ?? Error("Music encoding failed");
}
for (const [name, score] of Object.entries(scores)) render(name, score);
