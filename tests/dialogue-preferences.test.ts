// @vitest-environment happy-dom
import { createApp, h, nextTick } from 'vue';
import { afterEach, expect, it, vi } from 'vitest';
import { dialogueSpeed, setDialogueSpeed, useDialoguePreferences } from '../src/presentation/dialogue/preferences';
let dispose = () => {};
afterEach(() => { dispose(); vi.restoreAllMocks(); localStorage.clear(); });
function mount() {
  const app = createApp({ setup() { useDialoguePreferences(); return () => h('div'); } });
  app.mount(document.createElement('div')); dispose = () => app.unmount();
}
it('restores local speed and falls back safely for invalid values', () => {
  localStorage.setItem('xxrs-dialogue-speed-v1', 'fast'); mount();
  expect(dialogueSpeed.value).toBe('fast'); dispose();
  localStorage.setItem('xxrs-dialogue-speed-v1', 'broken'); mount();
  expect(dialogueSpeed.value).toBe('normal');
});
it('synchronizes another window and releases its listener on unmount', async () => {
  mount();
  window.dispatchEvent(new StorageEvent('storage', { key:'xxrs-dialogue-speed-v1', newValue:'instant' }));
  await nextTick(); expect(dialogueSpeed.value).toBe('instant');
  dispose(); dispose = () => {};
  window.dispatchEvent(new StorageEvent('storage', { key:'xxrs-dialogue-speed-v1', newValue:'fast' }));
  expect(dialogueSpeed.value).toBe('instant');
});
it('keeps the current preference usable if local storage is unavailable', () => {
  vi.spyOn(localStorage, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
  expect(setDialogueSpeed('fast')).toBe(false);
  expect(dialogueSpeed.value).toBe('fast');
});
