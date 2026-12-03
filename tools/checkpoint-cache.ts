import type { State } from '../src/core';

/** Only use finite route keys. Replay and validate on the first request in this worker. */
export function checkpointCache<Key>() {
  const states = new Map<Key, State>();
  return (key: Key, play: () => State): State => {
    let state = states.get(key);
    if (!state) {
      state = play();
      states.set(key, state);
    }
    return structuredClone(state);
  };
}
