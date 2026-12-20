import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { audioUrl } from "../src/foundation-audio";
import { createMusicPlayer, musicNames } from "../src/local-music";
import { filmMusic } from "../src/presentation/cinema";
import { milestoneFilm } from "../src/presentation/cinema-events";
import { storyFilms, storyLoops } from "../src/presentation/event-music";
import { endingScores } from "../src/nascent-journey/ending-sound-cues";
import { milestoneFeedback } from "../src/milestone-feedback";
import { createCultivator } from "../tools/cultivator-fixture";

const scores = { ...storyLoops, ...storyFilms, ...endingScores };
const tracks: { id: keyof typeof scores; seconds: number; title: string; loop: boolean; masterSha256: string; oggSha256?: string }[] =
  ["story-music-1220", "story-music-2"].flatMap(folder =>
    JSON.parse(readFileSync(`docs/verification/${folder}/tracks.json`, "utf8")));

it("两批剧情曲、演出和尾声逐一对应独立的发行音轨", () => {
  expect(tracks.map(t => t.id).sort()).toEqual(Object.keys(scores).sort());
  expect(new Set(tracks.map(t => t.masterSha256)).size).toBe(tracks.length);
});

it.each(tracks)("$id 的时长、循环、母带与播放设置相符", track => {
  const url = audioUrl(track.id);
  const wav = readFileSync(url.replace(/^\/audio\//, "audio-masters/").replace(/\.ogg$/, ".wav"));
  const ogg = readFileSync("public" + url);
  const frames = Math.round(track.seconds * 44100);
  expect(createHash("sha256").update(wav).digest("hex")).toBe(track.masterSha256);
  if (track.oggSha256) expect(createHash("sha256").update(ogg).digest("hex")).toBe(track.oggSha256);
  expect(wav.length).toBe(44 + frames * 4);
  expect(ogg.readBigUInt64LE(ogg.lastIndexOf("OggS") + 6)).toBe(BigInt(frames));
  expect(musicNames[track.id]).toBe(track.title);
  const audio = { play: async () => {}, pause() {}, removeAttribute() {}, load() {} } as unknown as HTMLAudioElement;
  const player = createMusicPlayer(() => audio);
  try {
    player.scene(track.id);
    player.settings(true, .45);
    player.unlock();
    expect(audio.loop).toBe(track.loop);
    player.settings(false, .45);
    expect(player.position(track.id)).toBeUndefined();
  } finally { player.dispose(); }
});

it("筑基分别按同行人选曲，金丹侧堤沿用苏婉宁的离别句", () => {
  for (const gender of ["male", "female"] as const) {
    const before = createCultivator("归客", "wood", 42);
    before.realm = 1;
    before.social.gender = gender;
    const after = structuredClone(before);
    after.foundationJourney.departedAt = after.month;
    after.foundationJourney.whereabouts = "away";
    const film = milestoneFilm(milestoneFeedback(before, after))!;
    expect(film.kind).toBe("farewell");
    expect(filmMusic(film)).toBe(gender === "male" ? "cinema-farewell-su" : "cinema-farewell");
  }
  expect(filmMusic({ kind: "farewell", variant: "dike" })).toBe("cinema-farewell-su");
});
