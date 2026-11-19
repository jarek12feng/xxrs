import { expect, it } from 'vitest';
import { dispatch, migrateSave, validState } from '../src/core';
import frontierSave from '../docs/pact-continuation-20261113/normal-save-month978.json';
import { localStoryCheckpoint } from '../docs/narrative-implementation/foundation/local-story-checkpoint';

it.each(['none', 'estate', 'frontier', 'snow'])('migrates only the original v68 sighting (%s)', first => {
  const current = migrateSave(frontierSave);
  const old = { ...current, version: 68, secretPact: { ...current.secretPact,
    story: { identity: 'none', scale: true, letter: 'none', news: first } } };
  const next = migrateSave(old);
  expect(next.secretPact.story.news).toEqual(first === 'none' ? [] : [first]);
  expect(next.secretPact.story.askedBoatman).toBe(false);
  expect(old.secretPact.story.news).toBe(first);
  expect(() => migrateSave({ ...old, secretPact: { ...old.secretPact, story: { ...old.secretPact.story, news: 'inn' } } })).toThrow();
});

it('rejects duplicate or unknown sightings and a reply without both freight papers', () => {
  const s = migrateSave(frontierSave);
  expect(() => migrateSave({ ...s, version: 67, secretPact: { ...s.secretPact,
    story: { ...s.secretPact.story, news: ['estate','frontier'], askedBoatman: true } } })).toThrow();
  for (const [news, askedBoatman] of [[['snow', 'snow'], false], [['inn'], false], [['snow','estate'], true]]) {
    expect(validState({ ...s, secretPact: { ...s.secretPact, story: { ...s.secretPact.story, news, askedBoatman } } })).toBe(false);
  }
});

it('requires both papers and a meeting at the frontier, independent of the snow record', () => {
  const s = localStoryCheckpoint('snow');
  const ask = { type:'secretPact', action:'askBoatman', id:'ask' } as const;
  s.secretPact.story.news = ['frontier','estate'];
  expect(dispatch(s, ask)).toBe(s);
  s.foundationJourney.location = 'frontier';
  s.secretPact.story.news = ['snow','frontier'];
  expect(dispatch(s, ask)).toBe(s);
  s.secretPact.story.news = ['frontier','estate'];
  const answered = dispatch(s, ask);
  expect(answered.secretPact.story.askedBoatman).toBe(true);
  expect(dispatch(answered, {...ask, id:'again'})).toBe(answered);
});
