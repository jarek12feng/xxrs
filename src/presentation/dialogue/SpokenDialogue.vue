<script setup lang="ts">
import { useSpokenDialogue } from './use-spoken-dialogue';
const props = defineProps<{ lines: readonly string[]; tone?: 'paper' | 'dark' }>();
const { turn, lines, skipped, complete, more, full, visible, advance, skip } = useSpokenDialogue(() => props.lines);
</script>

<template>
  <div class="spoken-dialogue" :class="{ 'spoken-dark': tone === 'dark' }" @keydown="($event.repeat || $event.altKey || $event.ctrlKey || $event.metaKey) && [' ', 'Enter'].includes($event.key) && $event.preventDefault()">
    <div class="speech-content" tabindex="0" aria-label="对白内容">
      <button type="button" class="spoken-line" :disabled="skipped || (complete && !more)"
        :aria-label="skipped ? '对白已显示' : !complete ? '立即显示本句' : more ? '下一句' : '对白已显示'"
        @click.stop="advance">
        <span class="spoken-layout" aria-hidden="true">{{ full }}</span>
        <span class="spoken-visible" aria-hidden="true">{{ visible }}</span>
      </button>
      <span class="spoken-accessible" aria-live="polite" aria-atomic="true">{{ full }}</span>
    </div>
    <div class="spoken-controls">
      <span>{{ skipped ? '' : !complete ? '点击文字继续' : more ? `点击继续 ${turn + 1}/${lines.length}` : '' }}</span>
      <button type="button" class="spoken-skip" :disabled="skipped" @click.stop="skip">显示全文</button>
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
.spoken-controls > button { flex:0 0 auto; margin-left:auto; white-space:nowrap; }
.spoken-controls button { margin:0; padding:3px 6px; min-height:28px; font-size:12px; color:#533a25; border:1px solid #b69b70; background:#fff8e6; border-radius:4px; }
.spoken-accessible { position:absolute; width:1px; height:1px; padding:0; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
.spoken-dark .spoken-controls { color:#d8c99f; }
.spoken-dark .spoken-controls button { color:#f4ead1; background:#294839; border-color:#a59060; }
.spoken-dark .spoken-line:focus-visible { outline-color:#f2d291; }
:global(.large-reading .spoken-dialogue .spoken-line) { font-size:19px; }
</style>
