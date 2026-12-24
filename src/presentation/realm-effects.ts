import type { InjectionKey } from "vue";
import type { Move } from "../combat";
import type { DutyKind } from "../qi-cultivation/duties";

export const workEffects = ["vein-flow", "tide-still", "rift-bind"] as const;
export const serviceEffects = { herbs: "stove-breath", watch: "ward-bell", copy: "stone-wheel" } as const satisfies Record<DutyKind, string>;
const responses = {
  herbs: ["stove-breath", "stove-cool", "pipe-seal"],
  watch: ["ward-bell", "ward-lift", "ward-cord"],
  copy: ["slip-set", "jade-chime", "two-slips"],
} as const;

export function serviceSound(duty: DutyKind, pressure: number, done: boolean) {
  if (done && duty === "watch") return "ward-link";
  if (done && duty === "copy") return "array-turn";
  return responses[duty][pressure]!;
}

export function stormSound(image: string, incoming: Move) {
  if (incoming === "discern") return image === "realm-actions/seal" ? "jade-chime" : "cloud-glint";
  if (image === "realm-actions/seal") return incoming === "guard" ? "thunder-seal" : "bronze-crack";
  if (incoming === "strike") return "cloud-split";
  return "storm-wyrm";
}
export const chimes = ["stone-gong","stone-shang","stone-jue","stone-zhi","stone-yu"] as const;
export const realmEffects = new Set([
  ...chimes,
  "edge-flight", "vine-return", "mirror-breath",
  "ridge-call", "spring-rill", "sky-cut", "sky-recoil", "well-guard", "well-cut", "well-fall", "well-dive", "well-wake", "first-vow", "ferry-reprise",
  "false-pivot", "years-return", "lamp-snap", "bamboo-answer", "old-thunder", "leaf-crush", "mist-lift", "linen-knot",
  "gate-awake", "gate-edge", "gate-flow", "gate-pulse", "gate-answer",
  ...workEffects, ...Object.values(serviceEffects), ...Object.values(responses).flat(),
  "ward-link", "array-turn", "boat-home", "thunder-seal", "storm-wyrm", "cloud-glint", "cloud-split", "bronze-crack",
] as const);
export type RealmEffect = typeof realmEffects extends Set<infer T> ? T : never;
export const realmEffectFiles: ReadonlySet<string> = realmEffects;
export const stopRealmSoundKey: InjectionKey<(effect: RealmEffect) => void> = Symbol("stop-realm-action");
export const realmSoundKey: InjectionKey<(effect: RealmEffect) => void> = Symbol("realm-action");
