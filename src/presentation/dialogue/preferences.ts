import { onMounted, onBeforeUnmount, readonly, ref } from 'vue';

export type DialogueSpeed = 'normal' | 'fast' | 'instant';
const key = 'xxrs-dialogue-speed-v1';
const speed = ref<DialogueSpeed>('normal');
export const dialogueSpeed = readonly(speed);
const validSpeed = (value: unknown): DialogueSpeed => value === 'fast' || value === 'instant' ? value : 'normal';

/** Local UI preference, independent of character saves and commands. */
export function setDialogueSpeed(value: DialogueSpeed): boolean {
  speed.value = validSpeed(value);
  try { localStorage.setItem(key, speed.value); return true; }
  catch { return false; }
}

/** Owned by the app, so loading preferences never depends on opening settings. */
export function useDialoguePreferences() {
  function sync(event: StorageEvent) {
    if (event.key === key || event.key === null) speed.value = validSpeed(event.newValue);
  }
  onMounted(() => {
    try { speed.value = validSpeed(localStorage.getItem(key)); }
    catch { speed.value = 'normal'; }
    window.addEventListener('storage', sync);
  });
  onBeforeUnmount(() => window.removeEventListener('storage', sync));
}
