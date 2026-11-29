import { computed, onBeforeUnmount, shallowRef, watch } from "vue";
import type { State } from "../core";
import { conclaveRound, type ConclaveAction } from "../conclave/rules";
import { seaRound } from "../outer-sea/rules";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import { combatExchangeDuration } from "../scene2d/combat/sequence";
import { useBattleSettlement } from "../scene2d/combat/battle-settlement";
import { goldenCombat, type GoldenDomain } from "./presentation";

type GoldenMove = Extract<ConclaveAction, { kind: "move" }>;
export type GoldenBattleSnapshot = NonNullable<ReturnType<typeof goldenCombat>>;
type Close = { game: State; snapshot: GoldenBattleSnapshot };

export function useGoldenBattlePresentation(
  game: () => State,
  domain: GoldenDomain,
  onFinishing: (active: boolean) => void,
) {
  let submitted: { before: State; action: GoldenMove } | undefined;
  const { holding } = useBattleSettlement("story");
  const retained = shallowRef<Close | null>(null);
  const ending = useActorPlayback<Close>();
  const finishing = computed(() => !!ending.frame.value);
  const shown = computed(() => ending.frame.value ?? (holding.value ? retained.value : null));
  watch(finishing, onFinishing);
  watch(holding, active => { if (!active) retained.value = null; });
  onBeforeUnmount(() => onFinishing(false));

  watch(game, (after, before) => {
    ending.stop();
    retained.value = null;
    const move = submitted?.before === before ? submitted.action : undefined;
    submitted = undefined;
    if (goldenCombat(after, domain)) return;
    const previous = goldenCombat(before, domain);
    if (!previous) return;
    retained.value = { game: before, snapshot: previous };
    if (!move) return;
    const round = domain === "sea"
      ? seaRound(before, move.move, move.art)
      : conclaveRound(before, move.move, move.useHerbs, move.art);
    if (!round || round.outcome === "ongoing") return;
    const snapshot = {
      ...previous, effect: move.move, turn: round.battle.turn,
      player: round.battle.hp, enemy: round.battle.enemy,
    };
    const close = { game: before, snapshot };
    retained.value = close;
    ending.play([{ value: close, durationMs: combatExchangeDuration(snapshot, before.realm, move.art) }]);
  });

  return {
    held: computed(() => !!shown.value),
    game: computed(() => shown.value?.game ?? game()),
    snapshot: computed(() => shown.value?.snapshot ?? null),
    skip: ending.stop,
    submit(action: GoldenMove) { submitted = { before: game(), action }; },
  };
}
