<script setup lang="ts">
import { useId } from 'vue';
withDefaults(defineProps<{ signpost?: boolean }>(), { signpost: false });
const grain = `wood-${useId()}`;
</script>
<template>
  <svg class="wooden-arrow" :class="{ 'wooden-arrow--signpost': signpost }"
    :viewBox="signpost ? '0 0 92 88' : '0 0 92 46'" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient :id="grain" x1="0" y1="0" x2="0.12" y2="1">
        <stop offset="0" stop-color="#d4a56b" />
        <stop offset="0.2" stop-color="#b98650" />
        <stop offset="0.6" stop-color="#8a5a32" />
        <stop offset="1" stop-color="#623f27" />
      </linearGradient>
    </defs>
    <g v-if="signpost">
      <path d="M35 31L46 30 49 85 35 86Z" fill="#68472e" stroke="#36291e" stroke-width="2" />
      <path d="M38 38L39 82M43 41L46 79" fill="none" stroke="#c09a63" stroke-opacity=".5" />
      <path d="M29 85Q40 81 54 85" fill="none" stroke="#263b27" stroke-width="3" />
    </g>
    <g :transform="signpost ? 'rotate(-12 43 25)' : undefined">
      <path d="M6 10L61 8 61 2 87 23 62 44 61 37 5 39 7 26 4 18Z"
        :fill="`url(#${grain})`" stroke="#3e2a1c" stroke-width="2.5" stroke-linejoin="round" />
      <path d="M8 12L59 10M64 6L82 23M9 36L59 34 63 40" fill="none" stroke="#e2bc81" stroke-opacity=".7" stroke-width="1.4" />
      <path d="M11 17Q27 13 43 17T67 17M9 23Q24 27 39 22T74 22M12 31Q27 28 45 31T64 29M21 12L32 14M48 36L57 33"
        fill="none" stroke="#54371f" stroke-opacity=".65" stroke-width="1.2" stroke-linecap="round" />
      <ellipse cx="53" cy="23" rx="6" ry="2.8" fill="none" stroke="#634123" stroke-width="1.3" />
      <path d="M51 23L56 23" stroke="#4d321d" stroke-width="1.3" />
      <circle cx="16" cy="17" r="2.1" fill="#443b2b" stroke="#c1a16b" stroke-width=".7" />
      <circle cx="17" cy="31" r="2.1" fill="#443b2b" stroke="#c1a16b" stroke-width=".7" />
    </g>
  </svg>
</template>
<style scoped>
.wooden-arrow {
  display: inline-block;
  width: 36px;
  height: 20px;
  flex: 0 0 auto;
  vertical-align: middle;
  margin-inline: 5px;
  overflow: visible;
  filter: drop-shadow(0 2px 2px #0007);
  pointer-events: none;
}
.wooden-arrow--signpost { width: 64px; height: 62px; margin: 0; }
button:is(:hover, :focus-visible, [aria-pressed="true"]) > .wooden-arrow {
  filter: brightness(1.15) drop-shadow(0 2px 3px #0009);
}
</style>
