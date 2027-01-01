import { createLoopPlayer, type MusicCue } from "./local-music";
import { audioUrl, type AmbientCue } from "./foundation-audio";
import { effectGain, type EffectOptions, type createFileEffects } from "./file-effects";
import { soundCues, type SoundCue } from "./sound-cues";
// Procedural local soundscape. This module never reads or writes game state/RNG.
export type SoundMood = "rain" | "mist" | "warm" | "moon";
export interface SoundSettings {
  enabled: boolean;
  ambience: number;
  effects: number;
}
const defaults: SoundSettings = {
  enabled: false,
  ambience: 0.25,
  effects: 0.35,
};
// Match exposed wind and water loops to the quieter mountain wind.
// Apply the trim per voice so the outgoing ambience keeps its own level.
const ambienceLevels: Partial<Record<AmbientCue, number>> = {
  "wind-chimes": .30,
  "snow-wind": .28,
  "open-sea": .50,
  waterside: .44,
};
export function soundSettings(raw: string | null): SoundSettings {
  try {
    const x = JSON.parse(raw || "null");
    if (!x || typeof x.enabled !== "boolean") return { ...defaults };
    const volume = (n: unknown, fallback: number) =>
      typeof n === "number" && Number.isFinite(n)
        ? Math.max(0, Math.min(1, n))
        : fallback;
    return {
      enabled: x.enabled,
      ambience: volume(x.ambience, defaults.ambience),
      effects: volume(x.effects, defaults.effects),
    };
  } catch {
    return { ...defaults };
  }
}
export function createSoundscape(
  factory: () => AudioContext = () => new AudioContext(),
  files?: ReturnType<typeof createFileEffects>,
  ambientFactory?: (url: string) => HTMLAudioElement,
) {
  const ambient = files
    ? createLoopPlayer<AmbientCue>(
        "wind-chimes", audioUrl, ambientFactory, undefined, undefined, undefined,
        cue => ambienceLevels[cue] ?? 1,
      )
    : undefined;
  let ambientCue: AmbientCue | null = null;
  let proceduralAmbience = true;
  let ctx: AudioContext | undefined, bed: AudioBufferSourceNode | undefined;
  let filter: BiquadFilterNode | undefined, ambientGain: GainNode | undefined;
  let enabled = false,
    hidden = false,
    disposed = false,
    unlocked = false;
  let ambience = defaults.ambience,
    effects = defaults.effects;
  let mood: SoundMood = "moon", ducked = false;
  const voices = new Set<OscillatorNode>();
  const kinds = new WeakMap<OscillatorNode, SoundCue>();
  const channels = new WeakMap<OscillatorNode, string>();
  const available = () => ctx && unlocked && enabled && !hidden && !disposed;
  function stopAtmosphere() {
    bed?.stop();
    bed?.disconnect();
    bed = undefined;
    filter?.disconnect();
    filter = undefined;
    ambientGain?.disconnect();
    ambientGain = undefined;
  }
  function silence() {
    stopAtmosphere();
    for (const v of voices) {
      v.stop();
      v.disconnect();
    }
    voices.clear();
  }
  function atmosphere() {
    if (!available() || !ctx || bed || !proceduralAmbience || ambience === 0) return;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    // Deterministic synthetic noise; independent of the player's seed.
    let seed = 731;
    for (let i = 0; i < samples.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      samples[i] = ((seed / 4294967296) * 2 - 1) * 0.35;
    }
    bed = ctx.createBufferSource();
    bed.buffer = buffer;
    bed.loop = true;
    filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = { rain: 1600, mist: 450, warm: 220, moon: 700 }[
      mood
    ];
    ambientGain = ctx.createGain();
    ambientGain.gain.setValueAtTime(0, ctx.currentTime);
    ambientGain.gain.linearRampToValueAtTime(
      ambience * 0.18 * (ducked ? 0.3 : 1),
      ctx.currentTime + 0.5,
    );
    bed.connect(filter);
    filter.connect(ambientGain);
    ambientGain.connect(ctx.destination);
    bed.start();
  }
  async function sync() {
    if (!ctx || disposed) return;
    try {
      if (enabled && !hidden && unlocked) {
        await ctx.resume();
        if (available()) atmosphere();
        else {
          silence();
          if (ctx.state !== "closed") await ctx.suspend();
        }
      } else {
        silence();
        if (ctx.state !== "closed") await ctx.suspend();
      }
    } catch {
      /* Audio unavailable must never block play or saving. */
    }
  }
  return {
    async unlock() {
      if (!enabled || hidden || disposed) return false;
      try {
        ctx ??= factory();
        unlocked = true;
        files?.unlock();
        ambient?.unlock();
        await sync();
        return ctx.state === "running";
      } catch {
        unlocked = false;
        return false;
      }
    },
    settings(next: SoundSettings) {
      files?.settings(next.enabled, next.effects);
      ambient?.settings(next.enabled && ambientCue !== null, next.ambience);
      enabled = next.enabled;
      ambience = next.ambience;
      effects = next.effects;
      if (!enabled || ambience === 0) silence();
      if (ambientGain && ctx)
        ambientGain.gain.setTargetAtTime(
          ambience * 0.18 * (ducked ? 0.3 : 1),
          ctx.currentTime,
          0.15,
        );
      void sync();
    },
    duck(value: boolean) {
      ducked = value;
      ambient?.duck(value);
      if (ambientGain && ctx) ambientGain.gain.setTargetAtTime(ambience * .18 * (value ? .3 : 1), ctx.currentTime, value ? .3 : .65);
    },
    scene(next: SoundMood, cue: AmbientCue | null = null, music?: MusicCue) {
      mood = next;
      const outgoing = ambientCue;
      ambientCue = cue;
      // Keep rests in the authored mixes quiet. Explicit location ambience still plays.
      proceduralAmbience = !cue && !music;
      if (!proceduralAmbience) stopAtmosphere();
      if (cue) ambient?.scene(cue);
      if (cue) ambient?.settings(enabled, ambience);
      else if (outgoing) ambient?.cut(outgoing, true);
      if (unlocked) ambient?.unlock();
      void sync();
      if (filter && ctx)
        filter.frequency.setTargetAtTime(
          { rain: 1600, mist: 450, warm: 220, moon: 700 }[mood],
          ctx.currentTime,
          0.6,
        );
    },
    hidden(value: boolean) {
      hidden = value;
      files?.hidden(value);
      ambient?.hidden(value);
      void sync();
    },
    primeCinema(cues: readonly SoundCue[]) {
      files?.primeCinema(cues);
    },
    cue(kind: SoundCue, options: EffectOptions = {}) {
      if (!available() || !ctx || effects === 0) return;
      // Rapid circulation inputs and the first advancement breath form one phrase.
      if (!options.channel && (kind === "cultivate" || kind === "minor-gather"))
        options = { ...options, channel: "circulation" };
      if (files) {
        files.cue(kind, options);
        return;
      }
      if (options.channel) for (const voice of voices) if (channels.get(voice) === options.channel) {
        voices.delete(voice); voice.stop(); voice.disconnect();
      }
      if (voices.size > 8) return;
      const pattern = soundCues[kind as keyof typeof soundCues] ?? soundCues.discovery;
      const { notes, wave, duration, spacing } = pattern;
      notes.forEach((frequency, i) => {
        const c = ctx!,
          voice = c.createOscillator(),
          gain = c.createGain(),
          start = c.currentTime + ("starts" in pattern ? pattern.starts[i]! : i * spacing);
        voice.type = wave;
        voice.frequency.value = frequency;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(effects * effectGain(options) * 0.09, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        voice.connect(gain);
        gain.connect(c.destination);
        voices.add(voice);
        kinds.set(voice, kind);
        if (options.channel) channels.set(voice, options.channel);
        voice.onended = () => {
          voices.delete(voice);
          voice.disconnect();
          gain.disconnect();
        };
        voice.start(start);
        voice.stop(start + duration + 0.05);
      });
    },
    stopChannel(channel: string) {
      files?.stopChannel(channel);
      for (const voice of voices) if (channels.get(voice) === channel) {
        voices.delete(voice); voice.stop(); voice.disconnect();
      }
    },
    stopCue(kind: SoundCue) {
      files?.stopCue(kind);
      for (const voice of voices) if (kinds.get(voice) === kind) {
        voices.delete(voice); voice.stop(); voice.disconnect();
      }
    },
    dispose() {
      disposed = true;
      files?.dispose();
      ambient?.dispose();
      silence();
      void ctx?.close().catch(() => {});
    },
  };
}
