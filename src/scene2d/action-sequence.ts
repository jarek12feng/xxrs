import { rescueBeats } from "./rescue-beats";
import {
  createPlayback,
  type PlaybackEnd,
} from "../presentation/actor-action/playback";
/** Ephemeral presentation only: callers must supply successfully persisted snapshots. */
export interface ActionSnapshot {
  prepared: boolean;
  rescued: boolean;
  method?: "none" | "medicine" | "guide" | "ward";
}
export type ActionSequence = "medicine" | "guide" | "ward" | "rescue";
export type ActionPhase =
  | "gather"
  | "grind"
  | "warm"
  | "seal"
  | "tie"
  | "agree"
  | "breathe"
  | "brace"
  | "receive"
  | "escape";
export interface ActionFrame {
  sequence: ActionSequence;
  phase: ActionPhase;
  label: string;
  durationMs: number;
  method?: ActionSnapshot["method"];
  index: number;
}
export type ActionEndReason = PlaybackEnd;
interface SequenceOptions<Timer> {
  initial: ActionSnapshot;
  quay?: boolean;
  reduced: boolean | (() => boolean);
  /** Schedule asynchronously, returning a handle that cancel can release. */
  schedule: (delayMs: number, callback: () => void) => Timer;
  cancel: (timer: Timer) => void;
  onFrame: (frame: ActionFrame) => void;
  /** Restore the persisted final appearance; never dispatch a game command here. */
  onEnd: (sequence: ActionSequence, reason: ActionEndReason) => void;
}
const quayMedicine = [
  ["grind", "揉开甜叶", 1100],
  ["warm", "叶汁洗去青瘴", 1250],
  ["seal", "系紧药包", 1250],
] as const;
export const quaySounds: Record<string, import("../sound-cues").SoundCue> = {
  [quayMedicine[0][1]]: "leaf-crush",
  [quayMedicine[1][1]]: "mist-lift",
  [quayMedicine[2][1]]: "linen-knot",
};
const frames: Record<
  ActionSequence,
  readonly (readonly [ActionPhase, string, number])[]
> = {
  medicine: [
    ["gather", "取药", 1250],
    ["grind", "研药", 1450],
    ["warm", "温药", 2700],
    ["seal", "封装", 1700],
  ],
  guide: [
    ["tie", "绳上轻轻动了两下", 700],
    ["agree", "陆迟把绳放松，回了你的信号", 700],
  ],
  ward: [["breathe", "余音落尽，肩背的灵气渐渐合拢", 1750]],
  rescue: [
    ["brace", "稳住阵门", 700],
    ["receive", "接应药工", 850],
    ["escape", "退到安全处", 750],
  ],
};

/** Reloaded completion is the baseline, not a fresh action. Rescue supersedes preparation. */
export function savedActionTransition(
  before: ActionSnapshot,
  after: ActionSnapshot,
): ActionSequence | undefined {
  if (!before.rescued && after.rescued) return "rescue";
  if (
    !before.prepared &&
    after.prepared &&
    after.method &&
    after.method !== "none"
  )
    return after.method;
  return undefined;
}

export function createActionSequence<Timer>(options: SequenceOptions<Timer>) {
  let saved = { ...options.initial };
  let active: ActionSequence | undefined,
    disposed = false;
  const player = createPlayback<ActionFrame, Timer>({
    schedule: options.schedule,
    cancel: options.cancel,
    reduced: () =>
      typeof options.reduced === "function"
        ? options.reduced()
        : options.reduced,
    show: options.onFrame,
    end: (reason) => {
      const sequence = active;
      active = undefined;
      if (sequence) options.onEnd(sequence, reason);
    },
  });
  return {
    get active() {
      return active;
    },
    sync(next: ActionSnapshot) {
      if (disposed) return;
      const sequence = savedActionTransition(saved, next);
      saved = { ...next };
      if (!sequence) return;
      player.stop("replaced");
      if (disposed) return;
      active = sequence;
      const shots: (typeof frames)[ActionSequence] =
        options.quay && sequence === "medicine"
          ? quayMedicine
          : frames[sequence];
      const method =
        sequence === "rescue" && next.method !== "none"
          ? next.method
          : undefined;
      player.play(
        shots.map(([phase, text, ms], index) => {
          const durationMs = method ? [1150, 1300, 1100][index]! : ms;
          const label = method ? rescueBeats[method][index]! : text;
          return {
            durationMs,
            value: {
              sequence,
              phase,
              label,
              durationMs,
              index,
              ...(method && { method }),
            },
          };
        }),
      );
    },
    skip() {
      player.stop();
    },
    dispose() {
      if (!disposed) {
        disposed = true;
        player.dispose();
      }
    },
  };
}
