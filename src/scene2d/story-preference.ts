import type { State } from '../core';
import { storyChapters, type StoryChapter } from './story-routing';
const key = 'xxrs-story-view-v1';
const ferryKey = 'xxrs-ferry-place-v1';
export type FerryPlace = 'shore' | 'well';
type StoragePort = Pick<Storage, 'getItem' | 'setItem'>;
// A view preference is bound to the saved snapshot, never used as game progress.
function snapshot(s: State) {
  return JSON.stringify([s.name, s.month, s.seed, s.realm, s.seen.at(-1)]);
}
export function readStoryPreference(s: State, storage: StoragePort): string {
  try {
    const value = JSON.parse(storage.getItem(key) || 'null');
    return value?.snapshot === snapshot(s) && storyChapters(s).some(c => c.id === value.chapter)
      ? value.chapter : '';
  } catch { return ''; }
}
export function writeStoryPreference(s: State, chapter: StoryChapter, storage: StoragePort) {
  try { storage.setItem(key, JSON.stringify({snapshot: snapshot(s), chapter})); } catch { /* Storage preferences must never block play. */ }
}

function canChooseFerryPlace(s: State) {
  return s.status === 'alive' && s.foundationJourney.location === 'ferry' && s.foundationJourney.ferry >= 2;
}

export function readFerryPlace(s: State, storage: StoragePort): FerryPlace | undefined {
  if (!canChooseFerryPlace(s)) return;
  try {
    const value = JSON.parse(storage.getItem(ferryKey) || 'null');
    if (value?.snapshot === snapshot(s) && (value.place === 'shore' || value.place === 'well'))
      return value.place;
  } catch { /* Local preferences may be unavailable. */ }
}

export function writeFerryPlace(s: State, place: FerryPlace, storage: StoragePort) {
  if (!canChooseFerryPlace(s)) return;
  try { storage.setItem(ferryKey, JSON.stringify({ snapshot: snapshot(s), place })); }
  catch { /* Local preferences may be unavailable. */ }
}

// Carry the view across a successfully saved command, including while scenes are unmounted.
// Loading a different snapshot still requires an exact match.
export function advanceStoryPreference(before: State, after: State, storage: StoragePort) {
  const chapter = readStoryPreference(before, storage);
  const available = storyChapters(after).find(c => c.id === chapter);
  if (available) writeStoryPreference(after, available.id, storage);
  if (canChooseFerryPlace(after) && before.realm === after.realm && before.foundationJourney.ferry === after.foundationJourney.ferry) {
    const place = readFerryPlace(before, storage);
    if (place) writeFerryPlace(after, place, storage);
  }
}
