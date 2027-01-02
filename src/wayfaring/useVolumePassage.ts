import {
  balances,
  volumeResult,
  volumeFight,
  type ChoiceContext,
  type VolumeResultData,
} from "../presentation/volume-result";
import { inject, nextTick, shallowRef, watch, type Ref } from "vue";
import { volumeFinishKey } from "../presentation/use-volume-finish";
import type { Intent, State } from "../world";
import type { SoundCue } from "../sound-cues";
import { volumeDeparture, volumePassage, type Passage } from "./volume-passage";
import { dailyAction, type DailyAction } from "../presentation/volume-practice";
import { approachingBattle } from "../presentation/battle-approach";
import { useSceneBackdrop } from "../presentation/scene-backdrop";

// Capture the visible departure before dispatch. Only a published save during
// that command can start playback, never a reload or a rejected choice.
export function useVolumePassage(
  props: {
    game: State;
    paused?: boolean;
    act: (intent: Intent, accent?: SoundCue) => Promise<boolean>;
  },
  image: () => string,
  frame: () => { title: string; actor?: string },
  dock: Ref<HTMLElement | undefined>,
  options: () => readonly { id: string; text: string }[] = () => [],
  visitor?: () => ChoiceContext["visitor"],
) {
  const daily = shallowRef<DailyAction>();
  const receipt = shallowRef("");
  let performing: { action: string; start?: State } | undefined;
  // A film may retain its opening frame until after the command has returned.
  let chosen: ChoiceContext | undefined;
  const result = shallowRef<VolumeResultData>();
  const readResult = shallowRef(false);
  const closing = inject(volumeFinishKey, null);
  if (closing)
    watch(closing.finish, (field) => {
      if (!field?.result || field.before !== props.game) return;
      const choice = chosen;
      chosen = undefined; // Publishing the next scene must not open a second receipt.
      if (choice?.before === field.before)
        result.value = volumeResult(choice, field.result, "");
      if (!result.value) closing.confirm();
    });
  const balance = shallowRef("");
  const prepared = shallowRef(false);
  let returningFrom: State | undefined;
  async function acknowledge() {
    // A complete receipt has already shown the story and the actual delta.
    // Preserve the field report for a held fight with a separate replay.
    readResult.value = !!(result.value?.destination || result.value?.returnLabel);
    result.value = undefined;
    if (closing?.finish.value?.result) {
      if (readResult.value) returningFrom = props.game;
      closing.confirm();
      // The originating command unlocks the dock once the stage has changed.
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => resolve()),
      );
      if (props.paused || document.activeElement !== document.body) return;
    } else await nextTick();
    dock.value
      ?.querySelector<HTMLButtonElement>("[data-step]:enabled")
      ?.focus({ preventScroll: true });
  }
  watch(
    () => props.paused,
    (paused) => {
      if (paused) {
        daily.value = undefined;
        approach.value = undefined;
      }
    },
  );
  const approach = shallowRef<{ from: string; to: string; sign: string }>();
  const firstFlight = shallowRef(false);
  const passage = shallowRef<Passage>();
  // Report the actual location, never the route preview or a flight in progress.
  useSceneBackdrop(
    () =>
      result.value?.image ??
      (firstFlight.value || passage.value
        ? ""
        : (daily.value?.image ?? image())),
  );
  let departure: { action: string; image: string; title: string } | undefined;
  watch(
    () => props.game,
    (game, old) => {
      daily.value = undefined;
      readResult.value = returningFrom === old;
      returningFrom = undefined;
      const v = game.qiJourney.volume;
      const previous = old.qiJourney.volume;
      // Only carry the chosen words across the step they actually settled.
      const current = chosen?.before === old ? chosen : undefined;
      const label = current?.label;
      chosen = undefined;
      result.value = current
        ? volumeResult(current, game, frame().title)
        : undefined;
      receipt.value = "";
      balance.value = "";
      prepared.value = false;
      if (
        current &&
        previous &&
        v &&
        previous.step + 1 === v.step &&
        game.life === old.life &&
        !volumeFight(old) &&
        !volumeFight(game)
      ) {
        prepared.value = current.action.startsWith("insight-");
        if (
          label && !prepared.value &&
          (v.feedback || v.last) &&
          !v.feedback.includes(label) &&
          !v.last.startsWith(label) &&
          label.length <= 22 &&
          !label.includes("“")
        )
          receipt.value = label.replace(/\s*·\s*\d+\s*月$/, "");
        if (
          !result.value &&
          (old.stones !== game.stones || old.pills !== game.pills) &&
          (previous.scene === "gear" ||
            game.stones < old.stones ||
            game.pills !== old.pills)
        )
          balance.value = balances(old, game);
      }
      approach.value = undefined;
      if (!departure) {
        const sign = current && approachingBattle(old, game);
        if (current && sign && !props.paused && !document.hidden &&
            !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
          approach.value = { from: current.image, to: image(), sign };
          return;
        }
        if (
          (!result.value || result.value.departure) &&
          performing &&
          !props.paused &&
          !document.hidden &&
          !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
        )
          daily.value = dailyAction(
            old,
            game,
            performing.action,
            performing.start,
            label,
          );
        return;
      }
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
  async function act(action: string, accent?: SoundCue, start?: State) {
    if (result.value || approach.value) return false;
    performing = { action, start };
    const game = props.game;
    chosen = {
      before: game,
      image: image(),
      title: frame().title,
      actor: frame().actor,
      visitor: visitor?.(),
      action,
      label: options().find((item) => item.id === action)?.text,
    };
    if (
      volumeDeparture(game, action) &&
      !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    )
      departure = { action, image: image(), title: frame().title };
    let ok = false;
    try {
      ok = await props.act(
        { type: "volume", step: props.game.qiJourney.volume!.step, action },
        accent,
      );
      return ok;
    } finally {
      if (!ok) chosen = undefined;
      departure = undefined;
      performing = undefined;
    }
  }
  async function landed() {
    approach.value = undefined;
    firstFlight.value = false;
    passage.value = undefined;
    await nextTick();
    dock.value
      ?.querySelector<HTMLButtonElement>("[data-step]:not(:disabled)")
      ?.focus({ preventScroll: true });
  }
  return {
    passage,
    approach,
    firstFlight,
    act,
    landed,
    daily,
    receipt,
    balance,
    prepared,
    readResult,
    result,
    acknowledge,
  };
}
