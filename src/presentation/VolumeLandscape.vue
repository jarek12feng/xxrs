<script setup lang="ts">
import { ref, watch } from "vue";
import { draw } from "../combat";

const props = defineProps<{ image: string; seed: number; realm: number; courtyard?: boolean }>();
const emit = defineEmits<{ ready: [] }>();
const current = ref(props.image);
const previous = ref("");
const light = ref("");
const wash = ref(0);

// Keep the painted plate underneath until the next one is decoded. Repeated
// steps on the same plate (especially combat turns) never start a transition.
watch(() => props.image, async (url, _, onCleanup) => {
  let cancelled = false;
  onCleanup(() => { cancelled = true; });
  if (current.value === url) return;
  const next = new Image();
  next.src = url;
  try { await next.decode?.(); } catch { /* Let the CSS background retry. */ }
  if (cancelled) return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.hidden) {
    previous.value = "";
  } else {
    const choices = /river|sea|ferry|shore|tide|harbor|water|pool/.test(url)
      ? ["#78bccd", "#92cfc8", "#c7e3db"]
      : /lamp|forge|hall|court|market|sunset/.test(url)
        ? ["#efbe83", "#dcc095", "#e0ab7c"]
        : props.realm >= 2 || /night|moon|thunder/.test(url)
          ? ["#b7bfe9", "#99accd", "#b0d1df"]
          : ["#c9dabe", "#b8d5cb", "#c7d4d8"];
    const tones = choices.filter(t => t !== light.value);
    light.value = tones[Math.floor(draw(props.seed).value * tones.length)]!;
    previous.value = current.value;
    wash.value++;
  }
  current.value = url;
  emit("ready");
});
</script>

<template>
  <div class="view-land" :class="{ courtyard, changing: current !== image }" :style="{ backgroundImage: 'url(' + current + ')' }" aria-hidden="true">
    <i v-if="previous" :key="wash" :style="{ backgroundImage: 'url(' + previous + ')', color: light }"
      @animationend.self="previous = ''" @animationcancel.self="previous = ''" />
  </div>
</template>

<style scoped>
.view-land { overflow: hidden; pointer-events: none; }
i, i::after { position: absolute; inset: 0; }
i {
  background: inherit;
  animation: disperse .52s ease-in-out both;
}
i::after {
  content: "";
  background: currentColor;
  mask: url("/art/ui/cloud-bank.svg") center / cover;
  animation: drift .48s ease-out both;
}
@keyframes disperse { to { opacity: 0; } }
@keyframes drift {
  from { opacity: 0; transform: translateY(5%); }
  48% { opacity: .28; }
  to { opacity: 0; transform: translateY(-9%); }
}
@media (prefers-reduced-motion: reduce) { i { display: none; } }
</style>
