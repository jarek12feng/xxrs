import { computed, shallowRef, watch } from "vue";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";
import type { State } from "../world";
import type { CombatSnapshot } from "../scene2d/combat/sequence";
import { challenges, formationOpponent } from "./content";
import { combatFeedback, type CombatFeedback } from "./feedback";
import type { BattleId, JourneyAction } from "./state";
import { expectedMove } from "./tactics";

import {rivalCast} from "../combat/rivals";
function liveSnapshot(s: State): CombatSnapshot | null {
  const duel = s.foundationJourney.duel;
  if (!duel) return null;
  const challenge = challenges[duel.id];
  const flow = duel.id === "rescue" || duel.id === "steady" || formationOpponent(duel.id);
  return {
    rival:rivalCast(duel,challenge.foe,duel.maxEnemy??challenge.hp),
    id: duel.id, turn: duel.turn, player: duel.hp, enemy: duel.enemy,
    enemyMax: duel.maxEnemy ?? challenge.hp, enemyName: challenge.foe,
    enemyImage: flow ? undefined : challenge.image,
    effect: duel.effect, tell: expectedMove(s),
  };
}

/** The committed receipt outlives the duel. Retain the field through that exchange only. */
export function useFoundationBattleField(game: () => State, receipt: () => CombatFeedback | null | undefined, image: () => string, holding: () => boolean, rate = () => 1) {
  let command: {before: State; action: Extract<JourneyAction,{kind:"move"}>} | undefined;
  const live = computed(() => liveSnapshot(game()));
  const ending = useActorPlayback<{game: State; snapshot: CombatSnapshot; image: string}>();
  const closedField = shallowRef<{id: BattleId; image: string}>();
  watch([game, live, image], ([now, current], [before, previous, backdrop]) => {
    if (now === before) return;
    ending.stop();
    const sent = command;
    command = undefined;
    const duel = before.foundationJourney.duel;
    if (current || !previous || !duel) {
      closedField.value = undefined;
      return;
    }
    closedField.value = {id:duel.id, image:backdrop};
    // Persistence publishes the state one render before the parent publishes the receipt.
    const r = sent?.before === before
      ? combatFeedback(before,game(),{type:"foundationJourney",action:sent.action})
      : receipt();
    if (!r?.move || r.outcome === "ongoing" ||
        r.turn !== previous.turn + 1 || r.foe !== previous.enemyName) return;
    const snapshot = {...previous, technique:r.technique, turn:r.turn, player:r.player.after, enemy:r.enemy.after, effect:r.move};
    const speed = rate();
    if (speed) ending.play([{value:{game:before, snapshot, image:backdrop}, durationMs:960 / speed}]);
  });
  const closing = computed(() => holding() ? closedField.value : undefined);
  return {
    finishing: computed(() => !!ending.frame.value),
    snapshot: computed(() => live.value ?? ending.frame.value?.snapshot ?? null),
    game: computed(() => ending.frame.value?.game ?? game()),
    image: computed(() => ending.frame.value?.image ?? closing.value?.image ?? image()),
    closing,
    stop: ending.stop,
    submitted(action: JourneyAction) {
      command = action.kind === "move" ? {before:game(), action} : undefined;
    },
  };
}
