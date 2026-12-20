<script setup lang="ts">
import { ref, watch } from 'vue';
import PanelFoldButton from '../PanelFoldButton.vue';
import PanelFoldTransition from '../PanelFoldTransition.vue';

const props = withDefaults(defineProps<{
  as?: 'div' | 'aside';
  content: string | readonly string[];
}>(), { as: 'div' });

const open = ref(true);
function reopen() { open.value = true; }
function close() { open.value = false; }
defineExpose({ open, reopen, close });
watch(() => props.content, (next, previous) => {
  if (typeof next === 'string' || typeof previous === 'string' ||
      next.length !== previous.length || next.some((line, i) => line !== previous[i])) reopen();
});

</script>

<template>
  <PanelFoldTransition>
    <component :is="as" v-if="open" class="dialogue-panel">
      <slot />
      <PanelFoldButton class="dialogue-close" aria-label="收起对白" @click.stop="close" />
    </component>
  </PanelFoldTransition>
</template>

<style scoped>
:where(.dialogue-panel) { position: relative; }
.dialogue-panel {
  --dialogue-close-width: 40px;
  --dialogue-close-inset: 8px;
  --dialogue-close-top: 6px;
  /* Keep the entire hit area clear, including when scene frames set their own padding. */
  padding-inline-end: calc(var(--dialogue-close-width) + var(--dialogue-close-inset) + 8px) !important;
  overflow-wrap: anywhere;
}
.dialogue-panel.speech-bubble {
  --dialogue-close-inset: 12px;
  --dialogue-close-top: 8px;
}
.dialogue-panel > .dialogue-close {
  position: absolute;
  z-index: 1;
  inset: var(--dialogue-close-top) var(--dialogue-close-inset) auto auto;
}
</style>
