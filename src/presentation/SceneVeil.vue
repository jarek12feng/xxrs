<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { draw } from "../combat/random";
import { observeActionEnvironment } from "./actor-action/environment";

const props = defineProps<{ scene: string; backdrop?: string; seed: number; covered: boolean }>();
const effects = ["mist", "scroll", "doors", "moon"] as const;
const effect = ref<typeof effects[number]>();
let environment: ReturnType<typeof observeActionEnvironment> | undefined;
let stream: number | undefined;
const serial = ref(0);

function clear() { effect.value = undefined; }
onMounted(() => {
  environment = observeActionEnvironment(clear);
  window.addEventListener("pointerdown", clear, true);
  window.addEventListener("keydown", clear, true);
});
onBeforeUnmount(() => {
  environment?.dispose();
  window.removeEventListener("pointerdown", clear, true);
  window.removeEventListener("keydown", clear, true);
});

// A lazy chapter can report its first image several frames after navigation.
// Only two actual backdrops within the same chapter constitute another move.
watch([() => props.scene, () => props.covered, () => props.backdrop], ([scene, covered, image], [before, , previous]) => {
  if (covered || document.hidden || environment?.reduced()) return clear();
  if (scene === before && (!previous || !image || image === previous)) return;
  // Independent presentation stream. Draw with replacement, never advance the save.
  const pick = draw(stream ?? Math.imul(props.seed || 1, 0x9e3779b1) >>> 0);
  stream = pick.seed;
  serial.value++;
  effect.value = effects[Math.floor(pick.value * effects.length)];
}, { flush: "post" });
</script>

<template>
  <div v-if="effect" :key="serial" class="scene-veil" :data-effect="effect"
    aria-hidden="true" inert @animationend.self="clear">
    <template v-if="effect === 'mist'"><i class="cloud" /><i class="cloud near" /></template>
    <div v-else-if="effect === 'scroll'" class="blind"><i class="roller" /></div>
    <template v-else-if="effect === 'doors'"><i class="door" /><i class="door right" /></template>
    <template v-else><i class="pool" /><i class="ripple" /><i class="ripple echo" /></template>
  </div>
</template>

<style scoped src="./scene-veil.css"></style>
