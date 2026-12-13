import { computed, ref, shallowRef, watch } from "vue";
import type { State } from "../world";
import type { Move } from "../combat";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import { characterArt } from "../presentation/art";
import { combatExchangeDuration, type CombatSnapshot } from "../scene2d/combat/sequence";
import { useBattleSettlement } from "../scene2d/combat/battle-settlement";
import { provideBattleTempo } from "../scene2d/combat/battle-tempo";
import { isArtifactRite } from "./rites";
import { artifactEnemy, artifactExchange, artifactRound } from "./rules";

function snapshot(game: State): CombatSnapshot | null {
  const duel = game.itemGrowth.golden.duel;
  if (!duel || isArtifactRite(duel)) return null;
  const foe = artifactEnemy(game);
  return {
    id: duel.kind, turn: duel.turn, player: duel.hp, enemy: duel.enemy,
    enemyMax: duel.maxEnemy ?? foe.hp, enemyName: foe.name,
    enemyImage: characterArt("golem"), effect: duel.effect,
  };
}

export function useArtifactCombat(game: () => State) {
  const tempo = provideBattleTempo();
  const { holding } = useBattleSettlement("story");
  const retained = shallowRef<CombatSnapshot | null>(null);
  const terminal = useActorPlayback<CombatSnapshot>();
  const shown = computed(() => terminal.frame.value ?? (holding.value ? retained.value : null));
  const bladeCast = ref(false);
  const result = ref("");
  let pending: { from: State; move: Move } | undefined;
  function remember(move?: Move) {
    pending = move ? {from:game(), move} : undefined;
  }
  watch(holding, active => { if (!active) retained.value = null; });
  watch(game, (after, before) => {
    const previous = before.itemGrowth.golden.duel, current = after.itemGrowth.golden.duel;
    const move = pending?.from === before ? pending.move : undefined;
    pending = undefined;
    terminal.stop();
    retained.value = null;
    bladeCast.value = false;
    if (previous && !current) {
      result.value = after.itemGrowth.golden.last;
      const last = snapshot(before);
      retained.value = last;
      if (!move || !last) return;
      const round = artifactRound(before, move);
      if (round && round.outcome !== "ongoing") {
        bladeCast.value = round.exchange.breaking;
        const ending = { ...last, effect: move, turn: round.battle.turn, player: round.battle.hp, enemy: round.battle.enemy };
        retained.value = ending;
        const durationMs = combatExchangeDuration(ending, before.realm, bladeCast.value ? "tideCut" : undefined);
        const speed = tempo.rate.value;
        if (speed) terminal.play([{ value: ending, durationMs: durationMs / speed }]);
      }
    } else {
      if (current || after.itemGrowth.golden.last !== before.itemGrowth.golden.last) result.value = "";
      if (current && previous?.kind === current.kind && current.turn === previous.turn + 1)
        bladeCast.value = current.effect === "strike" && !!artifactExchange(before, "strike")?.breaking;
    }
  });
  return {battle:computed(() => shown.value ?? snapshot(game())), bladeCast, result,
    finishing:terminal.frame, held:computed(() => !!shown.value), skip:terminal.stop, remember};
}
