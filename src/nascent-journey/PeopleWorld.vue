<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
const props = defineProps<{ game: State; openingPass?: boolean }>();
const j = computed(() => props.game.nascentJourney);
</script>
<template>
  <i
    v-if="
      j.location === 'pass' && j.ending.outcome === 'stay' && j.pilgrimage.pass && !openingPass
    "
    class="watch-light"
    aria-label="后辈身后点着的值夜灯"
  ></i>
  <img
    v-if="j.location === 'trialBank' && j.people?.skiff === 'reserved'"
    class="field-boat"
    src="/art/nascent-journey/empty-skiff.webp"
    alt="民船后方驶来的澄渊空舟"
  />
</template>
<style scoped>
.field-boat {
  position: absolute;
  pointer-events: none;
  z-index: 3;
}
.watch-light {
  position: absolute;
  left: 67%;
  bottom: 20%;
  height: 5%;
  width: 1.1%;
  background: radial-gradient(
    ellipse,
    #fff1aa 0%,
    #bc762c 43%,
    #44392e 51% 69%,
    transparent 72%
  );
  border-bottom: 3px solid #403b2d;
  filter: drop-shadow(0 0 0.35rem #e2ad67);
  pointer-events: none;
}
.field-boat {
  width: 15%;
  left: 48%;
  top: 40%;
}
</style>
