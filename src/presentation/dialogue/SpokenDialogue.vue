<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useSpokenDialogue } from './use-spoken-dialogue';
const props = defineProps<{ lines: readonly string[]; tone?: 'paper' | 'dark'; beforeChoice?: boolean }>();
const emit = defineEmits<{ revealed: [] }>();
const { turn, lines, skipped, complete, more, full, visible, advance, skip } = useSpokenDialogue(() => props.lines);
const content = ref<HTMLElement>();
watch(full, () => { if (content.value) content.value.scrollTop = 0; });
watch([() => props.beforeChoice, full, skipped, complete, more], () => {
  if (!props.beforeChoice || !(skipped.value || (complete.value && !more.value))) return;
  // The anchored panel grows upwards when replies become available. Keep
  // the line in place for the first frame, then uncover the replies below it.
  const dock = content.value?.closest<HTMLElement>('.conversation-dock');
  const top = dock?.offsetTop;
  emit('revealed');
  if (!dock || top === undefined || !dock.animate || document.hidden ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  nextTick(() => {
    if (!dock.isConnected || !dock.contains(content.value ?? null)) return;
    const rise = top - dock.offsetTop;
    if (rise <= 1 || rise >= dock.offsetHeight) return;
    dock.animate([
      { translate: '0 ' + rise + 'px', clipPath: 'inset(-12px -12px ' + rise + 'px)' },
      { translate: '0 0', clipPath: 'inset(-12px -12px 0)' },
    ], { duration: 210, easing: 'ease-out' });
  });
}, { immediate: true });
function readAll() {
  content.value?.focus({ preventScroll: true });
  skip();
}

function readKey(event: KeyboardEvent) {
  if (event.defaultPrevented || event.isComposing || event.key !== ' ' ||
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const box = content.value;
  if (!box || box.closest('[inert],[hidden],[aria-hidden="true"]')) return;
  const target = event.target instanceof Element ? event.target : document.activeElement;
  if (target && !box.contains(target)) {
    // Space on a reply, input or menu keeps its native action. Only the
    // selected scene actor can pass its shortcut on to the open conversation.
    const trigger = target.closest('[data-hotspot][aria-pressed="true"],[data-object][aria-pressed="true"]');
    if (trigger && !trigger.closest('.narrative-stage,.opening-stage')?.contains(box)) return;
    if (!trigger && target.closest('button,a,input,textarea,select,summary,[contenteditable],[role="button"]')) return;
    if (target.closest('[role="dialog"],.modal') !== box.closest('[role="dialog"],.modal') && target !== document.body) return;
    if (document.querySelectorAll('.spoken-dialogue:not([inert] *, [hidden] *, [aria-hidden="true"] *)').length !== 1) return;
  }
  if (skipped.value || (complete.value && !more.value)) return;
  event.preventDefault();
  if (!event.repeat) advance();
}
onMounted(() => document.addEventListener('keydown', readKey));
onBeforeUnmount(() => document.removeEventListener('keydown', readKey));
</script>

<template>
  <div class="spoken-dialogue" :class="{ 'spoken-dark': tone === 'dark' }" @keydown="($event.repeat || $event.altKey || $event.ctrlKey || $event.metaKey) && [' ', 'Enter'].includes($event.key) && $event.preventDefault()">
    <div ref="content" class="speech-content" tabindex="0" aria-label="对白内容">
      <button type="button" class="spoken-line" :disabled="skipped || (complete && !more)"
        :aria-label="skipped ? '对白已显示' : !complete ? '立即显示本句' : more ? '下一句' : '对白已显示'"
        @click.stop="advance">
        <span class="spoken-layout" aria-hidden="true">{{ full }}</span>
        <span :key="full" class="spoken-visible" aria-hidden="true">{{ visible }}</span>
      </button>
      <span class="spoken-accessible" aria-live="polite" aria-atomic="true">{{ full }}</span>
    </div>
    <div v-if="!skipped && (!complete || more)" class="spoken-controls">
      <span>点击文字或按空格{{ !complete ? '补全' : '继续' }}<template v-if="lines.length > 1">　{{ turn + 1 }} / {{ lines.length }}</template></span>
      <button v-if="beforeChoice" type="button" class="read-all" @click.stop="readAll">快进本段</button>
    </div>
  </div>
</template>

<style scoped>
.spoken-dialogue { min-width:0; }
.spoken-dialogue .speech-content { min-width:0; overflow-x:hidden; overflow-y:auto; max-height:min(var(--bubble-content-height, 380px), var(--bubble-dialogue-height, 380px)); }
.spoken-dialogue .spoken-line { display:grid; grid-template-columns:minmax(0,1fr); min-width:0; width:100%; padding:0; border:0; background:transparent; box-shadow:none; text-align:left; color:inherit; font:inherit; font-size:15px; line-height:1.85; white-space:pre-line; cursor:pointer; }
.spoken-dialogue .spoken-line:disabled { opacity:1; cursor:default; color:inherit; background:transparent; }
.spoken-dialogue .spoken-line > span { grid-area:1/1; color:inherit; min-width:0; overflow-wrap:anywhere; }
.spoken-layout { visibility:hidden; }
.spoken-line:focus-visible { outline:2px solid #7d3f26; outline-offset:3px; }
.spoken-controls { display:flex; align-items:center; gap:8px; flex-wrap:wrap; white-space:normal; margin-top:8px; font-size:12px; line-height:1.5; color:#664b2e; }
.spoken-controls > span { flex:1 1 140px; min-width:0; }
.spoken-controls .read-all { color:inherit; font-size:14px; padding:4px 12px; min-height:30px; background:#112921; border:1px solid #bba06b88; }
.spoken-accessible { position:absolute; width:1px; height:1px; padding:0; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
.spoken-dark .spoken-controls { color:#d8c99f; }
.spoken-dark .spoken-line:focus-visible { outline-color:#f2d291; }
:global(.large-reading .spoken-dialogue .spoken-line) { font-size:19px; }
</style>
