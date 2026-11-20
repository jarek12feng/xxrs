import { computed, ref, watch } from "vue";
import type { State } from "../world";
import type { Move } from "../combat";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import { characterArt } from "../presentation/art";
import type { CombatSnapshot } from "../scene2d/combat/sequence";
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
  const terminal = useActorPlayback<CombatSnapshot>();
  const bladeCast = ref(false);
  const result = ref("");
  let pending: { from: State; move: Move } | undefined;
  function remember(move?: Move) {
    pending = move ? {from:game(), move} : undefined;
  }
  watch(game, (after, before) => {
    const previous = before.itemGrowth.golden.duel, current = after.itemGrowth.golden.duel;
    const move = pending?.from === before ? pending.move : undefined;
    pending = undefined;
    terminal.stop();
    bladeCast.value = false;
    if (previous && !current) {
      result.value = after.itemGrowth.golden.last;
      if (!move || isArtifactRite(previous)) return;
      const last = snapshot(before), round = artifactRound(before, move);
      if (last && round && round.outcome !== "ongoing") {
        bladeCast.value = round.exchange.breaking;
        terminal.play([{value:{...last, effect:move, turn:round.battle.turn, player:round.battle.hp, enemy:round.battle.enemy},durationMs:1000}]);
      }
    } else {
      if (current || after.itemGrowth.golden.last !== before.itemGrowth.golden.last) result.value = "";
      if (current && previous?.kind === current.kind && current.turn === previous.turn + 1)
        bladeCast.value = current.effect === "strike" && !!artifactExchange(before, "strike")?.breaking;
    }
  });
  return {battle:computed(() => terminal.frame.value ?? snapshot(game())), bladeCast, result,
    finishing:terminal.frame, skip:terminal.stop, remember};
}
