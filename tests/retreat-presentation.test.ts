// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';
import ActionFeedback from '../src/ActionFeedback.vue';
import { actionReceipt, type ActionReceipt } from '../src/action-feedback';
import { retreatFrames, retreatDuration, retreatMoment, retreatSpan } from '../src/presentation/retreat/timeline';
import { createCultivator } from '../tools/cultivator-fixture';
import { dispatch } from '../src/core';
let app: App | undefined;
afterEach(() => { app?.unmount(); document.body.innerHTML = ''; vi.useRealTimers(); vi.restoreAllMocks(); });
it('replays actual interrupted months, never the requested upper limit', () => {
  const before = createCultivator('静修', 'wood', 42);
  const intent = { type: 'advance', activity: 'cultivate', months: 120, id: 'retreat' } as const;
  const after = dispatch(before, intent);
  const receipt = actionReceipt(before, after, intent)!;
  expect(after.month - before.month).toBeLessThan(120);
  expect(receipt.retreat?.months).toBe(after.month - before.month);
  expect(receipt.retreat?.requestedMonths).toBe(120);
  const final = retreatMoment(receipt.retreat!, 1);
  expect(final.age).toBe(after.age);
  expect(final.month).toBe(after.month);
  expect(actionReceipt(before, before, intent)?.retreat).toBeUndefined();
});
it.each([1, 6, 12, 18, 60, 120])('bounded playback preserves %s months including year remainders', months => {
  const frames = retreatFrames(months);
  expect(frames[0].value).toBe(0); expect(frames.at(-1)?.value).toBe(1);
  expect(frames.reduce((sum, frame) => sum + frame.durationMs, 0)).toBeCloseTo(retreatDuration(months));
  expect(retreatDuration(months)).toBeLessThanOrEqual(6200);
  expect(frames.length).toBeLessThanOrEqual(121);
  expect(retreatMoment({ startMonth: 11, startAge: 203, months, requestedMonths: months, realm: 0, gender: 'male' }, 1).month).toBe(11 + months);
  expect(retreatSpan(18)).toBe('1年6个月');
});
const receipt = (): ActionReceipt => ({ title: '出关', ritual: null, tone: 'neutral', months: 18, changes: [], notes: [], cost: '', next: '', retreat: { startMonth: 11, startAge: 203, months: 18, requestedMonths: 24, gender: 'male', realm: 0 } });
async function mount() {
  app = createApp(ActionFeedback, { receipt: receipt(), expanded: true });
  app.mount(document.body.appendChild(document.createElement('div'))); await nextTick();
}
it('advances the calendar, skips to exact final age, and clears playback timers', async () => {
  vi.useFakeTimers(); const schedule = vi.spyOn(globalThis, "setTimeout"); const cancel = vi.spyOn(globalThis, "clearTimeout"); await mount();
  expect(document.querySelector('.retreat-clock')?.textContent).toContain('0个月');
  expect(document.querySelector('.retreat-figure img')?.getAttribute('src')).toContain('qi-settle');
  await vi.advanceTimersByTimeAsync(2000);
  expect(document.querySelector('.retreat-clock')?.textContent).not.toContain('0个月');
  expect(document.querySelector('.retreat-figure img')?.getAttribute('src')).toContain('qi-meditate');
  const playbackTimer = schedule.mock.results.at(-1)!.value;
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await nextTick();
  expect(document.querySelector('.retreat-clock')?.textContent).toContain('1年6个月');
  expect(document.querySelector('.retreat-clock')?.textContent).toContain('18岁又5月');
  expect(document.querySelector('.playing')).toBeNull();
  expect(document.querySelector('.retreat-figure img')?.getAttribute('src')).toContain('qi-awaken');
  app?.unmount(); app = undefined;
  expect(cancel).toHaveBeenCalledWith(playbackTimer);
  // Vue devtools installs its own 3-second discovery timer on first mount.
  await vi.advanceTimersByTimeAsync(1000);
  expect(vi.getTimerCount()).toBe(0);
});
it('reduced motion opens the truthful final scene without waiting', async () => {
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true, addEventListener() {}, removeEventListener() {} } as unknown as MediaQueryList);
  await mount();
  expect(document.querySelector('.playing')).toBeNull();
  expect(document.querySelector('.retreat-figure img')?.getAttribute('src')).toContain('qi-awaken');
  expect(document.querySelector('.retreat-clock')?.textContent).toContain('1年6个月');
});

it.each([[1, 2000], [6, 2000], [7, 4000], [36, 4000], [37, 6000], [120, 6000]])('actual %s months selects the matching duration tier', (months, milliseconds) => {
  expect(retreatDuration(months)).toBe(milliseconds);
});
