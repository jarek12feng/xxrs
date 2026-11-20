<script setup lang="ts">
import { luAtPost, yuKeepsRuler } from "./people-history";
import { computed } from "vue";
import type { State } from "../world";
import { peopleError, queRemaining } from "./old-acquaintances";
const props = defineProps<{ game: State }>();
const j = computed(() => props.game.nascentJourney);
const que = computed(
  () =>
    j.value.location === "gate" &&
    (j.value.people?.que ||
      !peopleError(props.game, "blockQueOnGate") ||
      !peopleError(props.game, "openQueBequest")),
);
</script>
<template>
  <img
    v-if="j.location === 'pass' && yuKeepsRuler(game)"
    class="field-guest yu"
    src="/art/characters/yuqing.webp"
    alt="值尺的郁青在药棚外候车"
  />
  <img
    v-if="j.location === 'ferry' && luAtPost(game)"
    class="field-guest lu"
    src="/art/characters/luchi.webp"
    alt="陆迟抱着寄信匣在驿簿旁等候"
  />
  <img
    v-if="que && !j.people?.que && queRemaining(game) > 0"
    class="field-guest"
    src="/art/nascent-journey/que-xingzhou.webp"
    alt="侧闸那头，阙行舟把炉绳绕在自己腕上"
  />
  <img
    v-else-if="que && j.people?.que?.result !== 'opposed'"
    class="field-bottle"
    src="/art/items/clarity-pill.webp"
    alt="系在旧炉绳上的药瓶"
  />
  <img
    v-if="
      j.location === 'pass' &&
      j.ending.outcome === 'stay' &&
      j.pilgrimage.pass &&
      j.people?.challenge !== 'won'
    "
    class="field-guest young"
    :key="j.people?.duel?.turn"
    :class="{ lunge: j.people?.duel }"
    src="/art/hero-male/foundation-guard.webp"
    alt="上山请教剑法的后辈横剑守灯"
  />
  <i
    v-if="
      j.location === 'pass' && j.ending.outcome === 'stay' && j.pilgrimage.pass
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
.field-guest,
.field-boat,
.field-bottle {
  position: absolute;
  pointer-events: none;
  z-index: 3;
}
.field-guest {
  left: 43%;
  bottom: 19%;
  height: 24%;
  filter: drop-shadow(0 0.3em 0.3em #19232199);
}
.yu {
  left: 21%;
  bottom: 22%;
  height: 23%;
}
.lu {
  left: 80%;
  bottom: 18%;
  height: 25%;
}
.young {
  left: 51%;
  bottom: 18%;
  height: 28%;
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
.lunge {
  animation: exchange 0.45s ease-out;
}
@keyframes exchange {
  50% {
    transform: translateX(-8%) rotate(-4deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .lunge {
    animation: none;
  }
}
</style>
