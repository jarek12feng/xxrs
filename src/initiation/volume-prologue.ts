import type { State } from "../world";
import type { SoundCue } from "../sound-cues";

export const prologues = {
  foundation: {
    lines: ["剑还未入鞘，忽地颤了三声。", "我按住剑穗，朝山外望去。", "三道剑光，先后越过青嶂。"],
    enter: "看那三道剑光", cue: "sword-passing", gain: .28,
  },
  golden: {
    lines: ["无名渡上，水痕还未合拢。", "一柄传剑从云壁前折了回来。", "剑穗上，系着听松山的青线。"],
    enter: "细看传剑", cue: "ward-bell", gain: .3,
  },
  emergence: {
    lines: ["青石渡的钟声还在耳边。", "我睁开眼，千里江山历历在目。", "一缕神念，已随江水远去。"],
    enter: "循念望去", cue: "veil-slip", gain: .26,
  },
  heaven: {
    lines: ["旧闸半开，一线天光落在掌中。", "神念穿过那道缝隙。", "我抬手，指尖却仍在人间。"],
    enter: "推演破界之法", cue: "stone-echo", gain: .33,
  },
} as const satisfies Record<string, { lines: readonly string[]; enter: string; cue: SoundCue; gain: number }>;
export type VolumePrologue = keyof typeof prologues;

// These are first arrivals, not realm numbers. The first flight and the
// moon on the river still belong to the volumes in which they were earned.
export function enteredVolume(old: State, next: State): VolumePrologue | undefined {
  if (old.life !== next.life || next.social.gender !== "male" ||
      old.status !== "alive" || next.status !== "alive") return;
  if (!old.second && old.qiJourney.volume?.scene === "land" && next.second?.scene === "peak")
    return "foundation";
  if (!old.high && old.second?.scene === "river" && next.high?.scene === "return")
    return "golden";
  if (old.high?.scene === "afterbolt" && next.high?.scene === "emerge")
    return "emergence";
  if (old.high?.scene === "summit" && next.high?.scene === "late")
    return "heaven";
}
