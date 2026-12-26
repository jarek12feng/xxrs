<script lang="ts">
export const landfallArt = {
  reef: "/art/wayfaring/first-reef.webp",
  prow: "/art/wayfaring/first-prow.webp",
};
</script>
<script setup lang="ts">
import { computed } from "vue";
import { ease } from "../horizon-cinema/layers";

const props = defineProps<{ progress: number; shore: string }>();
// Use voyage time so the roll, turn and approach all stop on pause.
const view = computed(() => {
  const p = props.progress;
  const turn = ease(p, .32, .79);
  const land = ease(p, .73, .89);
  return {
    shore: {
      backgroundImage: `url(${props.shore})`,
      transformOrigin: `${100 - 56 * turn}% 40%`,
      transform: `scale(${1 + (.85 - .38 * turn) * (1 - land)})`,
    },
    reef: {
      transform: `translate3d(${-30 - 80 * turn - 9 * p}%,${7 * p}%,0) scale(${1 + .19 * turn})`,
    },
    prow: {
      transform: `translate3d(${-50 + 12 * (1 - turn)}%,${3.1 * Math.sin(p * 16.5)}%,0) rotate(${.88 * Math.cos(p * 13)}deg)`,
      opacity: 1 - land,
    },
  };
});
</script>

<template>
  <div class="first-landfall" aria-hidden="true" :style="{opacity: ease(progress, .285, .33)}">
    <div class="quay" :style="view.shore" />
    <img class="reef" :src="landfallArt.reef" alt="" :style="view.reef" />
    <img class="prow" :src="landfallArt.prow" alt="" :style="view.prow" />
  </div>
</template>

<style scoped>
.first-landfall, .quay { position: absolute; inset: 0; }
.first-landfall { pointer-events: none; overflow: hidden; }
.quay { background: center / cover no-repeat; }
.first-landfall img { position: absolute; display: block; max-width: none; height: auto; }
.reef { bottom: -20%; left: 0; width: max(134vw, 178vh); transform-origin: 50% 90%; }
.prow { bottom: -16vh; left: 50%; width: max(138vw, 165vh); transform-origin: 50% 80%; }
</style>
