<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { draw } from "../combat";
import { observeActionEnvironment } from "./actor-action/environment";
import { passageChoices, type Passage, type PassageEffect } from "./cultivation-passage";

const props = defineProps<{ scene: string; backdrop?: string; seed: number; covered: boolean; arrival?: Passage }>();
const effects = ["mist", "scroll", "doors", "moon"] as const;
const effect = ref<PassageEffect>();
const layer = ref<HTMLElement>();
const phase = ref<"closing" | "opening">();
let last: PassageEffect | undefined;
let lastEntry: PassageEffect | undefined;
let lastExit: PassageEffect | undefined;
let environment: ReturnType<typeof observeActionEnvironment> | undefined;
let stream: number | undefined;
const serial = ref(0);

function show(choices: readonly PassageEffect[]) {
  const pick = draw(stream ?? Math.imul(props.seed || 1, 0x9e3779b1) >>> 0);
  stream = pick.seed;
  serial.value++;
  effect.value = choices[Math.floor(pick.value * choices.length)];
}

let finishClose: ((reveal: boolean) => void) | undefined;
let fallback: ReturnType<typeof setTimeout> | undefined;
function clear() {
  clearTimeout(fallback);
  if (finishClose) return finishClose(false);
  phase.value = undefined;
  effect.value = undefined;
}
function skip(event: Event) {
  if (phase.value === "closing") {
    // The old scene is still mounted. A skip must not operate its controls.
    event.preventDefault();
    event.stopImmediatePropagation();
  }
  clear();
}
function ended() {
  if (finishClose) finishClose(true);
  else clear();
}
function unavailable() {
  return props.covered || document.hidden || environment?.reduced();
}

// Resolve at the actual swap, so callers can focus the destination after nextTick.
async function cross(passage: Passage, swap: () => void) {
  if (finishClose) return;
  if (unavailable()) { swap(); return; }
  clear();
  const { entering } = passage;
  show(passageChoices(passage, last, entering ? lastEntry : lastExit));
  last = effect.value;
  if (entering) lastEntry = last;
  else lastExit = last;
  phase.value = "closing";
  const id = serial.value;
  await new Promise<void>(resolve => {
    finishClose = reveal => {
      finishClose = undefined;
      clearTimeout(fallback);
      phase.value = "opening";
      swap();
      // Keep the phase through Vue's post-flush watchers even on skip.
      if (!reveal) nextTick(() => { if (id === serial.value) clear(); });
      else fallback = setTimeout(clear, 900);
      resolve();
    };
    fallback = setTimeout(clear, 600);
    nextTick(() => {
      if (id === serial.value && !layer.value?.getAnimations?.().length) finishClose?.(false);
    });
  });
}
defineExpose({ cross });
onMounted(() => {
  environment = observeActionEnvironment(clear);
  window.addEventListener("pointerdown", skip, true);
  window.addEventListener("keydown", skip, true);
});
onBeforeUnmount(() => {
  clearTimeout(fallback);
  finishClose = undefined;
  environment?.dispose();
  window.removeEventListener("pointerdown", skip, true);
  window.removeEventListener("keydown", skip, true);
});

// A lazy chapter can report its first image several frames after navigation.
// Only two actual backdrops within the same chapter constitute another move.
watch([() => props.scene, () => props.covered, () => props.backdrop], ([scene, , image], [before, , previous]) => {
  if (unavailable()) return clear();
  if (phase.value) return;
  if (scene === before && (!previous || !image || image === previous)) return;
  const choices = props.arrival ? passageChoices(props.arrival, last) : effects.filter(effect => effect !== last);
  show(choices);
  last = effect.value;
  if (props.arrival) {
    // The command has already committed. Mask the cut immediately, without
    // dispatching it a second time or delaying the next player's input.
    phase.value = "opening";
    fallback = setTimeout(clear, 900);
  }
}, { flush: "post" });
</script>

<template>
  <div v-if="effect" ref="layer" :key="serial + (phase ?? '')" class="scene-veil" :data-effect="effect" :data-phase="phase"
    aria-hidden="true" :inert="phase !== 'closing'" @animationend.self="ended">
    <template v-if="effect === 'mist'"><i class="cloud" /><i class="cloud near" /></template>
    <div v-else-if="effect === 'scroll'" class="blind"><i class="roller" /></div>
    <template v-else-if="effect === 'doors'"><i class="door" /><i class="door right" /></template>
    <template v-else-if="effect === 'moon'"><i class="pool" /><i class="ripple" /><i class="ripple echo" /></template>
    <template v-else-if="effect === 'light'"><i class="halo" /><i class="moonlight" /></template>
    <template v-else><i class="vortex" /><i class="seal" /></template>
  </div>
</template>

<style scoped src="./scene-veil.css"></style>
