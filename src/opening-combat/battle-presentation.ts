import { onBeforeUnmount, shallowRef, watch } from "vue";
import type { Intent, State } from "../core";
import type { CombatArt, Move } from "../combat";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import { combatExchangeDuration, type CombatSnapshot } from "../scene2d/combat/sequence";
import { rescueEnemy, rescueExchange } from "./rules";
import { provideBattleTempo } from "../scene2d/combat/battle-tempo";

export type RescueSnapshot = CombatSnapshot & { tell: Move };

export function rescueSnapshot(game: State): RescueSnapshot | null {
  const duel = game.adventure.rescue;
  if (!duel) return null;
  return {
    id: `rescue-${game.adventure.attempts}`,
    turn: duel.turn,
    player: duel.hp,
    enemy: duel.enemy,
    enemyName: "失控阵流",
    tell: rescueEnemy.pattern[duel.turn % rescueEnemy.pattern.length]!,
    effect: duel.effect,
  };
}

export function useRescueBattleField(game: () => State, onFinishing: (active: boolean) => void) {
  const tempo = provideBattleTempo();
  let submitted: { game: State; move: Move; art?: CombatArt } | undefined;
  type FinalFrame = { game: State; snapshot: RescueSnapshot; art?: CombatArt };
  const playback = useActorPlayback<FinalFrame>();
  const aftermath = shallowRef<FinalFrame>();
  watch(() => !!playback.frame.value, onFinishing);
  onBeforeUnmount(() => onFinishing(false));

  watch(game, (after, before) => {
    const request = submitted;
    submitted = undefined;
    playback.stop();
    aftermath.value = undefined;
    if (after.adventure.rescue) return;
    const previous = rescueSnapshot(before);
    if (!previous) return;
    aftermath.value = { game: before, snapshot: previous };
    if (request?.game !== before) return;
    const exchange = rescueExchange(before, request.move, request.art);
    if (!exchange || exchange.outcome === "ongoing") return;
    const snapshot = {
      ...previous,
      turn: exchange.battle.turn,
      player: exchange.battle.hp,
      enemy: exchange.battle.enemy,
      effect: request.move,
    };
    aftermath.value = { game: before, snapshot, art: request.art };
    if (tempo.rate.value) playback.play([{
      value: aftermath.value,
      durationMs: combatExchangeDuration(snapshot, before.realm, request.art) / tempo.rate.value,
    }]);
  }, { flush: "sync" });

  return {
    finish: playback.frame,
    aftermath,
    skip: playback.stop,
    submit(intent: Intent) {
      submitted = intent.type === "adventure" && (intent.action === "guard" || intent.action === "strike" || intent.action === "discern")
        ? { game: game(), move: intent.action, art: intent.art }
        : undefined;
    },
  };
}
