<script setup lang="ts">
import { computed } from "vue";
import { ferryPouchArt, ferryPouchPoint, type pouchLiftFrame } from "./arrival-presentation";

const props = defineProps<{ landed: boolean; label: string; selected: boolean; disabled: boolean; lift?: ReturnType<typeof pouchLiftFrame> }>();
const emit = defineEmits<{ inspect: [] }>();
const position = computed(() => {
  const { x, y } = ferryPouchPoint(props.lift ? !props.lift.placed : props.landed);
  return { left: `${x}%`, top: `${y}%` };
});
</script>

<template>
  <button
    type="button"
    class="arrival-pouch"
    data-object="origin"
    :data-pouch-state="lift ? 'moving' : landed ? 'landed' : 'placed'"
    :style="position"
    :aria-label="label"
    :aria-pressed="selected"
    :disabled="disabled"
    @click="emit('inspect')"
  >
    <img v-if="!lift?.holding" :src="ferryPouchArt" width="384" height="223" alt="" draggable="false" />
    <span v-if="!selected && !lift" class="pouch-label">{{ label }}</span>
  </button>
</template>

<style scoped>
.arrival-pouch {
  position: absolute;
  display: grid;
  align-items: end;
  width: clamp(48px, min(6.4vw, 10.8vh), 165px);
  min-height: 44px;
  transform: translate(-50%, -100%);
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
}
.arrival-pouch img {
  display: block;
  width: 100%;
  height: auto;
  filter: drop-shadow(0 4px 3px #142019ba);
  pointer-events: none;
}
.arrival-pouch:disabled { opacity: 1; }
.arrival-pouch[data-pouch-state="moving"] { outline: none; pointer-events: none; }
@media (prefers-reduced-motion:no-preference) {
  .arrival-pouch[data-pouch-state="landed"][aria-pressed="false"]::before {
    content:""; position:absolute; inset:auto 68% 8% auto; width:58%; height:18%;
    border-radius:50%; border:1px solid #e0f7efb8; pointer-events:none;
    animation:wet-stone 2.7s ease-out infinite;
  }
  @keyframes wet-stone {
    0%,24% { transform:scale(.08); opacity:0; }
    32% { opacity:.88; }
    79%,100% { transform:scale(1.5); opacity:0; }
  }
}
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
</style>
