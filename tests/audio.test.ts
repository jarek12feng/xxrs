import { expect, it, vi } from "vitest";
import { createSoundscape, soundSettings } from "../src/audio";
function runtime(files?: Parameters<typeof createSoundscape>[1]) {
  const param = () => ({
    value: 0,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
  });
  const node = () => ({
    connect: vi.fn(),
    disconnect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    gain: param(),
    frequency: param(),
    onended: null,
  });
  const c = {
    state: "suspended",
    currentTime: 0,
    sampleRate: 100,
    destination: {},
    createBuffer: vi.fn(() => ({
      getChannelData: () => new Float32Array(400),
    })),
    createBufferSource: vi.fn(node),
    createGain: vi.fn(node),
    createBiquadFilter: vi.fn(node),
    createOscillator: vi.fn(node),
    resume: vi.fn(async () => {
      c.state = "running";
    }),
    suspend: vi.fn(async () => {
      c.state = "suspended";
    }),
    close: vi.fn(async () => {
      c.state = "closed";
    }),
  };
  const factory = vi.fn(() => c as unknown as AudioContext);
  return { c, factory, sound: createSoundscape(factory, files) };
}
const on = { enabled: true, ambience: 0.25, effects: 0.35 };
it("is silent and allocates no audio until enabled and unlocked by a gesture", async () => {
  const { sound, factory, c } = runtime();
  sound.cue("choice");
  expect(await sound.unlock()).toBe(false);
  sound.settings(on);
  expect(factory).not.toHaveBeenCalled();
  expect(await sound.unlock()).toBe(true);
  expect(c.createBufferSource).toHaveBeenCalledTimes(1);
  await sound.unlock();
  expect(c.createBufferSource).toHaveBeenCalledTimes(1);
  sound.cue("choice");
  expect(c.createOscillator).toHaveBeenCalledTimes(3);
  sound.dispose();
  expect(c.close).toHaveBeenCalledTimes(1);
});
it("suspends in background, resumes a single bed, and respects mute and zero effects", async () => {
  const { sound, c } = runtime();
  sound.settings(on);
  await sound.unlock();
  const bed = c.createBufferSource.mock.results[0]!.value;
  sound.hidden(true);
  sound.cue("choice");
  expect(bed.stop).toHaveBeenCalledTimes(1);
  expect(c.createOscillator).not.toHaveBeenCalled();
  expect(c.suspend).toHaveBeenCalled();
  sound.hidden(false);
  await Promise.resolve();
  expect(c.createBufferSource).toHaveBeenCalledTimes(2);
  sound.settings({ ...on, effects: 0 });
  sound.cue("choice");
  expect(c.createOscillator).not.toHaveBeenCalled();
  sound.settings({ ...on, enabled: false });
  sound.hidden(false);
  await Promise.resolve();
  expect(c.createBufferSource).toHaveBeenCalledTimes(2);
  sound.dispose();
});
it("does not restart audio if a pending unlock resolves after backgrounding or disposal", async () => {
  const { sound, c } = runtime();
  let finish!: () => void;
  c.resume.mockImplementation(
    () =>
      new Promise<void>((r) => {
        finish = r;
      }),
  );
  sound.settings(on);
  const pending = sound.unlock();
  sound.hidden(true);
  sound.dispose();
  finish();
  await pending;
  expect(c.createBufferSource).not.toHaveBeenCalled();
});
it("degrades gracefully without Web Audio and sanitizes corrupt preferences", async () => {
  const sound = createSoundscape(() => {
    throw new Error("unsupported");
  });
  sound.settings(on);
  expect(await sound.unlock()).toBe(false);
  sound.cue("step");
  sound.dispose();
  expect(soundSettings("broken").enabled).toBe(false);
  expect(soundSettings('{"enabled":true,"ambience":3,"effects":-2}')).toEqual({
    enabled: true,
    ambience: 1,
    effects: 0,
  });
});
it("shares mute and disposal across combat accents", async () => {
  const { sound, c } = runtime();
  sound.settings(on);
  await sound.unlock();
  sound.cue("strike");
  sound.cue("guard");
  sound.cue("discern");
  expect(c.createOscillator).toHaveBeenCalledTimes(6);
  sound.settings({ ...on, enabled: false });
  for (const result of c.createOscillator.mock.results)
    expect(result.value.stop).toHaveBeenCalled();
  sound.cue("victory");
  expect(c.createOscillator).toHaveBeenCalledTimes(6);
  sound.dispose();
  sound.cue("hurt");
  expect(c.createOscillator).toHaveBeenCalledTimes(6);
});

it("标题、演出和行功不叠加程序底噪，离场恢复普通场景的环境声", async () => {
  const { sound, c } = runtime();
  sound.scene("moon", null, "grand-theme");
  sound.settings(on);
  await sound.unlock();
  expect(c.createBufferSource).not.toHaveBeenCalled();
  sound.scene("rain");
  await Promise.resolve();
  const bed = c.createBufferSource.mock.results[0]!.value;
  sound.scene("rain", null, "cinema-grand-opening");
  expect(bed.stop).toHaveBeenCalledOnce();
  sound.hidden(true);
  sound.hidden(false);
  sound.settings({ ...on, ambience: .8 });
  await Promise.resolve();
  for (const cue of ["grand-thunder", "mist-lamp", "long-reunion", "cinema-vow-su",
                     "cinema-farewell-su", "cinema-return", "cinema-stay", "cinema-teach",
                     "cinema-coming-of-age", "margin-answered",
                     "bell-trail", "last-manuscript", "sky-reply", "home", "trial", "parting",
                     "crossing-blades", "iron-pass", "sealed-depths", "foundation-rise", "return"] as const) {
    sound.scene("mist", null, cue);
    await Promise.resolve();
  }
  expect(c.createBufferSource).toHaveBeenCalledTimes(1);
  sound.scene("warm");
  await Promise.resolve();
  expect(c.createBufferSource).toHaveBeenCalledTimes(2);
  sound.dispose();
});

it("file ambience replaces procedural noise, survives scene switches, and stops on mute", async () => {
  vi.useFakeTimers();
  const audios: {
    src: string;
    volume: number;
    pause: ReturnType<typeof vi.fn>;
    load: ReturnType<typeof vi.fn>;
  }[] = [];
  vi.stubGlobal(
    "Audio",
    class {
      volume = 0;
      loop = false;
      preload = "";
      muted = false;
      onerror = null;
      pause = vi.fn();
      load = vi.fn();
      removeAttribute = vi.fn();
      play = vi.fn(() => Promise.resolve());
      constructor(public src: string) {
        audios.push(this);
      }
    },
  );
  const files = {
    settings: vi.fn(),
    unlock: vi.fn(),
    hidden: vi.fn(),
    cue: vi.fn(),
    dispose: vi.fn(), stopCue: vi.fn(),
    stopChannel: vi.fn(),
    primeCinema: vi.fn(),
  };
  const { sound, c } = runtime(files);
  try {
    sound.scene("rain", "waterside", "grand-assembly");
    sound.settings(on);
    expect(audios).toHaveLength(0);
    await sound.unlock();
    expect(audios[0]!.src).toContain("foundation-v2/waterside.ogg");
    await vi.advanceTimersByTimeAsync(4000);
    expect(audios[0]!.volume).toBeCloseTo(on.ambience * .44, 2);
    expect(c.createBufferSource).not.toHaveBeenCalled();
    sound.hidden(true);
    expect(audios[0]!.pause).toHaveBeenCalled();
    sound.scene("moon", "snow-wind");
    expect(audios).toHaveLength(1);
    sound.hidden(false);
    await Promise.resolve();
    expect(audios.at(-1)!.src).toContain("snow-wind.ogg");
    await vi.advanceTimersByTimeAsync(4000);
    expect(audios.at(-1)!.volume).toBeCloseTo(on.ambience * .28, 2);
    const outgoing = audios.at(-1)!;
    sound.scene("moon", null, "trial");
    await vi.advanceTimersByTimeAsync(60);
    expect(outgoing.volume).toBeGreaterThan(0);
    expect(outgoing.volume).toBeLessThan(on.ambience * .28);
    await vi.advanceTimersByTimeAsync(300);
    expect(outgoing.volume).toBe(0);
    sound.scene("moon", "snow-wind", "trial");
    await vi.advanceTimersByTimeAsync(4000);
    expect(audios.at(-1)!.volume).toBeCloseTo(on.ambience * .28, 2);
    sound.settings({ ...on, ambience: 0 });
    expect(audios.every((a) => a.load.mock.calls.length > 0)).toBe(true);
    sound.scene("warm");
    sound.settings(on);
    await Promise.resolve();
    expect(c.createBufferSource).toHaveBeenCalledTimes(1);
  } finally {
    sound.dispose();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  }
});

it("连续行气只留当前一股，破境起势接替行气，其他音轨仍可播完", async () => {
  const { sound, c } = runtime();
  sound.settings(on);
  await sound.unlock();
  sound.cue("choice");
  const choice = c.createOscillator.mock.results[0]!.value;
  const first = c.createOscillator.mock.calls.length;
  sound.cue("cultivate");
  const second = c.createOscillator.mock.calls.length;
  sound.cue("cultivate");
  const old = c.createOscillator.mock.results[first]!.value;
  const current = c.createOscillator.mock.results[second]!.value;
  expect(old.disconnect).toHaveBeenCalledOnce();
  expect(current.disconnect).not.toHaveBeenCalled();
  sound.cue("minor-gather");
  expect(current.disconnect).toHaveBeenCalledOnce();
  expect(choice.disconnect).not.toHaveBeenCalled();
  sound.dispose();
});
