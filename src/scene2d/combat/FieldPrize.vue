<script setup lang="ts">
import { computed } from "vue";
import { atStake, fieldObjective } from "../../field-signs/field-prize";
import type { State } from "../../world";
const props = defineProps<{ game: State }>();
const item = computed(() => atStake(props.game));
const art = {
  spring: "healing-powder",
  vault: "spirit-stone",
  well: "clarity-pill",
  deer: "healing-powder",
};
</script>
<template>
  <div v-if="item" class="prize" :data-site="item">
    <img :src="'/art/items/' + art[item] + '.webp'" alt="" />
    <span>{{ fieldObjective(game) }}</span>
  </div>
</template>
<style scoped>
.prize {
  pointer-events: none;
  position: absolute;
  z-index: 3;
  bottom: 35%;
  left: 50%;
  transform: translateX(-50%);
  display: grid;
  justify-items: center;
  color: #ffebbb;
  font-size: clamp(13px, 1vw, 18px);
}
img {
  width: clamp(42px, 4.5vw, 82px);
  filter: drop-shadow(0 4px 3px #110e07);
  animation: shiver 2.8s infinite;
}
span {
  background: #11261dea;
  padding: 0.25em 0.6em;
  border: 1px solid #ae9255;
  border-radius: 0.3em;
  text-align: center;
}
@media (max-width: 900px) {
  .prize { bottom: 46%; max-width: 26%; font-size: 12px; }
  .prize img { width: 30px; }
}
/* Keep the bottle on the snow, with its hint outside the antlers and the command panel. */
@media (min-width: 901px) {
  .prize[data-site="deer"] {
    bottom: 3%;
    left: 31%;
    display: flex;
    max-width: 45%;
    gap: 6px;
  }
  .prize[data-site="deer"] img { width: clamp(30px, 3vw, 54px); }
}
:global(.narrative-stage:has(.combat-field:not([data-phase="ready"])) .prize[data-site]) { visibility: hidden; }
@keyframes shiver {
  40%,
  50% {
    transform: rotate(0);
  }
  44% {
    transform: rotate(-6deg);
  }
  47% {
    transform: rotate(5deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  img {
    animation: none;
  }
}
</style>
