// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from 'vue';
import { afterEach, expect, it, vi } from 'vitest';
import SpokenDialogue from '../src/presentation/dialogue/SpokenDialogue.vue';
import DialoguePanel from '../src/presentation/dialogue/DialoguePanel.vue';
import { setDialogueSpeed } from '../src/presentation/dialogue/preferences';

let dispose = () => {};
afterEach(() => { dispose(); document.body.innerHTML = ''; vi.useRealTimers(); vi.restoreAllMocks(); });
async function mount(lines = ['道友，久等了。', '坐下慢慢说。'], reduced = false) {
  vi.useFakeTimers();
  setDialogueSpeed('normal');
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: reduced, addEventListener() {}, removeEventListener() {} } as unknown as MediaQueryList);
  const words = shallowRef(lines);
  const app = createApp({ render: () => h(SpokenDialogue, { lines: words.value }) });
  app.mount(document.body.appendChild(document.createElement('div')));
  dispose = () => app.unmount();
  await nextTick();
  expect(document.querySelector('select')).toBeNull();
  return words;
}
const visible = () => document.querySelector('.spoken-visible')!.textContent;
async function click(selector: string) { (document.querySelector(selector) as HTMLButtonElement).click(); await nextTick(); }

it('reveals text gradually, completion click never also advances to the next turn', async () => {
  await mount();
  expect(visible()).toBe('');
  vi.advanceTimersByTime(70); await nextTick();
  expect(visible()).toBe('道友');
  await click('.spoken-line');
  expect(visible()).toBe('道友，久等了。');
  await click('.spoken-line');
  expect(visible()).toBe('');
  vi.runAllTimers(); await nextTick();
  expect(visible()).toBe('坐下慢慢说。');
});
it('replacing lines cancels the old turn, equivalent input does not restart it', async () => {
  const lines = await mount();
  await click('.spoken-line');
  lines.value = [...lines.value]; await nextTick();
  expect(visible()).toBe('道友，久等了。');
  lines.value = ['药已包好。']; await nextTick();
  expect(visible()).toBe('');
  vi.runAllTimers(); await nextTick();
  expect(visible()).toBe('药已包好。');
});
it('closing the panel stops playback until a new exchange arrives', async () => {
  vi.useFakeTimers();
  setDialogueSpeed('normal');
  const lines = shallowRef(['道友，久等了。']);
  const app = createApp({
    render: () => h(DialoguePanel, { content: lines.value }, () => h(SpokenDialogue, { lines: lines.value })),
  });
  app.mount(document.body.appendChild(document.createElement('div')));
  dispose = () => app.unmount();
  const panel = document.querySelector<HTMLElement>('.dialogue-panel')!;
  const animation = { onfinish: () => {}, cancel: vi.fn() };
  const animate = vi.spyOn(panel, 'animate').mockReturnValue(animation as unknown as Animation);
  await click('[aria-label="收起对白"]');
  expect(animate).toHaveBeenCalledOnce();
  expect(panel.isConnected).toBe(true);
  animation.onfinish();
  expect(document.querySelector('.dialogue-panel')).toBeNull();
  expect(vi.getTimerCount()).toBe(0);
  lines.value = [...lines.value];
  await nextTick();
  expect(document.querySelector('.dialogue-panel')).toBeNull();
  lines.value = ['坐下慢慢说。'];
  await nextTick();
  expect(document.querySelector('.dialogue-panel')).not.toBeNull();
});
it('instant speed shows the whole exchange without extra clicks', async () => {
  await mount();
  setDialogueSpeed('instant'); await nextTick();
  expect(visible()).toContain('坐下慢慢说。');
  expect(vi.getTimerCount()).toBe(0);
});
it('reduced motion shows full dialogue immediately', async () => {
  await mount(undefined, true);
  expect(visible()).toContain('坐下慢慢说。');
  expect(vi.getTimerCount()).toBe(0);
});
it('backgrounding and unmount leave no playback timers', async () => {
  await mount();
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
  document.dispatchEvent(new Event('visibilitychange')); await nextTick();
  expect(vi.getTimerCount()).toBe(0);
  expect(visible()).toContain('坐下慢慢说。');
  dispose(); dispose = () => {};
  expect(vi.getTimerCount()).toBe(0);
});
it('unmount during playback clears its timer', async () => {
  await mount(); expect(vi.getTimerCount()).toBe(1);
  dispose(); dispose = () => {};
  expect(vi.getTimerCount()).toBe(0);
});
