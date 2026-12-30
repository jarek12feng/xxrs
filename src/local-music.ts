import { battleScores, eventScores, revealScores, storyFilms } from "./presentation/event-music";
import { endingScores } from "./nascent-journey/ending-sound-cues";
import { foundationMusic, travelMusic, grandScores, audioUrl } from "./foundation-audio";
// Original file score, loaded after app mount; mute/gesture/visibility gates apply.
export type MusicCue = keyof typeof musicNames;
export const musicNames = {
  ...grandScores,
  "cloud-prologue": "云门一瞥 · 药舟",
  "herb-ferry": "听松初雨 · 药乡来客",
  "cinema-foundation": "尘浮 · 筑基",
  "cinema-golden": "烛倾 · 凝丹",
  "cinema-wall": "云开 · 初见外海",
  "cinema-nascent": "听涛 · 雷尽婴成",
  "cinema-gate": "天门重现 · 回望药舟",
  "cinema-sluice": "一掌举江 · 旧界闸半开",
  "cinema-conclave": "万剑赴会 · 诸宗会谷",
  "cinema-river": "一袖平江 · 听松渡",
  "cinema-homecoming": "听松金钟 · 金丹真人归山",
  "cinema-heart": "一念照心 · 碎丹成婴",
  "cinema-north": "一滴悬潮 · 北台决战",
  "cinema-ascend": "门前泥印 · 飞升",
  "cinema-well": "井底回音 · 遗府",
  "cinema-vow": "灯下之约 · 结契",
  "cinema-farewell": "各赴前程 · 别曲",
  ...storyFilms,
  ...foundationMusic,
  ...travelMusic,
  ...endingScores,
  ...eventScores,
  "last-lamp": "灯尽山中 · 未竟长生",
  "lost-tide": "潮深未归 · 遗憾",
  "silent-thunder": "雷散人未归 · 天关",
  "foundation-rise": "道基初成 · 出关",
  "golden-rise": "丹成云开 · 出关",
  "nascent-rise": "婴成天阔 · 出关",
  home: "听松入定 · 洞府与归家",
  trial: "护路破阵 · 交锋",
  journey: "青山同行 · 山外行路",
  vista: "云海归灯 · 远望",
  mystery: "渡口未寄 · 雨夜与旧阵",
};
export function sceneMusic(name: string, shrineRelit = false): MusicCue {
  if (name === "再见那座山祠" && shrineRelit) return "home";
  const cues: Record<string, MusicCue> = {
    雨夜渡口: "mystery",
    听松渡口: "mystery",
    一封求助信: "mystery",
    雾林旧道: "mystery",
    废弃山祠: "trial",
    青嶂关: "trial",
    雾海回声阵: "trial",
    山口行营: "journey",
    山下坊市: "journey",
    归途上的药篓: "journey",
    灯下分路: "journey",
    雾生旧药圃: "journey",
    云外长路: "vista",
    云栈旅亭: "vista",
    旅亭来信: "mystery",
    不该到来的信: "mystery",
    无人的废驿: "mystery",
    灯还在等人: "mystery",
    再见那座山祠: "mystery",
    有人等你归来: "home",
  };
  return cues[name] ?? "home";
}
const flightPauseFadeMs = 128;

export function createLoopPlayer<Cue extends string>(
  initial: Cue,
  urlFor: (cue: Cue) => string,
  factory: (url: string) => HTMLAudioElement = (url) => new Audio(url),
  report: (message: string) => void = () => {},
  playback: (cue: Cue | null) => void = () => {},
  loopFor: (cue: Cue) => boolean = () => true,
  levelFor: (cue: Cue) => number = () => 1,
  quickFade: (cue: Cue) => boolean = () => false,
) {
  type Voice = {
    audio: HTMLAudioElement;
    cue: Cue;
    gain: number;
    level: number;
    envelope: number;
    pending: boolean;
    playId: number;
    release?: { at: number; gain: number };
  };
  const voices = new Set<Voice>();
  let sceneLevel: (() => number) | undefined;
  let selected: Cue = initial,
    enabled = false,
    hidden = false,
    unlocked = false,
    disposed = false;
  let volume = 0.45,
    ducked = false,
    lastTime = Date.now();
  let failed: Cue | undefined;
  // A cut releases ownership to the next scene, even if it requests the same
  // cue. A finished one-shot stays silent until a different cue or a restart.
  let stopped: "cut" | "finished" | undefined;
  let pauseFade: {
    timer: ReturnType<typeof setInterval>;
    tracks: Map<Voice, { gain: number; position: number }>;
  } | undefined;
  const active = () =>
    enabled && unlocked && !hidden && !disposed && volume > 0;
  function start() {
    if (
      !active() || stopped ||
      failed === selected ||
      [...voices].some((v) => v.cue === selected)
    )
      return;
    // Retain at most one outgoing track during a rapid scene change.
    while (voices.size >= 2)
      remove([...voices].sort((a, b) => a.gain - b.gain)[0]!);
    let audio: HTMLAudioElement;
    try {
      audio = factory(urlFor(selected));
    } catch {
      failed = selected;
      report("声音暂不能播放，请再次开启声音。");
      return;
    }
    const voice: Voice = { audio, cue: selected, level: levelFor(selected), envelope: 1, gain: 0, pending: true, playId: 0 };
    audio.loop = loopFor(selected);
    audio.preload = "auto";
    audio.volume = 0;
    voices.add(voice);
    const fail = () => {
      if (!voices.has(voice)) return;
      failed = voice.cue;
      remove(voice);
      report("配乐暂不能起，请再拨一次声音开关。");
    };
    audio.onerror = fail;
    if (!audio.loop) audio.onended = () => {
      if (!voices.has(voice)) return;
      remove(voice);
      if (voice.cue === selected) {
        stopped = "finished";
        playback(null);
      }
    };
    play(voice, fail);
  }
  function play(voice: Voice, fail: () => void) {
    const audio = voice.audio;
    const playId = ++voice.playId;
    voice.pending = true;
    void audio
      .play()
      .then(() => {
        if (playId !== voice.playId) return;
        if (!voices.has(voice) || !active()) {
          audio.pause();
          return;
        }
        voice.pending = false;
        playback(voice.cue);
        report("");
      })
      .catch(() => {
        if (playId === voice.playId) fail();
      });
  }
  function remove(v: Voice) {
    v.playId++;
    voices.delete(v);
    v.audio.muted = true;
    v.audio.volume = 0;
    v.audio.pause();
    v.audio.onerror = null;
    v.audio.onended = null;
    v.audio.removeAttribute("src");
    v.audio.load();
  }
  function clearPauseFade() {
    const fade = pauseFade;
    if (fade) clearInterval(fade.timer);
    pauseFade = undefined;
    return fade?.tracks;
  }
  function pauseVoices() {
    const fading = clearPauseFade();
    playback(null);
    for (const v of voices) {
      // Invalidate pending plays before pause can reject them.
      v.playId++;
      v.audio.pause();
      v.gain = 0;
      v.audio.volume = 0;
      const position = fading?.get(v)?.position;
      // The short tail lets the sound settle after the visuals have frozen.
      if (position !== undefined) v.audio.currentTime = position;
    }
  }
  function fadeToPause() {
    const tracks = new Map<Voice, { gain: number; position: number }>();
    for (const v of voices) {
      if (!v.pending && !v.audio.paused && v.gain > 0)
        tracks.set(v, { gain: v.gain, position: v.audio.currentTime });
    }
    if (!tracks.size) { pauseVoices(); return; }
    const started = Date.now();
    const timer = setInterval(() => {
      const remaining = 1 - (Date.now() - started) / flightPauseFadeMs;
      if (remaining <= 0) { pauseVoices(); return; }
      for (const [v, { gain }] of tracks) {
        if (!voices.has(v)) continue;
        v.gain = gain * remaining;
        v.audio.volume = v.gain;
      }
    }, 16);
    pauseFade = { timer, tracks };
  }
  function tick() {
    const dt = Math.min(0.1, (Date.now() - lastTime) / 1000);
    lastTime = Date.now();
    if (!active()) return;
    const ready = !!stopped || [...voices].some((v) => v.cue === selected && !v.pending);
    for (const v of voices) {
      // Skipping a journey releases the outgoing sound over a few ticks.
      // It must never restart or wait for the destination to finish loading.
      if (v.release) {
        const left = 1 - Math.max(0, lastTime - v.release.at) / flightPauseFadeMs;
        if (left <= 0) remove(v);
        else v.audio.volume = v.gain = v.release.gain * left;
        continue;
      }
      // A loading/resuming voice must not bank gain while its play promise is pending.
      if (v.pending) { v.gain = 0; v.audio.volume = 0; continue; }
      // Sample the shot's envelope on the mixer clock, without publishing each frame to Vue.
      // Keep the last shot level during a slow handoff. Dialogue and the
      // user's volume still apply independently to both voices.
      if (v.cue === selected) v.envelope = sceneLevel ? Math.min(1, Math.max(0, sceneLevel())) : 1;
      const ceiling = volume * v.envelope * v.level;
      const target = v.cue === selected || !ready ? ceiling * (ducked ? 0.3 : 1) : 0;
      // Smooth dialogue attenuation (0.3 s), gentle restoration and crossfades (~2 s).
      const tau = quickFade(selected) || quickFade(v.cue) ? .18
        : ducked && v.cue === selected ? 0.3 : 0.65;
      v.gain += (target - v.gain) * (1 - Math.exp(-dt / tau));
      if (v.envelope < 1) v.gain = Math.min(v.gain, ceiling);
      v.audio.volume = Math.max(0, Math.min(1, v.gain));
      if (ready && v.cue !== selected && v.gain < 0.001) remove(v);
    }
  }
  const timer = setInterval(tick, 40);
  return {
    position(cue: Cue) {
      if (!active() || cue !== selected) return;
      for (const voice of voices)
        if (voice.cue === cue) return voice.audio.currentTime;
    },
    scene(cue: Cue, restart = false, level?: () => number) {
      sceneLevel = level;
      if (cue !== selected || restart || stopped === "cut") {
        // A superseded load has no audible tail. Its late play() completion could
        // otherwise replace the now-playing label after a rapid skip back.
        for (const voice of voices) {
          if (voice.cue === cue ? restart || voice.release : voice.pending) remove(voice);
        }
        selected = cue;
        failed = undefined;
        stopped = undefined;
        // A quick return can reverse an unfinished fade without another play()
        // promise. Restore the label only for a voice already playing.
        if (active() && [...voices].some(v =>
          v.cue === cue && !v.pending && !v.audio.paused && !v.audio.ended
        )) {
          playback(cue);
          report("");
          return;
        }
        start();
      }
    },
    cut(cue: Cue, fade = false) {
      for (const voice of voices) {
        if (voice.cue !== cue) continue;
        if (fade && active() && !voice.pending && voice.gain > 0)
          voice.release = { at: Date.now(), gain: voice.gain };
        else remove(voice);
      }
      if (selected === cue) {
        stopped = "cut";
        playback(null);
      }
    },
    settings(on: boolean, level: number) {
      enabled = on;
      volume = Number.isFinite(level) ? Math.max(0, Math.min(1, level)) : 0.45;
      if (!on || volume === 0) {
        clearPauseFade();
        playback(null);
        for (const v of voices) remove(v);
      } else start();
    },
    duck(value: boolean) {
      ducked = value;
    },
    unlock() {
      if (disposed || !enabled || hidden) return;
      unlocked = true;
      failed = undefined;
      start();
    },
    hidden(value: boolean, fadeForFlight = false) {
      if (hidden === value) {
        if (hidden && !fadeForFlight && pauseFade) pauseVoices();
        return;
      }
      hidden = value;
      if (hidden) {
        if (fadeForFlight) fadeToPause();
        else pauseVoices();
      } else if (active()) {
        if (pauseFade) pauseVoices();
        for (const v of voices) if (v.cue !== selected) remove(v);
        for (const v of voices)
          play(v, () => {
            if (!voices.has(v)) return;
            remove(v);
            report("本地配乐已歇，拨动声音开关便可再起。");
          });
        start();
      }
    },
    dispose() {
      disposed = true;
      playback(null);
      clearPauseFade();
      clearInterval(timer);
      for (const v of voices) remove(v);
    },
  };
}

// The film masters average about 6 LU above the field tracks. Keep a little lift at the cut.
const filmLevel = 10 ** (-4 / 20);
const isFilm = (cue: MusicCue) => cue === "cloud-prologue" || cue.startsWith("cinema-");

export function createMusicPlayer(
  factory?: (url: string) => HTMLAudioElement,
  report?: (message: string) => void,
  playback?: (cue: MusicCue | null) => void,
) {
  return createLoopPlayer<MusicCue>(
    "home",
    audioUrl,
    factory,
    report,
    playback,
    cue => !Object.hasOwn(revealScores, cue) && !Object.hasOwn(travelMusic, cue) && !isFilm(cue) && cue !== "grand-first-flight" && cue !== "foundation-rise" && cue !== "golden-rise" && cue !== "nascent-rise",
    cue => isFilm(cue) ? filmLevel : cue === "cloud-road" || cue === "void-road" ? .74 : 1,
    cue => isFilm(cue) || cue === "grand-first-flight" || Object.hasOwn(battleScores, cue) || Object.hasOwn(revealScores, cue),
  );
}
