// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from 'vue';
import { afterEach, expect, it, vi } from 'vitest';
import { useHandoffFeedback } from '../src/presentation/handoff/use-handoff-feedback';
import HandoffActor from '../src/presentation/handoff/HandoffActor.vue';
let dispose = () => {};
afterEach(() => { dispose(); vi.useRealTimers(); vi.restoreAllMocks(); });
function mount(reduced = false) {
  vi.useFakeTimers();
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: reduced, addEventListener() {}, removeEventListener() {} } as unknown as MediaQueryList);
  const saved = shallowRef({ amount: 0 });
  const visible = shallowRef(true);
  let feedback!: ReturnType<typeof useHandoffFeedback<{ amount: number }>>;
  const app = createApp({ setup() {
    feedback = useHandoffFeedback(() => saved.value, () => visible.value);
    return () => h('div');
  } });
  app.mount(document.createElement('div')); dispose = () => app.unmount();
  return { saved, visible, get feedback() { return feedback; } };
}
it('only an armed, accepted saved response plays; mounting and failed commands never do', async () => {
  const v = mount();
  expect(v.feedback.frame.value).toBeNull();
  v.saved.value = { amount: 1 }; await nextTick();
  expect(v.feedback.frame.value).toBeNull();
  v.feedback.arm('merchant', (a, b) => b.amount === a.amount + 1);
  expect(v.feedback.frame.value).toBeNull();
  v.saved.value = { amount: 1 }; await nextTick();
  expect(v.feedback.frame.value).toBeNull();
  v.feedback.arm('merchant', (a, b) => b.amount === a.amount + 1);
  v.saved.value = { amount: 2 }; await nextTick();
  expect(v.feedback.frame.value?.phase).toBe('prepare');
  v.feedback.cancel(); vi.runAllTimers();
  expect(v.saved.value).toEqual({ amount: 2 });
  expect(v.feedback.frame.value).toBeNull();
});
it('repeat transactions replace the current sequence with a short handoff, never queue', async () => {
  const v = mount();
  for (let amount = 1; amount <= 5; amount++) {
    v.feedback.arm('merchant', (a, b) => b.amount === a.amount + 1);
    v.saved.value = { amount }; await nextTick();
  }
  expect(v.feedback.frame.value?.phase).toBe('offer');
  vi.advanceTimersByTime(600); await nextTick();
  expect(v.feedback.frame.value).toBeNull();
  expect(vi.getTimerCount()).toBe(0);
  expect(v.saved.value.amount).toBe(5);
});
it('hidden scene cancels pending responses and timers; reduced motion adds no wait', async () => {
  const v = mount(true);
  v.feedback.arm('su-tide-work', (a, b) => b.amount > a.amount);
  v.saved.value = { amount: 4 }; await nextTick();
  expect(v.feedback.frame.value).toBeNull();
  expect(vi.getTimerCount()).toBe(0);
  v.feedback.arm('su-tide-work', () => true);
  v.visible.value = false; await nextTick();
  v.saved.value = { amount: 8 }; await nextTick();
  expect(v.feedback.frame.value).toBeNull();
});
it('unmount clears a playing heroine handoff without mutating saved resources', async () => {
  const v = mount();
  v.feedback.arm('su-tide-work', (a, b) => b.amount > a.amount);
  v.saved.value = { amount: 4 }; await nextTick();
  expect(v.feedback.frame.value?.profile).toBe('su-tide-work');
  dispose(); dispose = () => {};
  expect(vi.getTimerCount()).toBe(0);
  expect(v.saved.value.amount).toBe(4);
});
it('cancelling before persistence discards the late response', async () => {
  const v = mount();
  v.feedback.arm('merchant', () => true);
  v.feedback.cancel();
  v.saved.value = { amount: 1 }; await nextTick();
  expect(v.feedback.frame.value).toBeNull();
  expect(vi.getTimerCount()).toBe(0);
});
it('a failed scene outfit retains its original facing-aware fallback', async () => {
  const host = document.createElement('div');
  const app = createApp({render:()=>h(HandoffActor,{
    profile:'su-tide-work',frame:null,facing:-1,fallbackFacing:1,
    fallback:'/art/companionship/shentinglan-work.webp',label:'古渡苏婉宁',
  })});
  app.mount(host); dispose=()=>app.unmount();
  host.querySelector('image')!.dispatchEvent(new Event('error')); await nextTick();
  const fallback=host.querySelector('img')!;
  expect(fallback.getAttribute('src')).toBe('/art/companionship/shentinglan-work.webp');
  expect(fallback.style.transform).toBe('scaleX(-1)');
  expect(host.querySelector('svg')!.style.display).toBe('none');
});
