import { afterEach, expect, it, vi } from "vitest";
import { createMusicPlayer, sceneMusic } from "../src/local-music";
afterEach(() => vi.useRealTimers());
it.each([true, false])("ignores an interrupted play rejection (after resume: %s)", async (afterResume) => {
  vi.useFakeTimers();
  let rejectOld!: (error: Error) => void;
  const audio = {
    volume: 0, muted: false, onerror: null,
    play: vi.fn().mockImplementationOnce(() => new Promise<void>((_, reject) => { rejectOld = reject; })).mockResolvedValue(undefined),
    pause: vi.fn(), removeAttribute: vi.fn(), load: vi.fn(),
  } as unknown as HTMLAudioElement;
  const report = vi.fn();
  const player = createMusicPlayer(() => audio, report);
  try {
    player.settings(true, 0.5); player.unlock();
    player.hidden(true);
    if (afterResume) player.hidden(false);
    await Promise.resolve();
    rejectOld(new Error("play interrupted by pause"));
    await Promise.resolve(); await Promise.resolve();
    if (!afterResume) player.hidden(false);
    await vi.advanceTimersByTimeAsync(3000);
    expect(audio.removeAttribute).not.toHaveBeenCalled();
    expect(audio.volume).toBeGreaterThan(0.4);
    expect(report).not.toHaveBeenCalledWith(expect.stringContaining("暂不能"));
  } finally { player.dispose(); }
});
function setup(deferred = false) {
  vi.useFakeTimers();
  const pending: (() => void)[] = [];
  const audios: HTMLAudioElement[] = [];
  const report = vi.fn();
  const playback = vi.fn();
  const player = createMusicPlayer((url) => {
    const audio = {
      src: url,
      volume: 1,
      currentTime: 0,
      paused: false,
      loop: false,
      preload: "",
      onerror: null,
      play: vi.fn(() =>
        deferred
          ? new Promise<void>((r) => pending.push(r))
          : Promise.resolve(),
      ),
      pause: vi.fn(),
      removeAttribute: vi.fn(),
      load: vi.fn(),
    } as unknown as HTMLAudioElement;
    audios.push(audio);
    return audio;
  }, report, playback);
  return { player, audios, pending, report, playback };
}
it("抵达时按镜头收住旅行曲，目的地缓载也不重新扬起", async () => {
  const { player, audios, pending } = setup(true);
  let level = 1;
  try {
    player.scene("sword-road", true, () => level);
    player.settings(true, .5);
    player.unlock();
    pending.shift()!();
    await vi.advanceTimersByTimeAsync(2000);
    expect(audios[0].volume).toBeGreaterThan(.4);
    level = .02;
    await vi.advanceTimersByTimeAsync(40);
    expect(audios[0].volume).toBeLessThanOrEqual(.01);
    player.scene("home");
    await vi.advanceTimersByTimeAsync(600);
    expect(audios[0].volume).toBeLessThanOrEqual(.01);
    expect(audios[1].volume).toBe(0);
    pending.shift()!();
    await vi.advanceTimersByTimeAsync(3000);
    expect(audios[0].pause).toHaveBeenCalledOnce();
    expect(audios[1].volume).toBeGreaterThan(.4);
  } finally { player.dispose(); }
});
it("跳过后马上接入目的地，旅行尾音只短暂淡出", async () => {
  const { player, audios } = setup();
  try {
    player.scene("void-road");
    player.settings(true, .5);
    player.unlock();
    await vi.advanceTimersByTimeAsync(2000);
    const before = audios[0].volume;
    player.cut("void-road", true);
    player.scene("split-echo");
    await vi.advanceTimersByTimeAsync(80);
    expect(audios[0].volume).toBeGreaterThan(0);
    expect(audios[0].volume).toBeLessThan(before);
    expect(audios[1].volume).toBeGreaterThan(0);
    await vi.advanceTimersByTimeAsync(80);
    expect(audios[0].pause).toHaveBeenCalledOnce();
    expect(audios[0].volume).toBe(0);
  } finally { player.dispose(); }
});
it("山门渐强跟随镜头，受玩家音量约束并在离开时解除", async () => {
  const { player, audios } = setup();
  let gain = .2;
  try {
    player.scene("grand-mountains", true, () => gain);
    player.settings(true, .4);
    player.unlock();
    await vi.advanceTimersByTimeAsync(3500);
    expect(audios[0].volume).toBeCloseTo(.08, 2);
    gain = .7;
    await vi.advanceTimersByTimeAsync(3500);
    expect(audios[0].volume).toBeCloseTo(.28, 2);
    expect(audios[0].play).toHaveBeenCalledOnce();
    player.scene("herb-lamplight");
    await vi.advanceTimersByTimeAsync(4000);
    expect(audios[1].volume).toBeCloseTo(.4, 2);
  } finally { player.dispose(); }
});
it.each(["cinema-grand-well", "sealed-depths"] as const)(
  "从 %s 快速返回遗迹时，正在播放恢复为仍在继续的原曲",
  async interruption => {
    const { player, audios, playback } = setup();
    try {
      player.scene("grand-ruins");
      player.settings(true, .45);
      player.unlock();
      await vi.advanceTimersByTimeAsync(2500);
      audios[0].currentTime = 19.2;
      player.scene(interruption);
      await vi.advanceTimersByTimeAsync(220);
      expect(playback).toHaveBeenLastCalledWith(interruption);
      if (interruption === "cinema-grand-well") player.cut(interruption);
      player.scene("grand-ruins");
      await vi.advanceTimersByTimeAsync(4500);
      expect(audios).toHaveLength(2);
      expect(audios[0].play).toHaveBeenCalledOnce();
      expect(audios[0].volume).toBeCloseTo(.45, 2);
      expect(player.position("grand-ruins")).toBe(19.2);
      expect(audios[1].pause).toHaveBeenCalledOnce();
      expect(playback).toHaveBeenLastCalledWith("grand-ruins");
    } finally { player.dispose(); }
  },
);
it.each(["cloud-prologue", "cinema-grand-elixir", "cinema-vow", "cinema-vow-su"] as const)("balances %s against field music even during dialogue and pending transitions", async cue => {
  const { player, audios, pending } = setup(true);
  try {
    player.scene(cue);
    player.settings(true, 0.5);
    player.unlock();
    pending.shift()!();
    await vi.advanceTimersByTimeAsync(4000);
    const level = .5 * 10 ** (-4 / 20);
    expect(audios[0].volume).toBeCloseTo(level, 2);
    player.duck(true);
    await vi.advanceTimersByTimeAsync(2000);
    expect(audios[0].volume).toBeCloseTo(level * .3, 2);
    player.scene("mystery");
    player.duck(false);
    await vi.advanceTimersByTimeAsync(4000);
    expect(audios[0].volume).toBeCloseTo(level, 2);
    pending.shift()!();
    await vi.advanceTimersByTimeAsync(5000);
    expect(audios[1].volume).toBeCloseTo(.5, 2);
  } finally { player.dispose(); }
});
it("云壁演出跳过后，只有现场重新选择同曲才重新起播", async () => {
  const { player, audios, playback } = setup();
  try {
    player.scene("grand-flight", true);
    player.settings(true, .45);
    player.unlock();
    await vi.advanceTimersByTimeAsync(400);
    player.cut("grand-flight");
    expect(playback).toHaveBeenLastCalledWith(null);
    player.unlock();
    expect(audios).toHaveLength(1);
    player.scene("grand-flight");
    await vi.advanceTimersByTimeAsync(400);
    expect(audios).toHaveLength(2);
    expect(audios[1].volume).toBeGreaterThan(0);
    expect(playback).toHaveBeenLastCalledWith("grand-flight");
  } finally { player.dispose(); }
});
it("首飞短曲自然结束后在抵达页切回前台不会重播", async () => {
  const { player, audios, playback } = setup();
  try {
    player.scene("grand-first-flight");
    player.settings(true, .45);
    player.unlock();
    await vi.advanceTimersByTimeAsync(9000);
    const flight = audios[0];
    Object.assign(flight, { ended: true, paused: true, currentTime: 9 });
    flight.onended?.(new Event("ended"));
    expect(playback).toHaveBeenLastCalledWith(null);
    player.hidden(true);
    player.hidden(false);
    player.unlock();
    player.scene("grand-first-flight");
    await vi.advanceTimersByTimeAsync(300);
    expect(audios).toHaveLength(1);
    expect(flight.play).toHaveBeenCalledOnce();
    player.scene("grand-first-flight", true);
    expect(audios).toHaveLength(2);
  } finally { player.dispose(); }
});
it("plays the cloud gate score once and releases it on skip", () => {
  const { player, audios } = setup();
  try {
    player.scene("cloud-prologue");
    player.settings(true, 0.45);
    player.unlock();
    expect(audios[0].loop).toBe(false);
    player.cut("cloud-prologue");
    expect(audios[0].pause).toHaveBeenCalledOnce();
  } finally { player.dispose(); }
});
it("requires an enabled gesture, loops, fades in, ducks dialogue and restores volume", async () => {
  const { player, audios } = setup();
  player.scene("mystery");
  player.unlock();
  expect(audios).toHaveLength(0);
  player.settings(true, 0.5);
  expect(audios).toHaveLength(0);
  player.unlock();
  await Promise.resolve();
  expect(audios[0].loop).toBe(true);
  expect(audios[0].volume).toBe(0);
  await vi.advanceTimersByTimeAsync(4000);
  expect(audios[0].volume).toBeCloseTo(0.5, 2);
  player.duck(true);
  await vi.advanceTimersByTimeAsync(2000);
  expect(audios[0].volume).toBeCloseTo(0.15, 2);
  player.duck(false);
  await vi.advanceTimersByTimeAsync(4000);
  expect(audios[0].volume).toBeCloseTo(0.5, 2);
  player.dispose();
  expect(audios[0].pause).toHaveBeenCalled();
});
it("crossfades only once the new track can play and does not restart on repeated scene updates", async () => {
  const { player, audios, pending } = setup(true);
  player.settings(true, 0.5);
  player.unlock();
  pending.shift()!();
  await Promise.resolve();
  await vi.advanceTimersByTimeAsync(4000);
  player.scene("trial");
  player.scene("trial");
  expect(audios).toHaveLength(2);
  await vi.advanceTimersByTimeAsync(3000);
  expect(audios[0].volume).toBeCloseTo(0.5, 2);
  pending.shift()!();
  await Promise.resolve();
  await vi.advanceTimersByTimeAsync(6000);
  expect(audios[0].pause).toHaveBeenCalled();
  expect(audios[1].volume).toBeCloseTo(0.5, 2);
  player.dispose();
});
it.each(["first-sword-flight", "grand-first-flight"] as const)("%s plays once and a new journey can restart it", async cue => {
  const { player, audios } = setup();
  player.settings(true, 0.5);
  player.unlock();
  player.scene(cue, true);
  player.scene(cue);
  expect(audios).toHaveLength(2);
  expect(audios[1].loop).toBe(false);
  player.scene(cue, true);
  expect(audios).toHaveLength(3);
  expect(audios[1].pause).toHaveBeenCalledOnce();
  player.dispose();
});
it("fades a flight pause and resumes the same cue from the moment of the click", async () => {
  const { player, audios } = setup();
  try {
    player.scene("sword-road");
    player.settings(true, 0.5);
    player.unlock();
    await vi.advanceTimersByTimeAsync(4000);
    const score = audios[0];
    const level = score.volume;
    score.currentTime = 3.75;

    player.hidden(true, true);
    expect(score.volume).toBe(level);
    await vi.advanceTimersByTimeAsync(64);
    score.currentTime += 0.064;
    expect(score.volume).toBeCloseTo(level / 2);
    expect(score.pause).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(100);
    expect(score.volume).toBe(0);
    expect(score.pause).toHaveBeenCalledOnce();
    expect(score.currentTime).toBe(3.75);

    player.hidden(false);
    expect(audios).toEqual([score]);
    expect(score.play).toHaveBeenCalledTimes(2);
    expect(score.currentTime).toBe(3.75);
    expect(score.volume).toBe(0);
    await vi.advanceTimersByTimeAsync(80);
    expect(score.volume).toBeGreaterThan(0);
    expect(score.volume).toBeLessThan(level);
  } finally { player.dispose(); }
});
it.each([true, false])("settles an in-progress flight fade before another transport change (hidden: %s)", async (backgrounded) => {
  const { player, audios } = setup();
  try {
    player.scene("cloud-road");
    player.settings(true, 0.5);
    player.unlock();
    await vi.advanceTimersByTimeAsync(4000);
    const score = audios[0];
    score.currentTime = 3;
    player.hidden(true, true);
    await vi.advanceTimersByTimeAsync(32);
    score.currentTime = 3.032;
    player.hidden(backgrounded);
    expect(score.volume).toBe(0);
    expect(score.currentTime).toBe(3);
    expect(score.pause).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(200);
    expect(score.pause).toHaveBeenCalledOnce();
    if (backgrounded) expect(score.volume).toBe(0);
    else expect(score.volume).toBeGreaterThan(0);
  } finally { player.dispose(); }
});
it("prevents late playback after mute, background and disposal; missing audio is recoverable", async () => {
  const { player, audios, pending, report } = setup(true);
  player.settings(true, 0.5);
  player.unlock();
  player.hidden(true);
  pending.shift()!();
  await Promise.resolve();
  expect(audios[0].pause).toHaveBeenCalled();
  player.hidden(false);
  expect(audios).toHaveLength(1);
  expect(audios[0].play).toHaveBeenCalledTimes(2);
  audios[0].onerror!(new Event("error"));
  expect(report).toHaveBeenCalledWith(expect.stringContaining("配乐暂不能起"));
  player.unlock();
  expect(audios).toHaveLength(2);
  player.settings(false, 0.5);
  player.dispose();
  pending.forEach((r) => r());
  await Promise.resolve();
  player.unlock();
  expect(audios).toHaveLength(2);
  expect(audios[1].pause).toHaveBeenCalled();
});
it("maps story beats and distinguishes returning to the shrine from the initial danger", () => {
  expect(sceneMusic("雨夜渡口")).toBe("mystery");
  expect(sceneMusic("山下坊市")).toBe("journey");
  expect(sceneMusic("废弃山祠")).toBe("trial");
  expect(sceneMusic("再见那座山祠")).toBe("mystery");
  expect(sceneMusic("山口行营")).toBe("journey");
  expect(sceneMusic("云外长路")).toBe("vista");
});
it("hard mutes every fading voice immediately rather than relying on pause alone", async () => {
  const { player, audios } = setup();
  player.settings(true, 0.5);
  player.unlock();
  await Promise.resolve();
  await vi.advanceTimersByTimeAsync(2500);
  player.scene("trial");
  await Promise.resolve();
  await vi.advanceTimersByTimeAsync(300);
  player.settings(false, 0.5);
  expect(audios).toHaveLength(2);
  for (const audio of audios) {
    expect(audio.volume).toBe(0);
    expect(audio.muted).toBe(true);
    expect(audio.pause).toHaveBeenCalled();
  }
  player.dispose();
});
it("bounds rapid switches to two live tracks and releases zero-volume audio", async () => {
  const { player, audios, pending } = setup(true);
  player.settings(true, 0.5);
  player.unlock();
  pending.shift()!();
  await vi.advanceTimersByTimeAsync(2000);
  for (const cue of [
    "foundation",
    "survey",
    "lamps",
    "sunken",
    "frontier",
    "parting",
    "return",
  ] as const)
    player.scene(cue);
  expect(
    audios.filter(
      (a) => !(a.load as ReturnType<typeof vi.fn>).mock.calls.length,
    ),
  ).toHaveLength(2);
  expect(audios[0].volume).toBeGreaterThan(.4);
  expect(audios.at(-1)!.src).toContain("foundation-v2/return.ogg");
  player.settings(true, 0);
  expect(
    audios.every(
      (a) => (a.load as ReturnType<typeof vi.fn>).mock.calls.length > 0,
    ),
  ).toBe(true);
  player.dispose();
});

it('突破短乐不循环，重复场景更新不重播，结束后恢复常规配乐',async()=>{
 const {player,audios}=setup();
 player.settings(true,.3);player.unlock();await Promise.resolve();
 player.scene('golden-rise');await Promise.resolve();
 const score=audios.at(-1)!;
 expect(score.src).toContain('breakthrough-v1/golden-rise.ogg');
 expect(score.loop).toBe(false);
 const count=audios.length;
 player.scene('golden-rise');
 expect(audios.length).toBe(count);
 player.scene('foundation');await Promise.resolve();
 await vi.advanceTimersByTimeAsync(6000);
 expect(score.pause).toHaveBeenCalled();
 expect(audios.at(-1)!.loop).toBe(true);
 player.dispose();
});

it("plays nascent breakthrough once, then resumes a looping scene", async () => {
  const { player, audios } = setup();
  player.scene("nascent-rise"); player.settings(true,0.5); player.unlock();
  await Promise.resolve();
  expect(audios[0].loop).toBe(false);
  player.scene("vista"); await Promise.resolve();
  expect(audios[1].loop).toBe(true);
  player.dispose();
});

it('loading and resumed tracks begin their fade only after play resolves',async()=>{
 const {player,audios,pending}=setup(true);
 player.settings(true,.5);player.unlock();pending.shift()!();await Promise.resolve();
 await vi.advanceTimersByTimeAsync(4000);
 player.scene('vista');
 await vi.advanceTimersByTimeAsync(4000);
 expect(audios[0].volume).toBeCloseTo(.5,2);
 expect(audios[1].volume).toBe(0);
 pending.shift()!();await Promise.resolve();
 expect(audios[1].volume).toBe(0);
 await vi.advanceTimersByTimeAsync(80);
 expect(audios[1].volume).toBeLessThan(.1);
 expect(audios[0].volume+audios[1].volume).toBeLessThanOrEqual(.501);
 player.hidden(true);player.hidden(false);
 await vi.advanceTimersByTimeAsync(4000);
 expect(audios[1].volume).toBe(0);
 pending.shift()!();await Promise.resolve();
 await vi.advanceTimersByTimeAsync(40);
 expect(audios[1].volume).toBeLessThan(.05);
 player.dispose();
});

it("交锋快速起势，回合内保持进度，揭榜曲随跳过释放", async () => {
  const { player, audios } = setup();
  try {
    player.scene("crossing-blades");
    player.settings(true, .5);
    player.unlock();
    await vi.advanceTimersByTimeAsync(400);
    expect(audios[0].loop).toBe(true);
    expect(audios[0].volume).toBeGreaterThan(.4);
    player.scene("crossing-blades");
    expect(audios).toHaveLength(1);
    player.scene("top-of-the-roll");
    await vi.advanceTimersByTimeAsync(400);
    expect(audios[1].loop).toBe(false);
    expect(audios[1].volume).toBeGreaterThan(.4);
    player.cut("top-of-the-roll");
    expect(audios[1].pause).toHaveBeenCalledOnce();
    player.scene("journey");
    await vi.advanceTimersByTimeAsync(2500);
    expect(audios.at(-1)!.volume).toBeCloseTo(.5, 1);
  } finally { player.dispose(); }
});

it("电影首帧起乐后尽快收起标题曲，跳过时不让未就绪的旧曲回响", async () => {
  const { player, audios, pending } = setup(true);
  try {
    player.settings(true, .45);
    player.unlock();
    pending.shift()!();
    await vi.advanceTimersByTimeAsync(4000);
    player.scene("cloud-prologue");
    await vi.advanceTimersByTimeAsync(500);
    expect(audios[0].volume).toBeCloseTo(.45, 2);
    pending.shift()!();
    await vi.advanceTimersByTimeAsync(600);
    expect(audios[0].volume).toBeLessThan(.02);
    expect(audios[1].volume).toBeGreaterThan(.25);
    player.cut("cloud-prologue");
    player.scene("lamps");
    player.scene("home");
    expect(audios[2].pause).toHaveBeenCalledOnce();
    pending.shift()!();
    await vi.advanceTimersByTimeAsync(4000);
    expect(audios[2].volume).toBe(0);
    expect(audios[0].volume).toBeCloseTo(.45, 2);
  } finally { player.dispose(); }
});
