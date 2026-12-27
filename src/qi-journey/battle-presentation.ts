import { computed, onBeforeUnmount, shallowRef, watch } from 'vue';
import { committedHealing } from "../presentation/committed-healing";
import type { CombatArt, Move } from '../combat';
import type { State } from '../core';
import { useActorPlayback } from '../presentation/actor-action/use-actor-playback';
import { useBattleSettlement } from '../scene2d/combat/battle-settlement';
import { combatExchangeDuration, type CombatSnapshot } from '../scene2d/combat/sequence';
import type { QiAction } from './content';
import {rivalCast} from "../combat/rivals";
import { qiEnemy, qiRound } from './rules';
import { springBaitBeats } from './scene-performance';
import { qiExpectedMove } from './tactics';
import { isValleyAction, springBaitDrifts, type ValleyAction } from './valley-trial';

export function qiBattleSnapshot(game: State): CombatSnapshot | null {
  const q = game.qiJourney;
  const enemy = qiEnemy(game);
  if (!q.duel || !enemy) return null;
  return {
    id: `qi-${q.gates}-${q.node}-${enemy.identity}`,
    turn: q.duel.turn,
    player: q.duel.hp,
    enemy: q.duel.enemy,
    rival:rivalCast(q.duel,enemy.name,q.duel.maxEnemy??enemy.hp),
    enemyName: enemy.name,
    tell: qiExpectedMove(game, enemy.identity, enemy.pattern),
    enemyImage: q.trial ? enemy.image : `/art/scene2d/${enemy.identity}-v1.png`,
    effect: q.duel.effect,
    fieldwork: !!q.valleyTrial && q.duel.effect === 'none',
  };
}

export interface QiBattleClosing {
  game: State;
  snapshot: CombatSnapshot;
  baitDrifts?: boolean;
}

export function useQiBattleField<T>() {
  const { holding } = useBattleSettlement('story');
  const field = shallowRef<T | null>(null);
  // The saved result is published before App opens settlement. Hold the visible field across both updates.
  watch(holding, active => {
    if (!active) field.value = null;
  });
  function hold(value: T) {
    if (holding.value) field.value = value;
  }
  return { field, hold };
}

export function useQiBattlePresentation(game: () => State, onFinishing: (active: boolean) => void, rate = () => 1) {
  const ending = useActorPlayback<QiBattleClosing>();
  const { field, hold } = useQiBattleField<State>();
  const finishing = computed(() => !!ending.frame.value);
  const healing = shallowRef<number>();
  let submitted: { before: State; move: Move | ValleyAction | 'withdraw'; art?: CombatArt } | undefined;
  watch(finishing, onFinishing);
  onBeforeUnmount(() => onFinishing(false));

  watch(game, (after, before) => {
    const action = submitted?.before === before ? submitted : undefined;
    submitted = undefined;
    healing.value = undefined;
    ending.stop();
    if (!action) return;
    const live = after.qiJourney.duel;
    if (live) {
      if (action.move !== 'guard' || before.herbs <= after.herbs) return;
      const round = qiRound(before, action.move, action.art);
      if (live.effect === action.move) healing.value = committedHealing(round, live, before.herbs - after.herbs);
      return;
    }
    const old = qiBattleSnapshot(before);
    if (!old) return;
    hold(before);
    if (action.move === 'withdraw') return;
    const turn = qiRound(before, action.move, action.art);
    if (!turn || (action.move === 'valley:harvest' && turn.outcome !== 'loss')) return;
    healing.value = committedHealing(turn, live, before.herbs - after.herbs);
    const baitDrifts = action.move === 'valley:lure' ? springBaitDrifts(before) : undefined;
    // Some route objectives end the encounter without exhausting either side.
    const snapshot = {
      ...old, turn: turn.battle.turn, player: turn.battle.hp, enemy: turn.battle.enemy,
      effect: isValleyAction(action.move) ? 'none' : action.move, fieldwork: baitDrifts !== undefined,
    };
    const durationMs = baitDrifts === undefined ? combatExchangeDuration(snapshot, before.realm, action.art)
      : springBaitBeats(baitDrifts).reduce((total, beat) => total + beat.durationMs, 0);
    const speed = rate();
    if (speed) ending.play([{ value: { game: before, snapshot, baitDrifts }, durationMs: durationMs / speed }]);
  });

  function submit(action: QiAction, art?: CombatArt) {
    submitted = action === 'guard' || action === 'strike' || action === 'discern' || action === 'withdraw' || isValleyAction(action)
      ? { before: game(), move: action, art } : undefined;
  }

  return { frame: ending.frame, field, finishing, healing, submit, skip: ending.stop };
}
