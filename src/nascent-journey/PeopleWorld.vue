<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { peopleError } from "./old-acquaintances";
const props = defineProps<{ game: State; openingPass?: boolean }>();
const j = computed(() => props.game.nascentJourney);
const bottle = computed(() => j.value.location === "gate" && (j.value.people?.que
  ? j.value.people.que.result !== "opposed" : !peopleError(props.game, "openQueBequest")));
</script>
<template>
  <img
    v-if="bottle"
    class="field-bottle"
    src="/art/items/clarity-pill.webp"
    alt="系在旧炉绳上的药瓶"
  />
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
.field-boat,
.field-bottle {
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
.field-bottle {
  left: 47%;
  top: 73%;
  width: 3%;
  filter: drop-shadow(1px 2px 2px #29251f);
}
</style>
