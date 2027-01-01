import { onBeforeUnmount, provide, shallowRef, type InjectionKey, type ShallowRef } from "vue";
import type { State } from "../world";
import { volumeFinish } from "./volume-result";

type Closing = {
  before: State;
  kind: "win" | "loss";
  duration: number;
  result?: State;
};

export const volumeFinishKey: InjectionKey<{
  finish: ShallowRef<Closing | undefined>;
  confirm: () => void;
}> = Symbol("volume finish");

// Saving, finishing the stroke and leaving the field are separate moments.
// A skip reveals the receipt. Only acknowledging it releases the scene.
export function useVolumeFinish() {
  const finish = shallowRef<Closing>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let reveal: (() => void) | undefined;
  let release: (() => void) | undefined;
  function skip() { reveal?.(); }
  function confirm() {
    clearTimeout(timer);
    reveal = undefined;
    release?.();
    release = undefined;
    finish.value = undefined;
  }
  provide(volumeFinishKey, { finish, confirm });
  onBeforeUnmount(confirm);

  function hold(before: State, after: State, action: string, swift: boolean) {
    const kind = volumeFinish(before, after, action);
    if (!kind) return;
    const still = document.hidden || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const duration = still ? 0 : action === "auto" && swift ? 220 : 420;
    const field: Closing = { before, kind, duration };
    finish.value = field;
    return new Promise<void>(resolve => {
      release = resolve;
      reveal = () => {
        clearTimeout(timer);
        reveal = undefined;
        finish.value = { ...field, result: after };
      };
      if (duration) timer = setTimeout(skip, duration);
      else skip();
    });
  }
  return { finish, hold, skip, confirm };
}
