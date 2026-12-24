import { earnedName } from "../techniques/earned";
import { computed, onBeforeUnmount, shallowRef, watch } from "vue";
import { committedHealing } from "../presentation/committed-healing";
import type { State } from "../core";
import { conclaveRound, type ConclaveAction } from "../conclave/rules";
import { seaRound } from "../outer-sea/rules";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import { combatExchangeDuration } from "../scene2d/combat/sequence";
import { provideBattleTempo } from "../scene2d/combat/battle-tempo";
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
  const tempo = provideBattleTempo();
  const retained = shallowRef<Close | null>(null);
  const ending = useActorPlayback<Close>();
  const healing = shallowRef<number>();
  const art = shallowRef<GoldenMove["art"]>();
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
    const live = domain === "sea" ? after.outerSea.duel : after.conclave.duel;
    art.value = move?.art;
    const freeGuard = domain === "conclave" && move?.move === "guard" && before.tideStudy?.form === "spring";
    const round = !move || (live && before.herbs <= after.herbs && !freeGuard) ? null
      : domain === "sea"
        ? seaRound(before, move.move, move.art)
        : conclaveRound(before, move.move, move.useHerbs, move.art);
    healing.value = committedHealing(round, live, before.herbs - after.herbs);
    if (live) return;
    const previous = goldenCombat(before, domain);
    if (!previous) return;
    retained.value = { game: before, snapshot: previous };
    if (!move) return;
    if (!round || round.outcome === "ongoing") return;
    const snapshot = {
      ...previous, technique:earnedName(round.exchange.note), effect: move.move, turn: round.battle.turn,
      player: round.battle.hp, enemy: round.battle.enemy,
    };
    const close = { game: before, snapshot };
    retained.value = close;
    if (tempo.rate.value) ending.play([{ value: close, durationMs: combatExchangeDuration(snapshot, before.realm, move.art) / tempo.rate.value }]);
  });

  return {
    art, healing,
    held: computed(() => !!shown.value),
    game: computed(() => shown.value?.game ?? game()),
    snapshot: computed(() => shown.value?.snapshot ?? null),
    skip: ending.stop,
    submit(action: GoldenMove) { submitted = { before: game(), action }; },
  };
}
