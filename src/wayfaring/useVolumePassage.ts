import { nextTick, shallowRef, watch, type Ref } from "vue";
import type { Intent, State } from "../world";
import type { SoundCue } from "../sound-cues";
import { volumeDeparture, volumePassage, type Passage } from "./volume-passage";

// Capture the visible departure before dispatch. Only a published save during
// that command can start playback, never a reload or a rejected choice.
export function useVolumePassage(
  props: {
    game: State;
    act: (intent: Intent, accent?: SoundCue) => Promise<boolean>;
  },
  image: () => string,
  frame: () => { title: string; actor?: string },
  dock: Ref<HTMLElement | undefined>,
) {
  const firstFlight = shallowRef(false);
  const passage = shallowRef<Passage>();
  let departure: { action: string; image: string; title: string } | undefined;
  watch(
    () => props.game,
    (game, old) => {
      if (!departure) return;
      if (
        old.second?.scene === "oath" &&
        game.second?.scene === "ferry" &&
        game.realm === 1 &&
        old.life === game.life &&
        game.status === "alive"
      ) {
        firstFlight.value = true;
        return;
      }
      passage.value = volumePassage(
        old,
        game,
        departure.action,
        departure.image,
        image(),
        departure.title,
        !!frame().actor,
      );
    },
  );
  async function act(action: string, accent?: SoundCue) {
    const game = props.game;
    if (
      volumeDeparture(game, action) &&
      !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    )
      departure = { action, image: image(), title: frame().title };
    try {
      return await props.act(
        { type: "volume", step: props.game.qiJourney.volume!.step, action },
        accent,
      );
    } finally {
      departure = undefined;
    }
  }
  async function landed() {
    firstFlight.value = false;
    passage.value = undefined;
    await nextTick();
    dock.value
      ?.querySelector<HTMLButtonElement>("[data-step]:not(:disabled)")
      ?.focus({ preventScroll: true });
  }
  return { passage, firstFlight, act, landed };
}
