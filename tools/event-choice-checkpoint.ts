import { createCultivator } from './cultivator-fixture';
import { validState } from '../src/core';
/** Isolated missing-resource scene, not a normal-play progression record. */
export function eventChoiceCheckpoint() {
  const game = createCultivator('渡口相谈', 'wood', 42);
  game.month = 3;
  game.age = 195;
  game.stones = 0;
  game.pending = { id: `${game.life}:3:meeting`, kind: 'meeting' };
  if (!validState(game)) throw new Error('Invalid event-choice checkpoint');
  return game;
}
