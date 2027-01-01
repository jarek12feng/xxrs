// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';
import ActionFeedback from '../src/ActionFeedback.vue';
import { actionReceipt, type ActionReceipt } from '../src/action-feedback';
import { retreatFrames, retreatDuration, retreatMoment } from '../src/presentation/retreat/timeline';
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
it.each([[1, 2000], [6, 2000], [7, 4000], [12, 4000], [18, 4000], [36, 4000], [37, 6000], [60, 6000], [120, 6000]])('bounded playback preserves %s months with a %s ms duration', (months, milliseconds) => {
  const frames = retreatFrames(months);
  expect(frames[0].value).toBe(0); expect(frames.at(-1)?.value).toBe(1);
  expect(frames.reduce((sum, frame) => sum + frame.durationMs, 0)).toBeCloseTo(retreatDuration(months));
  expect(retreatDuration(months)).toBe(milliseconds);
  expect(frames.length).toBeLessThanOrEqual(121);
  expect(retreatMoment({ startMonth: 11, startAge: 203, months, requestedMonths: months, realm: 0, gender: 'male' }, 1).month).toBe(11 + months);
});
const receipt = (): ActionReceipt => ({ title: '出关', ritual: null, tone: 'neutral', months: 18, changes: [], notes: [], cost: '', next: '', retreat: { startMonth: 11, startAge: 203, months: 18, requestedMonths: 24, gender: 'male', realm: 0 } });
async function mount() {
  app = createApp(ActionFeedback, { receipt: receipt(), expanded: true });
  app.mount(document.body.appendChild(document.createElement('div'))); await nextTick();
}
it('advances the calendar, skips to exact final age, and clears playback timers', async () => {
  vi.useFakeTimers(); const schedule = vi.spyOn(globalThis, "setTimeout"); const cancel = vi.spyOn(globalThis, "clearTimeout"); await mount();
  expect(document.querySelector('.retreat-clock')?.textContent).toContain('0个月');
  expect(document.querySelector('.retreat-figure img')?.getAttribute('src')).toContain('youth-settle');
  await vi.advanceTimersByTimeAsync(2000);
  expect(document.querySelector('.retreat-clock')?.textContent).not.toContain('0个月');
  expect(document.querySelector('.retreat-figure img')?.getAttribute('src')).toContain('youth-meditate');
  const playbackTimer = schedule.mock.results.at(-1)!.value;
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await nextTick();
  expect(document.querySelector('.retreat-clock')?.textContent).toContain('1年6个月');
  expect(document.querySelector('.retreat-clock')?.textContent).toContain('18岁又5月');
  expect(document.querySelector('.playing')).toBeNull();
  expect(document.querySelector('.retreat-figure img')?.getAttribute('src')).toContain('qi-meditate');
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
  expect(document.querySelector('.retreat-figure img')?.getAttribute('src')).toContain('qi-meditate');
  expect(document.querySelector('.retreat-clock')?.textContent).toContain('1年6个月');
});

it('闭关按实际经过的月数换装，出关时不退回少年', async () => {
  const {default: RetreatStage} = await import('../src/presentation/retreat/RetreatStage.vue');
  const {h, ref} = await import('vue');
  const progress = ref(0);
  const timeline = {...receipt().retreat!, startAge:215, months:2};
  app = createApp({render:()=>h(RetreatStage,{timeline,progress:progress.value,playing:progress.value<1})});
  app.mount(document.body.appendChild(document.createElement('div')));
  const figure = () => document.querySelector('.retreat-figure img')?.getAttribute('src');
  expect(figure()).toContain('youth-settle');
  progress.value=.49; await nextTick();
  expect(figure()).toContain('youth-meditate');
  expect(document.querySelector('.coming-of-age')).toBeNull();
  progress.value=.5; await nextTick();
  expect(figure()).toContain('qi-meditate');
  expect(document.querySelector('.coming-of-age')).toBeTruthy();
  progress.value=.9; await nextTick();
  expect(figure()).toContain('qi-meditate');
  expect(document.querySelector('.retreat-heading')?.textContent).toContain('收功');
  progress.value=1; await nextTick();
  expect(figure()).toContain('qi-meditate');
});

it.each(["rest", "meditate"] as const)("洞府 %s 收势时保持盘坐", async activity => {
  const { default: VolumePractice } = await import("../src/presentation/VolumePractice.vue");
  vi.useFakeTimers();
  const game = createCultivator("静修", "wood", 42);
  const action = { activity, id: activity, label: "调息", step: 1, image: "", timeline: receipt().retreat! };
  app = createApp(VolumePractice, { game, action });
  app.mount(document.body.appendChild(document.createElement("div")));
  await vi.advanceTimersByTimeAsync(2500);
  expect(document.querySelector(".daily-action")?.getAttribute("data-beat")).toBe("2");
  expect(document.querySelector(".character-sprite")?.getAttribute("data-pose")).toBe("meditate");
});
