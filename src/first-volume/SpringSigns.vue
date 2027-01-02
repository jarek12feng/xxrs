<script setup lang="ts">
import { computed, ref, nextTick } from "vue";
import type { springSigns } from "./spring-signs";
const props = defineProps<{
  signs: ReturnType<typeof springSigns>;
  locked: boolean;
}>();
defineEmits<{ take: [id: string] }>();
const index = ref(-1);
const tried = ref(false);
const spot = computed(() => props.signs[index.value]);
const panel = ref<HTMLElement>();
let origin: HTMLElement | null;
async function open(i: number, event: Event) {
  origin = event.currentTarget as HTMLElement;
  index.value = i;
  tried.value = false;
  await nextTick();
  panel.value?.focus();
}
function close() {
  index.value = -1;
  origin?.focus();
}
</script>
<template>
  <div class="spring-marks" @keydown.esc.stop="close">
    <button
      v-for="(sign, i) in signs"
      :key="sign.id"
      :data-pool="sign.id"
      :aria-expanded="index === i"
      :disabled="locked"
      @click="open(i, $event)"
    >
      <img :src="'/art/scene-signs/' + sign.id + '.webp'" alt="" />
      <span>{{ sign.name }}</span>
    </button>
    <article v-if="spot" ref="panel" tabindex="-1" aria-live="polite">
      <b>{{ spot.name }}　{{ spot.hint }}</b>
      <p>{{ tried ? spot.again : spot.clue }} 这一浪只够参透一物。</p>
      <button v-if="index !== 1" @click="tried = true">{{ spot.miss }}</button>
      <button :disabled="locked" @click="$emit('take', spot.action)">
        {{ spot.answer }}
      </button>
      <button v-if="index === 1" @click="tried = true">{{ spot.miss }}</button>
      <button @click="close">再看别处</button>
    </article>
  </div>
</template>
<style scoped>
.spring-marks {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 2;
}
.spring-marks > button {
  position: absolute;
  pointer-events: auto;
  padding: 0;
  transform: translate(-50%, -50%);
  background: none !important;
  border: none;
  left: 46%;
  top: 49%;
}
button[data-pool="stoneSeed"] {
  left: 58%;
  top: 61%;
}
button[data-pool="bladeChip"] {
  left: 40%;
  top: 71%;
}
img {
  margin: 0 auto 3px;
  display: block;
  width: clamp(44px, 5.4vw, 100px);
  height: 8vh;
  object-fit: contain;
  filter: drop-shadow(0 0 5px #8de4e8);
}
span {
  padding: 0.15em 0.45em;
  background: #061e22dc;
  color: #ffedb3;
}
article {
  position: absolute;
  pointer-events: auto;
  bottom: 18%;
  left: 10%;
  width: 80%;
  text-align: center;
  padding: 1em;
  border: 1px solid #bc9963;
  background: #061d1af5;
}
b {
  color: #ffde96;
}
p {
  margin: 0.4em 0 0.8em;
}
article button {
  margin: 3px;
  border: 1px solid #ab966c;
  padding: 0.45em 0.8em;
  background: #17443c;
  font: inherit;
  color: #fffbdf;
  border-radius: 4px;
}
button {
  cursor: pointer;
  font: inherit;
}
button:focus-visible,
button:hover {
  outline: 2px solid #ffda8e;
  background: #326251;
}
article:focus {
  outline: none;
}
@media (prefers-reduced-motion: no-preference) {
  .spring-marks > button, article {
    animation: water-appear 210ms ease-out both;
  }
  @keyframes water-appear { from { opacity: 0 } to { opacity: 1 } }
}
</style>
