<script setup lang="ts">
import type { Move } from "../combat";

defineProps<{ tell?: Move; hit?: boolean; quiet?: boolean }>();
</script>

<template>
  <div class="reflection-monument" :data-tell="tell" :data-hit="hit || undefined" :data-quiet="quiet || undefined">
    <img src="/art/conclave/spirit-array-stone-v1.webp" alt="照神阵枢" />
    <span class="reflection-spill" aria-hidden="true" />
  </div>
</template>

<style scoped>
.reflection-monument {
  --spirit-light: 169 241 214;
  position: absolute;
  aspect-ratio: 1.36;
  translate: -51% -49%;
  pointer-events: none;
}
.reflection-monument::before {
  position: absolute;
  inset: auto -5% -8%;
  height: 27%;
  background: radial-gradient(ellipse, #161d1b96, transparent 72%);
  content: "";
}
.reflection-monument img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: filter .25s ease-out;
}
.reflection-spill {
  position: absolute;
  inset: -12%;
  opacity: .68;
  background:
    radial-gradient(ellipse 18% 22% at 51% 49%, rgb(var(--spirit-light) / .35), transparent 70%),
    radial-gradient(ellipse 29% 8% at 51% 86%, rgb(var(--spirit-light) / .15), transparent 74%);
  mix-blend-mode: screen;
  transition: opacity .25s ease-out;
}
[data-tell="guard"] { --spirit-light: 208 233 176; }
[data-tell="discern"] { --spirit-light: 159 222 243; }
[data-tell="strike"] .reflection-spill { opacity: .42; }
[data-hit] .reflection-spill { animation: stone-glint 300ms ease-out both; }
[data-quiet] img { filter: brightness(.77) saturate(.62); }
[data-quiet] .reflection-spill { opacity: 0; }
@keyframes stone-glint {
  0% { opacity: .85; }
  30% { opacity: 1; filter: brightness(2.1); }
  100% { opacity: .68; }
}
@media (prefers-reduced-motion: reduce) {
  .reflection-monument img,.reflection-spill { transition: none; }
  [data-hit] .reflection-spill { animation: none; }
}
</style>
