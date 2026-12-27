import { earnedName } from "../techniques/earned";
import { computed, ref, shallowRef, watch } from "vue";
import type { State } from "../world";
import type { Move, CombatArt } from "../combat";
import { rivalCast } from "../combat/rivals";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import { combatExchangeDuration, type CombatSnapshot } from "../scene2d/combat/sequence";
import { useBattleSettlement } from "../scene2d/combat/battle-settlement";
import { provideBattleTempo } from "../scene2d/combat/battle-tempo";
import { isArtifactRite } from "./rites";
import { artifactEnemy, artifactRound } from "./rules";

function snapshot(game: State): CombatSnapshot | null {
  const duel = game.itemGrowth.golden.duel;
  if (!duel || isArtifactRite(duel)) return null;
  const foe = artifactEnemy(game);
  return {
    id: duel.kind, turn: duel.turn, player: duel.hp, enemy: duel.enemy,
    rival: rivalCast(duel, foe.name, duel.maxEnemy ?? foe.hp),
    playerMax: duel.maxHp, tell: foe.pattern[duel.turn % foe.pattern.length],
    enemyMax: duel.maxEnemy ?? foe.hp, enemyName: foe.name,
    enemyImage: "/art/bestiary/blade.webp", effect: duel.effect,
    technique: duel.turn ? earnedName(game.itemGrowth.golden.last) : undefined,
  };
}

export function useArtifactCombat(game: () => State) {
  const tempo = provideBattleTempo();
  const { holding } = useBattleSettlement("story");
  const retained = shallowRef<CombatSnapshot | null>(null);
  const terminal = useActorPlayback<CombatSnapshot>();
  const shown = computed(() => terminal.frame.value ?? (holding.value ? retained.value : null));
  const cast = ref<CombatArt>();
  const healing = ref(0);
  const result = ref("");
  let pending: { from: State; move: Move; art?: CombatArt } | undefined;
  function remember(move?: Move, art?: CombatArt) {
    pending = move ? {from:game(), move, art} : undefined;
  }
  watch(holding, active => { if (!active) retained.value = null; });
  watch(game, (after, before) => {
    const previous = before.itemGrowth.golden.duel, current = after.itemGrowth.golden.duel;
    const { move, art } = pending?.from === before ? pending : { move: undefined, art: undefined };
    pending = undefined;
    terminal.stop();
    retained.value = null;
    const round = move && artifactRound(before, move, art);
    cast.value = round ? art ?? (round.exchange.breaking ? "tideCut" : undefined) : undefined;
    healing.value = round?.healing ?? 0;
    if (previous && !current) {
      result.value = after.itemGrowth.golden.last;
      const last = snapshot(before);
      retained.value = last;
      if (!move || !last) return;
      if (round && round.outcome !== "ongoing") {
        const ending = { ...last, technique: earnedName(round.exchange.note), effect: move, turn: round.battle.turn, player: round.battle.hp, enemy: round.battle.enemy };
        retained.value = ending;
        const durationMs = combatExchangeDuration(ending, before.realm, cast.value);
        const speed = tempo.rate.value;
        if (speed) terminal.play([{ value: ending, durationMs: durationMs / speed }]);
      }
    } else {
      if (current || after.itemGrowth.golden.last !== before.itemGrowth.golden.last) result.value = "";
    }
  });
  return {battle:computed(() => shown.value ?? snapshot(game())), cast, healing, result,
    finishing:terminal.frame, held:computed(() => !!shown.value), skip:terminal.stop, remember};
}
