<script setup lang="ts">
import { computed } from "vue";
import { ferryPouchArt, ferryPouchPoint } from "./arrival-presentation";

const props = defineProps<{ landed: boolean; label: string; selected: boolean; disabled: boolean }>();
const emit = defineEmits<{ inspect: [] }>();
const position = computed(() => {
  const { x, y } = ferryPouchPoint(props.landed);
  return { left: `${x}%`, top: `${y}%` };
});
</script>

<template>
  <button
    type="button"
    class="arrival-pouch"
    data-object="origin"
    :data-pouch-state="landed ? 'landed' : 'placed'"
    :style="position"
    :aria-label="label"
    :aria-pressed="selected"
    :disabled="disabled"
    @click="emit('inspect')"
  >
    <img :src="ferryPouchArt" width="384" height="223" alt="" draggable="false" />
    <span v-if="!selected" class="pouch-label">{{ label }}</span>
  </button>
</template>

<style scoped>
.arrival-pouch {
  position: absolute;
  display: grid;
  align-items: end;
  width: clamp(58px, 6.4vw, 96px);
  min-height: 44px;
  transform: translate(-50%, -100%);
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  transition: left 420ms ease-in-out, top 420ms ease-in-out;
}
.arrival-pouch img {
  display: block;
  width: 100%;
  height: auto;
  filter: drop-shadow(0 4px 3px #142019ba);
  pointer-events: none;
}
.arrival-pouch:disabled { opacity: 1; }
.arrival-pouch:is(:hover, :focus-visible) img {
  filter: brightness(1.12) drop-shadow(0 4px 4px #142019ba);
}
.pouch-label {
  position: absolute;
  z-index: 1;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  padding: 2px 8px;
  background: #142b24e8;
  border-bottom: 1px solid #bca16b;
  font-size: 12px;
  white-space: nowrap;
}
@media (prefers-reduced-motion: reduce) {
  .arrival-pouch { transition: none; }
}
</style>
