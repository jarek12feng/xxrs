import type { State } from "../world";
import {
  startDuelPools, executeBattleAction, startRealmBattle, rivalIntent,
  type CombatArt, type Move, type SparOpponent,
} from "../combat";
import { chainWindow, gameArtContext, gameArtError, readiness, rivalExchange } from "../combat/game";

/** Temporary trial. Never write the opponent, consumed practice herbs or results to the world. */
export function spar(game: State, enemy: SparOpponent) {
  const battle = {
    ...startRealmBattle(game, readiness(game).hp, enemy.hp, enemy.realm),
    rival: { pools: startDuelPools(enemy), history: "" },
  };
  return { battle, enemy, herbs: game.herbs, previous: "none" as Move | "none" };
}
type Practice = ReturnType<typeof spar>;
export function sparView(game: State, p: Practice) {
  const { enemy, battle, previous, herbs } = p;
  const plan = rivalIntent(battle, enemy.identity, battle.maxEnemy!, enemy)!;
  const tell = plan.skill.response;
  const state = { ...game, herbs };
  const context = gameArtContext(state, {
    previous,
    dueling: battle.rival.pools,
    opponent: enemy.school==="wild"?"beast":enemy.school==="construct"?"array":"human",
    tell,
    chain: chainWindow(battle, battle.maxHp!),
  });
  return { plan, tell, context, state };
}
export function sparTurn(game: State, p: Practice, move: Move, art?: CombatArt) {
  const { enemy, battle, previous, herbs } = p;
  const { state, tell, context } = sparView(game, p);
  if (gameArtError(context, move, art)) return null;
  const turn = executeBattleAction(battle, herbs, { turnLimit: 12, resolution: "journey" }, () =>
    rivalExchange(
      state,
      enemy.identity,
      {
        battle,
        move,
        art: art ? { id: art, context } : undefined,
        effect: previous,
        encounter: {
          hp: enemy.hp,
          attack: enemy.attack,
          realm: enemy.realm,
          stage: enemy.stage,
          pattern: [tell],
        },
        counterplay: { foe: context.opponent ?? "human", realm: game.realm },
        arrayCore: enemy.school==="construct",
      },
      enemy,
    ),
  );
  if (!turn) return null;
  return {
    ...turn,
    practice: {
      enemy,
      battle: { ...turn.battle, rival: turn.battle.rival! },
      herbs: turn.remainingHerbs,
      previous: move,
    },
  };
}
