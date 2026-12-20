// Rebuild shipped audio from the WAV masters in audio-masters/.
//
// The masters are not packaged: vite copies public/ into dist/ and
// electron-builder only ships dist/. public/audio/ therefore holds only the
// compressed .ogg files the game loads.
//
// Usage: node tools/compress-audio.mjs [master-directory-name]
// Needs ffmpeg on PATH, in $FFMPEG, or from `npm i --no-save ffmpeg-static`.
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdirSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
function ffmpeg() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  try {
    return require("ffmpeg-static");
  } catch {
    return "ffmpeg";
  }
}
const bin = ffmpeg();
const MASTERS = "audio-masters";
const OUT = "public/audio";
// q4 (~128 kbps stereo) is the documented balance point; music is the bulk.
const QUALITY = "4";

let count = 0;
for (const dir of readdirSync(MASTERS)) {
  if (process.argv[2] && dir !== process.argv[2]) continue;
  const from = join(MASTERS, dir);
  if (!statSync(from).isDirectory()) continue;
  const to = join(OUT, dir);
  mkdirSync(to, { recursive: true });
  for (const file of readdirSync(from)) {
    if (!file.endsWith(".wav")) continue;
    const cue = file.slice(0, -4);
    const result = spawnSync(
      bin,
      [
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-i",
        join(from, file),
        "-map_metadata",
        "-1",
        "-c:a",
        "libvorbis",
        "-q:a",
        QUALITY,
        join(to, `${cue}.ogg`),
      ],
      { stdio: "inherit" },
    );
    if (result.status !== 0)
      throw new Error(`ffmpeg failed for ${join(from, file)}`);
    count++;
  }
}
if (!count) throw new Error("No WAV masters found for the selected directory");
console.log(`encoded ${count} cue(s) into ${OUT}`);
