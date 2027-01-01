import { audioUrl } from "./foundation-audio";
import type { SoundCue } from "./sound-cues";

export interface EffectOptions { channel?: string; gain?: number }
export const effectGain = (options: EffectOptions = {}) => Number.isFinite(options.gain) ? Math.max(0, Math.min(1, options.gain!)) : 1;

// Bounded, gesture-gated file voices. Never reads game state or delays saving.
export function createFileEffects(
  factory: (url: string) => HTMLAudioElement = (url) => new Audio(url),
) {
  const voices = new Set<HTMLAudioElement>();
  const kinds = new WeakMap<HTMLAudioElement, SoundCue>();
  const channels = new WeakMap<HTMLAudioElement, string>();
  const gains = new WeakMap<HTMLAudioElement, number>();
  const tails = new Map<HTMLAudioElement, ReturnType<typeof setInterval>>();
  const primed = new Map<SoundCue, HTMLAudioElement>();
  const deadlines = new Map<HTMLAudioElement, ReturnType<typeof setTimeout>>();
  let enabled = false,
    unlocked = false,
    hidden = false,
    disposed = false,
    volume = 0;
  const active = () =>
    enabled && unlocked && !hidden && !disposed && volume > 0;
  function releaseMedia(audio: HTMLAudioElement) {
    clearTimeout(deadlines.get(audio));
    deadlines.delete(audio);
    clearInterval(tails.get(audio));
    tails.delete(audio);
    audio.onended = audio.onerror = null;
    audio.muted = true;
    audio.volume = 0;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
  }
  function remove(audio: HTMLAudioElement) {
    if (voices.delete(audio)) releaseMedia(audio);
  }
  function clearPrimed() {
    for (const audio of primed.values()) releaseMedia(audio);
    primed.clear();
  }
  function release(audio: HTMLAudioElement) {
    if (audio.paused || !audio.currentTime || !active()) return remove(audio);
    if (tails.has(audio)) return;
    const start = Date.now(), level = audio.volume;
    tails.set(audio, setInterval(() => {
      const left = 1 - (Date.now() - start) / 96;
      if (left <= 0) return remove(audio);
      audio.volume = Math.min(audio.volume, level * left);
    }, 16));
  }
  function stop() {
    clearPrimed();
    for (const audio of voices) remove(audio);
  }
  return {
    // Warm each distinct accent of this shot once, while its art loads.
    primeCinema(cues: readonly SoundCue[]) {
      clearPrimed();
      if (!active()) return;
      for (const cue of cues) {
        if (primed.has(cue)) continue;
        try {
          const audio = factory(audioUrl(cue));
          audio.preload = "auto";
          primed.set(cue, audio);
        } catch { /* A normal cue can retry at the frame. */ }
      }
    },
    settings(on: boolean, level: number) {
      enabled = on;
      volume = Number.isFinite(level) ? Math.max(0, Math.min(1, level)) : 0;
      if (!active()) stop();
      else for (const audio of voices) {
        const level = volume * (gains.get(audio) ?? 1);
        audio.volume = tails.has(audio) ? Math.min(audio.volume, level) : level;
      }
    },
    unlock() {
      unlocked = true;
    },
    hidden(value: boolean) {
      hidden = value;
      if (hidden) stop();
    },
    cue(kind: SoundCue, options: EffectOptions = {}) {
      if (!active()) return;
      // A scene action replaces the previous action in its lane, even across cue types.
      if (options.channel) for (const audio of voices) if (channels.get(audio) === options.channel) {
        // Fast turns can replace a sustained note before the next clip is audible.
        const previous = kinds.get(audio);
        const battleTail = (options.channel === "first-volume" || options.channel === "second-volume")
          && (previous === "strike" || previous === "guard" || previous === "discern" || previous === "failure");
        if (options.channel === "cinema" || battleTail) release(audio);
        else remove(audio);
      }
      if (voices.size >= 6) remove(voices.values().next().value!);
      try {
        const cinema = options.channel === "cinema";
        const audio = (cinema && primed.get(kind)) || factory(audioUrl(kind));
        if (cinema) primed.delete(kind);
        audio.volume = volume * effectGain(options);
        gains.set(audio, effectGain(options));
        if (options.channel) channels.set(audio, options.channel);
        audio.preload = "auto";
        voices.add(audio);
        kinds.set(audio, kind);
        audio.onended = audio.onerror = () => remove(audio);
        // A decoder missing its beat must not replay it over the next impact.
        if (cinema) deadlines.set(audio, setTimeout(() => {
          deadlines.delete(audio);
          if (!audio.currentTime) remove(audio);
        }, 350));
        void audio
          .play()
          .then(() => {
            clearTimeout(deadlines.get(audio));
            deadlines.delete(audio);
            if (!voices.has(audio) || !active()) audio.pause();
          })
          .catch(() => remove(audio));
      } catch {
        /* Missing audio must not interrupt the game. */
      }
    },
    stopChannel(channel: string) {
      if (channel === "cinema") clearPrimed();
      for (const audio of voices) if (channels.get(audio) === channel) {
        if (channel === "cinema") release(audio);
        else remove(audio);
      }
    },
    stopCue(kind: SoundCue) {
      for (const audio of voices) if (kinds.get(audio) === kind) remove(audio);
    },
    dispose() {
      disposed = true;
      stop();
    },
  };
}
