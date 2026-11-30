<script setup lang="ts">
import type { TribulationPresentation } from "./presentation";

defineProps<{ implement: NonNullable<NonNullable<TribulationPresentation["result"]>["implement"]> }>();
</script>

<template>
  <div class="thunder-implement" :data-tool="implement.tool" :data-move="implement.move" aria-hidden="true">
    <i />
    <img :src="implement.image" alt="" />
  </div>
</template>

<style scoped>
.thunder-implement {
  position: absolute;
  left: 39.5%;
  bottom: 42%;
  width: clamp(40px, 5%, 82px);
  aspect-ratio: 1;
  z-index: 4;
  --tool-light: #e1c889;
  --tool-pitch: 0deg;
}
img, i {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
img {
  object-fit: contain;
  filter: drop-shadow(0 0 6px var(--tool-light));
  animation: rise 1.3s ease-out both;
}
i {
  box-sizing: border-box;
  border: 2px solid var(--tool-light);
  border-radius: 50%;
  box-shadow: inset 0 0 12px var(--tool-light), 0 0 12px var(--tool-light);
  animation: pulse 1.3s ease-out both;
}
[data-tool="bell"] i { border-style: double; border-width: 5px; }
[data-tool="tideSeal"] i { border-radius: 8%; transform: rotate(45deg) scaleY(.62); }
[data-tool="vial"] { --tool-light: #9ee5ce; --tool-pitch: -52deg; }
[data-tool="vial"] i { border-right-color: transparent; transform: scaleX(.8) rotate(32deg); }
[data-tool="mirror"] { --tool-light: #fff0c3; --tool-pitch: -20deg; }
[data-tool="spiritPearl"] { --tool-light: #b8ecff; }
[data-move="discern"] i { transform: scaleY(.52); border-bottom-color: transparent; }
[data-move="strike"]:not([data-tool="cord"]) {
  --tool-pitch: -29deg;
  --tool-light: #e5ecf2;
  --lift: -98%;
}
[data-tool="tideBlade"] { --tool-light: #9eece1; }
[data-move="strike"]:not([data-tool="cord"]) i {
  border: 0;
  border-right: 4px solid var(--tool-light);
  box-shadow: 5px 0 5px -5px var(--tool-light);
  transform: translate(25%, -95%) skewX(-23deg) scaleY(1.6);
}
[data-tool="cord"] { --tool-light: #cae2b0; --tool-pitch: -26deg; }
[data-tool="cord"] i { border-left-color: transparent; transform: rotate(15deg) scaleY(.7); }
@keyframes rise {
  0% { opacity: 0; transform: translate(-35%, 34%); }
  28%, 45% { opacity: 1; transform: translate(0, var(--lift, -12%)) rotate(var(--tool-pitch)); }
  100% { opacity: 0; transform: translate(-28%, 28%) scale(.65); }
}
@keyframes pulse {
  0%, 22% { opacity: 0; scale: .4; }
  43% { opacity: .9; scale: 1.05; }
  100% { opacity: 0; scale: 2.4; }
}
@media (prefers-reduced-motion: reduce) {
  .thunder-implement { display: none; }
}
</style>
