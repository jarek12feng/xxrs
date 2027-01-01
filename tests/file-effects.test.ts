import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { expect, it, vi } from "vitest";
import { createFileEffects } from "../src/file-effects";
import { actionSound } from "../src/action-sound";

import { readFileSync, existsSync } from "node:fs";
import { audioUrl } from "../src/foundation-audio";
import { soundCues } from "../src/sound-cues";
function setup(deferred = false) {
  const audios: any[] = [],
    pending: (() => void)[] = [];
  const effects = createFileEffects((src) => {
    const audio = {
      src,
      volume: 0,
      muted: false,
      pause: vi.fn(),
      load: vi.fn(),
      removeAttribute: vi.fn(),
      onended: null,
      onerror: null,
      play: vi.fn(() =>
        deferred
          ? new Promise<void>((r) => pending.push(r))
          : Promise.resolve(),
      ),
    };
    audios.push(audio);
    return audio as unknown as HTMLAudioElement;
  });
  return { effects, audios, pending };
}
it("只为当前片预备短音效，错过落点的水声不能追到下一浪", async () => {
  vi.useFakeTimers();
  const { effects, audios, pending } = setup(true);
  try {
    effects.primeCinema(["furrow-water"]);
    expect(audios).toHaveLength(0);
    effects.settings(true, .35);
    effects.unlock();
    effects.primeCinema(["furrow-water", "furrow-water", "cloth-lift"]);
    expect(audios).toHaveLength(2);
    expect(audios[0].play).not.toHaveBeenCalled();
    effects.cue("furrow-water", { channel: "cinema" });
    expect(audios[0].play).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(360);
    expect(audios[0].muted).toBe(true);
    effects.cue("furrow-water", { channel: "cinema" });
    pending.forEach(resolve => resolve());
    await vi.advanceTimersByTimeAsync(400);
    expect(audios[2].volume).toBe(.35);
    expect(audios[2].pause).not.toHaveBeenCalled();
    effects.stopChannel("cinema");
    expect(audios[1].removeAttribute).toHaveBeenCalledWith("src");
    expect(vi.getTimerCount()).toBe(0);
  } finally { effects.dispose(); vi.useRealTimers(); }
});
it("file effects require gesture, cap voices, honor mute and remove pending voices", async () => {
  const { effects, audios, pending } = setup(true);
  effects.cue("strike");
  effects.settings(true, 0.4);
  effects.cue("strike");
  expect(audios).toHaveLength(0);
  effects.unlock();
  for (let i = 0; i < 8; i++) effects.cue("strike");
  expect(audios).toHaveLength(8);
  expect(audios[0].pause).toHaveBeenCalled();
  effects.hidden(true);
  pending.forEach((r) => r());
  await Promise.resolve();
  for (const a of audios) {
    expect(a.pause).toHaveBeenCalled();
    expect(a.muted).toBe(true);
  }
  effects.cue("upgrade");
  expect(audios).toHaveLength(8);
  effects.hidden(false);
  effects.settings(true, 0);
  effects.cue("upgrade");
  expect(audios).toHaveLength(8);
  effects.settings(true, 0.2);
  effects.cue("upgrade");
  expect(audios.at(-1).volume).toBe(0.2);
  effects.dispose();
  effects.cue("promotion");
  expect(audios).toHaveLength(9);
});
it("跳过只把正在发声的电影音效送入短淡出，静音和未启播仍立刻停", async () => {
  vi.useFakeTimers();
  const { effects, audios } = setup();
  try {
    effects.settings(true, .5);
    effects.unlock();
    effects.cue("blade-ring", { channel: "cinema" });
    audios[0].currentTime = .2;
    effects.stopChannel("cinema");
    await vi.advanceTimersByTimeAsync(48);
    expect(audios[0].volume).toBeCloseTo(.25);
    effects.cue("cloth-lift", { channel: "cinema" });
    effects.stopChannel("cinema");
    expect(audios[1].muted).toBe(true);
    await vi.advanceTimersByTimeAsync(50);
    expect(audios[0].muted).toBe(true);
    effects.cue("stone-echo", { channel: "cinema" });
    audios[2].currentTime = .1;
    effects.stopChannel("cinema");
    effects.settings(false, .5);
    expect(audios[2].muted).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  } finally { effects.dispose(); vi.useRealTimers(); }
});
it.each(["first-volume", "second-volume"])("快速斗法的上一合短淡出，%s 结算立即发声", async channel => {
  vi.useFakeTimers();
  const { effects, audios } = setup();
  try {
    effects.settings(true, .4);
    effects.unlock();
    effects.cue("strike", { channel });
    effects.cue("failure", { channel });
    expect(audios[0].muted).toBe(true);
    audios[1].currentTime = .43;
    effects.cue("minor-break", { channel });
    expect(audios[2].play).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(48);
    expect(audios[1].volume).toBeCloseTo(.2);
    expect(audios[2].volume).toBeCloseTo(.4);
    await vi.advanceTimersByTimeAsync(48);
    expect(audios[1].muted).toBe(true);
    expect(audios[2].pause).not.toHaveBeenCalled();
    effects.cue("guard", { channel });
    audios[3].currentTime = .2;
    effects.cue("strike", { channel });
    effects.settings(false, .4);
    expect(audios.slice(3).every(a => a.muted)).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  } finally { effects.dispose(); vi.useRealTimers(); }
});

it("missing effect releases its voice without affecting gameplay", async () => {
  const { effects, audios } = setup();
  effects.settings(true, 0.4);
  effects.unlock();
  effects.cue("medicine");
  audios[0].onerror();
  await Promise.resolve();
  expect(audios[0].removeAttribute).toHaveBeenCalledWith("src");
  effects.cue("step");
  audios[1].onended();
  expect(audios[1].pause).toHaveBeenCalled();
  effects.dispose();
});
it("growth and arena cues depend on actual state transitions", () => {
  const before = createGame("声音测试", "wood", 42),
    after = structuredClone(before);
  after.realm = 1;
  expect(
    actionSound(before, after, {
      type: "advance",
      activity: "cultivate",
      months: 1,
    }),
  ).toBe("breakthrough");
  after.realm = 0;
  after.journey.rank = 1;
  expect(actionSound(before, after, { type: "promote" })).toBe("promotion");
  after.journey.relics.vial = 2;
  expect(actionSound(before, after, { type: "forge", relic: "vial" })).toBe(
    "upgrade",
  );
  expect(actionSound(before, before, { type: "forge", relic: "vial" })).toBe(
    "step",
  );
  expect(
    actionSound(before, after, { type: "arenaTurn", stance: "break" }),
  ).toBe("strike");
  after.social.arena.wins = 1;
  expect(
    actionSound(before, after, { type: "arenaTurn", stance: "break" }),
  ).toBe("victory");
  after.social.arena.wins = 0;
  after.social.arena.losses = 1;
  expect(
    actionSound(before, after, { type: "arenaTurn", stance: "endure" }),
  ).toBe("hurt");
});
it("every cue ships a finite stereo master with headroom, compressed for release", () => {
  const shippedPath = (path: string) =>
    path.replace(/^public\/audio\//, "audio-masters/").replace(/\.ogg$/, ".wav");
  for (const name of [
    ...Object.keys(soundCues),
    "home",
    "trial",
    "journey",
    "vista",
    "mystery",
    "foundation-rise",
    "golden-rise",
  ]) {
    const path = `public/${audioUrl(name).replace(/^\//, "")}`;
    expect(existsSync(path)).toBe(true);
    // Only Ogg ships; the WAV master stays in audio-masters/.
    expect(readFileSync(path).toString("ascii", 0, 4)).toBe("OggS");
    const data = readFileSync(shippedPath(path));
    expect(data.toString("ascii", 0, 4)).toBe("RIFF");
    expect(data.readUInt16LE(22)).toBe(2);
    expect(data.readUInt32LE(24)).toBe(44100);
    let peak = 0;
    for (let i = 44; i < data.length; i += 2)
      peak = Math.max(peak, Math.abs(data.readInt16LE(i)));
    expect(peak).toBeGreaterThan(100);
    expect(peak).toBeLessThan(24000);
  }
});

it("routine actions have quiet, distinct cues without changing domain state", () => {
  const s = createGame("日常声音", "wood", 42),
    n = structuredClone(s);
  n.month++;
  for (const activity of [
    "gather",
    "cultivate",
    "meditate",
    "study",
    "rest",
  ] as const) {
    expect(actionSound(s, n, { type: "advance", activity, months: 1 })).toBe(
      activity === "cultivate" ? "routine-cultivate" : activity,
    );
  }
  expect(s.month).toBe(0);
});

it('minor advancement clips finish inside the visual and the release accent attacks promptly', async () => {
  const {advancementSoundBeats, advancementDuration} = await import('../src/presentation/advancement');
  for (const beat of advancementSoundBeats) {
    const path = `audio-masters/minor-advancement-v1/${beat.cue}.wav`;
    const data=readFileSync(path), rate=data.readUInt32LE(24);
    const frames=(data.length-44)/4, duration=frames/rate;
    const onset=Math.ceil(beat.at*72)*advancementDuration/73;
    expect(onset+duration*1000).toBeLessThan(advancementDuration);
    if(beat.cue==='minor-break') {
      const windows:number[]=[];
      for(let first=0;first<frames;first+=2205){
        let energy=0;
        for(let i=first;i<Math.min(first+2205,frames);i++) energy+=data.readInt16LE(44+i*4)**2;
        windows.push(energy);
      }
      expect(windows.indexOf(Math.max(...windows))*.05).toBeLessThanOrEqual(.15);
    }
  }
});

it('cancelling a presentation cue leaves unrelated file voices playing',()=>{
 const {effects,audios}=setup();effects.settings(true,.35);effects.unlock();
 effects.cue('nascent-breakthrough');effects.cue('guard');
 effects.stopCue('nascent-breakthrough');
 expect(audios[0].pause).toHaveBeenCalled();
 expect(audios[1].pause).not.toHaveBeenCalled();
 effects.dispose();
});

it('scene lane replaces pending and playing cues across types, without stopping unrelated sounds',async()=>{
 const {effects,audios,pending}=setup(true);
 effects.settings(true,.4);effects.unlock();
 effects.cue('study');
 effects.cue('guard',{channel:'nascent-after',gain:.45});
 effects.cue('rest',{channel:'nascent-after'});
 expect(audios[0].pause).not.toHaveBeenCalled();
 expect(audios[1].pause).toHaveBeenCalled();
 expect(audios[1].muted).toBe(true);
 expect(audios[2].volume).toBe(.4);
 effects.cue('guard',{channel:'nascent-after',gain:.45});
 expect(audios[2].pause).toHaveBeenCalled();
 expect(audios[3].volume).toBeCloseTo(.18);
 effects.settings(true,.8);
 expect(audios[3].volume).toBeCloseTo(.36);
 pending.forEach(resolve=>resolve());await Promise.resolve();
 expect(audios[1].muted).toBe(true);
 expect(audios[3].pause).not.toHaveBeenCalled();
 effects.dispose();
});

it('出关礼仪与现场勘察使用对应音效，不落到通用脚步',async()=>{
 const {journeySound}=await import('../src/journey-sound');
 const before=createGame('礼仪音效','wood',42),after=structuredClone(before);
 after.nascentSoul.celebration='formal';
 expect(journeySound(before,after,{type:'nascentSoul',action:{kind:'celebrate',choice:'formal',office:'declined'}})).toBe('reunion');
 after.nascentSoul.celebration=before.nascentSoul.celebration;
 after.nascentSoul.ability='surveyed';
 expect(journeySound(before,after,{type:'nascentSoul',action:{kind:'survey'}})).toBe('discern');
});

it('leaving the aftercare scene clears its effect lane without touching other voices',()=>{
 const {effects,audios}=setup();effects.settings(true,.35);effects.unlock();
 effects.cue('guard',{channel:'nascent-after'});effects.cue('study');
 effects.stopChannel('nascent-after');
 expect(audios[0].muted).toBe(true);expect(audios[0].pause).toHaveBeenCalled();
 expect(audios[1].pause).not.toHaveBeenCalled();effects.dispose();
});
