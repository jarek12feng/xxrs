import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { dialogueSpeed as speed } from './preferences';

// Two ordinary lines in the desktop dock. Prefer a breath in the text to
// splitting a name, and never discard punctuation or split a Unicode pair.
function pages(line: string) {
  const text = Array.from(line);
  const result: string[] = [];
  let start = 0;
  while (text.length - start > 76) {
    let end = start + 74;
    while (end > start + 40 && !/[。！？；，、…]/u.test(text[end - 1]!)) end--;
    if (end === start + 40) end = start + 74;
    while (/[”’」』）】。！？；，、…]/u.test(text[end] ?? '')) end++;
    result.push(text.slice(start, end).join(''));
    start = end;
  }
  if (start < text.length) result.push(text.slice(start).join(''));
  return result;
}

// Only multi-page exchanges with a decision wait for the last turn. A reply
// remains available when the same speech is folded or replayed.
export function useReplyGate(source: () => readonly string[] | undefined) {
  const exchange = computed(() => source()?.filter(line => line.trim()).flatMap(pages).join('\n') ?? '');
  const read = ref(false);
  watch(exchange, () => { read.value = false; });
  const waiting = computed(() => !read.value && exchange.value.includes('\n'));
  function revealReplies() { read.value = true; }
  return { waiting, revealReplies };
}

export function useSpokenDialogue(source: () => readonly string[]) {
  const original = computed(() => source().filter(line => line.trim()));
  const lines = computed(() => original.value.flatMap(pages));
  const turn = ref(0);
  const count = ref(0);
  const skipped = ref(false);
  const reduced = ref(false);
  const current = computed(() => lines.value[turn.value] ?? '');
  const characters = computed(() => Array.from(current.value));
  const complete = computed(() => count.value >= characters.value.length);
  const more = computed(() => turn.value < lines.value.length - 1);
  const full = computed(() => skipped.value ? original.value.join('\n') : current.value);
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
  watch(original, (next, previous) => {
    if (next.length !== previous?.length || next.some((line, i) => line !== previous[i])) restart();
  }, { immediate: true });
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
