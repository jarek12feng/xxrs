import { inject, provide, shallowRef, watch, type InjectionKey } from "vue";
import type { ActionReceipt } from "../action-feedback";
import type { revealScores } from "./event-music";

type RealmScore = "grand-realm" | "grand-golden";
type Reveal = keyof typeof revealScores | RealmScore;
const key: InjectionKey<(cue: Reveal) => () => void> = Symbol("reveal-score");

export function revealMusic(receipt: ActionReceipt): Reveal | undefined {
  const milestone = receipt.milestone;
  if (milestone?.kind === "champion") return "top-of-the-roll";
  if (milestone?.kind === "ceremony")
    return milestone.formal ? "honoured-guests" : "shared-tea";
  const moment = receipt.advancement?.moment;
  if (!milestone && moment?.realm === 0 && moment.stage === 1)
    return "first-orbit";
}

export function provideRevealMusic(cut: (cue: Reveal) => void) {
  const current = shallowRef<Reveal>();
  provide(key, (cue) => {
    current.value = cue;
    return () => {
      // Let the looping result bed crossfade into the field. Short stings end on the cut.
      if (cue !== "grand-realm" && cue !== "grand-golden") cut(cue);
      current.value = undefined;
    };
  });
  return current;
}

// Only the visible, newly earned summary owns the full arrangement. Screenings
// have their own timed cuts and can finish normally or be skipped.
export function useRealmResultMusic(visible: () => boolean, score: RealmScore = "grand-realm") {
  const play = inject(key, null);
  if (play) watch(visible, (show, _, cleanup) => {
    if (show) cleanup(play(score));
  }, { flush: "sync" });
}

// Follow the actual frame lifetime, including skips and reduced motion. A static
// result may remain on screen indefinitely without holding the field music back.
export function useRevealMusic(receipt: ActionReceipt, running: () => boolean) {
  const play = inject(key, null);
  const cue = revealMusic(receipt);
  if (cue && play)
    watch(
      running,
      (active, _, cleanup) => {
        if (active) cleanup(play(cue));
      },
      { flush: "sync" },
    );
}
