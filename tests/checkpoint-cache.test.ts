import { expect, it, vi } from 'vitest';
import { createGame } from '../src/core';
import { checkpointCache } from '../tools/checkpoint-cache';

it('earns each route once and gives even its first caller a private state', () => {
  const checkpoint = checkpointCache<string>();
  const play = vi.fn((name: string) => createGame(name, 'wood', 42));
  const first = checkpoint('one', () => play('一'));
  const expected = structuredClone(first);
  first.seen.push('from-first-game');
  const next = checkpoint('one', () => play('一'));
  expect(next).toEqual(expected);
  next.seen.push('from-next-game');
  expect(checkpoint('two', () => play('二')).name).toBe('二');
  expect(checkpoint('one', () => play('一'))).toEqual(expected);
  expect(play.mock.calls).toEqual([['一'], ['二']]);
});
