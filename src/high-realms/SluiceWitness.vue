<script setup lang="ts">
import { onMounted, ref, watch } from "vue";

const props = defineProps<{ opened: boolean; nearDark: boolean; showStone: boolean }>();
const bank = ref<HTMLCanvasElement>();
let draw: ((opened: boolean, nearDark: boolean, showStone: boolean) => void) | undefined;
function update() {
  draw?.(props.opened, props.nearDark, props.showStone);
}
watch(() => [props.opened, props.nearDark, props.showStone], update);
onMounted(async () => {
  const canvas = bank.value;
  if (!canvas) return;
  try {
    const { prepareSluiceBank } = await import("../gate-cinema/half-gate");
    if (bank.value !== canvas) return;
    draw = await prepareSluiceBank(canvas);
    if (bank.value === canvas) update();
  } catch {
    // The receipt also describes the stone and the change in the lamps.
  }
});
</script>

<template>
  <canvas ref="bank" class="sluice-bank" width="1600" height="900" aria-hidden="true" />
</template>

<style scoped>
.sluice-bank {
  position: absolute;
  inset: 0;
  z-index: -2;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
}
@media (prefers-reduced-motion: no-preference) {
  .sluice-bank { animation: surface .45s ease-in both }
}
@keyframes surface { from { opacity: 0 } }
</style>
