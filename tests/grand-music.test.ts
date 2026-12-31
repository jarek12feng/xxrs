import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { audioUrl, grandScores } from "../src/foundation-audio";
import { createMusicPlayer, musicNames } from "../src/local-music";
import { films } from "../src/presentation/cinema";

const manifest = JSON.parse(readFileSync("docs/audio-candidates/20261030/manifest.json", "utf8"));
const lengths = new Map<string, number>(Object.values(films).map(f => [f.music, f.seconds]));
lengths.set("grand-first-flight", 9);

it("每首定长大演出配乐都有对应的现行影片", () => {
  const cues = Object.keys(grandScores).filter(cue => cue.startsWith("cinema-"));
  expect(cues.sort()).toEqual(
    Object.values(films).map(f => f.music).filter(cue => cue.startsWith("cinema-grand-")).sort(),
  );
});

it.each(Object.keys(grandScores) as (keyof typeof grandScores)[])("%s 母带、发行曲目与播放方式一致", cue => {
  const item = manifest.assets.find((a: { id: string }) => a.id === cue);
  const wav = readFileSync("audio-masters/" + item.file);
  const duration = (wav.length - 44) / (44100 * 4);
  expect(createHash("sha256").update(wav).digest("hex")).toBe(item.sha256);
  expect(item.title).toBe(musicNames[cue]);
  expect(item.loop).toBe(!lengths.has(cue));
  expect(item.seamDelta).toBeLessThan(.01);
  if (item.loop) expect(duration).toBeGreaterThanOrEqual(90);
  else expect(duration).toBe(lengths.get(cue));
  const ogg = readFileSync("public" + audioUrl(cue));
  expect(ogg.subarray(0, 4).toString()).toBe("OggS");
  const frames = ogg.readBigUInt64LE(ogg.lastIndexOf("OggS") + 6);
  expect(Number(frames) / 44100).toBeCloseTo(duration, 5);
  const audio = {
    currentTime: .18, play: async () => {}, pause() {}, removeAttribute() {}, load() {},
  } as unknown as HTMLAudioElement;
  const player = createMusicPlayer(() => audio);
  try {
    player.scene(cue);
    player.settings(true, .45);
    expect(player.position(cue)).toBeUndefined();
    player.unlock();
    expect(audio.loop).toBe(item.loop);
    expect(player.position(cue)).toBe(.18);
    player.hidden(true);
    expect(player.position(cue)).toBeUndefined();
  } finally { player.dispose(); }
});
