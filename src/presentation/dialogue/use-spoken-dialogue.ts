import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { dialogueSpeed as speed } from './preferences';

export function useSpokenDialogue(source: () => readonly string[]) {
  const lines = computed(() => source().filter(line => line.trim()));
  const turn = ref(0);
  const count = ref(0);
  const skipped = ref(false);
  const reduced = ref(false);
  const current = computed(() => lines.value[turn.value] ?? '');
  const characters = computed(() => Array.from(current.value));
  const complete = computed(() => count.value >= characters.value.length);
  const more = computed(() => turn.value < lines.value.length - 1);
  const full = computed(() => skipped.value ? lines.value.join('\n') : current.value);
  const visible = computed(() => skipped.value ? full.value : characters.value.slice(0, count.value).join(''));
  let timer: ReturnType<typeof setTimeout> | undefined;
  let media: MediaQueryList | undefined;
  let disposed = false;

  function stop() { if (timer !== undefined) clearTimeout(timer); timer = undefined; }
  function skip() { stop(); skipped.value = true; }
  function schedule() {
    stop();
    if (disposed || skipped.value || complete.value) return;
    const previous = characters.value[count.value - 1] ?? '';
    const delay = speed.value === 'fast' ? 12 : /[。！？；…]/u.test(previous) ? 180 : /[，、：]/u.test(previous) ? 100 : 35;
    timer = setTimeout(() => { timer = undefined; count.value++; schedule(); }, delay);
  }
  function restart() {
    stop(); turn.value = 0; count.value = 0;
    skipped.value = reduced.value || speed.value === 'instant' || document.hidden;
    schedule();
  }
  function advance() {
    if (skipped.value) return;
    stop();
    if (!complete.value) { count.value = characters.value.length; return; }
    if (more.value) { turn.value++; count.value = 0; schedule(); }
  }
  function visibility() { if (document.hidden) skip(); }
  function motion() { reduced.value = !!media?.matches; if (reduced.value) skip(); }

  // Compare content instead of array identity: parent projections may allocate arrays.
  watch(() => JSON.stringify(lines.value), restart, { immediate: true });
  watch(speed, () => { if (speed.value === 'instant') skip(); else schedule(); });
  onMounted(() => {
    media = window.matchMedia('(prefers-reduced-motion: reduce)');
    motion(); media.addEventListener('change', motion);
    document.addEventListener('visibilitychange', visibility);
  });
  onBeforeUnmount(() => {
    disposed = true;
    stop(); media?.removeEventListener('change', motion);
    document.removeEventListener('visibilitychange', visibility);
  });
  return { turn, lines, skipped, complete, more, full, visible, advance, skip };
}
