import { expect, it } from 'vitest';
import { dispatch, migrateSave, validState } from '../src/core';
import { auctionTravelFixture } from '../tools/auction-checkpoint';
import { commitmentRetreatLimit } from '../src/correspondence/retreat-planning';
import { retreatPlan } from '../src/retreat';

export function followedAuction() {
  const s = auctionTravelFixture();
  return dispatch(s, {type:'correspondence',action:{kind:'follow',letter:`auction:foundation:${s.treasures.auction!.number}`},id:'plan-follow'});
}
it('shortens the actual command, reserves travel and preparation, and survives reload without fabricated policy state', () => {
  const s = followedAuction();
  const before = structuredClone(s);
  const limit = commitmentRetreatLimit(s, 1);
  const plan = retreatPlan(s, 'long', undefined, limit.months);
  expect(limit.next).not.toBeNull();
  expect(plan.batchMonths).toBeGreaterThan(0);
  expect(plan.batchMonths).toBeLessThan(retreatPlan(s,'long').batchMonths);
  expect(s.month + plan.batchMonths + limit.next!.commitment.travelMonths! + 1).toBeLessThanOrEqual(limit.next!.commitment.deadline!);
  expect(s).toEqual(before);
  const command = {type:'advance',activity:'cultivate',months:plan.batchMonths,id:'reserved-retreat'} as const;
  const end = dispatch(s, command);
  expect(end.month-s.month).toBe(plan.batchMonths);
  expect(end.foundationJourney.cultivation-s.foundationJourney.cultivation).toBe(plan.batchGain);
  expect(dispatch(s,command)).toEqual(end);
  expect(dispatch(end,command)).toBe(end);
  expect(validState(end)).toBe(true);
  expect(migrateSave(JSON.parse(JSON.stringify(end)))).toEqual(end);
});
it('does not schedule unfollowed or expired events, and requires action at the reserved boundary', () => {
  const s = followedAuction();
  const limit = commitmentRetreatLimit(s,3);
  s.month = limit.next!.month;
  expect(commitmentRetreatLimit(s,3).months).toBe(0);
  expect(commitmentRetreatLimit(s,3).warning).toContain('已到');
  s.correspondence.letters.forEach(l=>l.followed=false);
  expect(commitmentRetreatLimit(s,3).months).toBeUndefined();
  expect(()=>commitmentRetreatLimit(s,0)).toThrow();
});
it('unknown travel never becomes zero travel, and changing the reserve changes the plan only', () => {
  const s = followedAuction();
  const a = commitmentRetreatLimit(s,1);
  const b = commitmentRetreatLimit(s,6);
  expect(a.next!.month-b.next!.month).toBe(5);
  s.wayfaring.passage = { route:'sea:sail', total:6, remaining:3 };
  // An in-progress journey prevents a new inland quote.
  expect(commitmentRetreatLimit(s,3).warning).toContain('路程');
  expect(commitmentRetreatLimit(s,3).months).toBe(0);
});
