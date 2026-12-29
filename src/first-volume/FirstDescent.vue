<script setup lang="ts">
import { heroPoseArt } from "../presentation/art";
import { computed } from "vue";
import type { State } from "../world";
import { firstRosterEnds } from "../timeline/first-roster";

const props = defineProps<{ game: State; saved: boolean; locked: boolean }>();
defineEmits<{ catch: [] }>();
const driver = computed(() => props.game.month < firstRosterEnds);
</script>

<template>
  <div class="bend" :class="{ saved }">
    <img
      v-if="driver"
      class="driver"
      src="/art/characters/gongyan.webp"
      alt="巩砚"
    />
    <img class="rider" :src="heroPoseArt(game, 'flight')" alt="" />
    <div class="cart">
      <img class="load" src="/art/items/herbs.webp" alt="" />
      <img src="/art/escort/cart.webp" alt="药车" />
      <button
        v-if="!saved"
        class="catch"
        :disabled="locked"
        aria-label="出剑托住车辕"
        @click="$emit('catch')"
      />
    </div>
    <svg
      v-if="saved"
      class="sweep"
      viewBox="0 0 1000 600"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        v-for="n in 3"
        :key="n"
        :transform="'translate(0 ' + (n - 2) * 6 + ')'"
        d="M 355 461 Q 435 575 548 575 T 751 470 Q 701 589 546 587 T 355 461"
      />
    </svg>
  </div>
</template>

<style scoped>
.bend {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.driver,
.cart,
.rider {
  position: absolute;
  object-fit: contain;
  object-position: center bottom;
  filter: drop-shadow(1px 5px 4px #08151191);
}
.driver {
  left: 70%;
  width: 24%;
  height: 39%;
  bottom: 23%;
  transform: scaleX(-1);
}
.cart {
  left: 46%;
  width: 30%;
  bottom: 21%;
  transform-origin: 80% 75%;
  transform: translate(-6%, 7%) rotate(-11deg);
}
.cart img {
  width: 100%;
  display: block;
  transform: scaleX(-1);
}
.cart img.load {
  position: absolute;
  bottom: 77%;
  left: 8%;
  width: 34%;
  transform: rotate(-28deg);
}
.cart button.catch {
  position: absolute;
  inset: 0;
  pointer-events: auto;
  cursor: pointer;
  border: 0;
  background: none;
}
.cart button.catch:hover,
.cart button.catch:focus-visible {
  background: #fff1ae1a;
  outline: 1px solid #fff0ae;
}
.rider {
  left: 7%;
  bottom: 40%;
  width: 32%;
  max-height: 32%;
}
.saved .cart {
  transform: none;
}
.saved .rider {
  transform: translate(18%, 26%);
}
.sweep {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  fill: #f9ffea;
  filter: drop-shadow(0 0 7px #50edff);
}
@media (prefers-reduced-motion: no-preference) {
  .bend:not(.saved) .rider {
    animation:
      rise 1.2s ease-out,
      hover 4s 1.2s infinite ease-in-out;
  }
  .bend:not(.saved) .cart {
    animation: slip 1s ease-out;
  }
  .saved .cart {
    animation: lift 2s both;
  }
  .saved .sweep {
    animation: flash 1.8s both;
  }
  .saved .rider {
    animation: dive 2s both;
  }
  .saved .driver {
    animation: brace 2s both;
    transform-origin: 55% bottom;
  }
}
@keyframes rise {
  from {
    transform: translate(-28%, 55%) rotate(-8deg);
  }
}
@keyframes hover {
  50% {
    transform: translateY(-4%);
  }
}
@keyframes slip {
  from {
    transform: none;
  }
}
@keyframes dive {
  0% {
    transform: none;
  }
  34% {
    transform: translate(10%, 35%) rotate(17deg);
  }
  48% {
    transform: translate(23%, 59%) rotate(6deg);
  }
  74% {
    transform: translate(26%, 19%) rotate(-8deg);
  }
}
@keyframes lift {
  0% {
    transform: translate(-6%, 7%) rotate(-11deg);
  }
  40% {
    transform: translate(-9%, 19%) rotate(-19deg);
  }
  65% {
    transform: translate(1%, -17%) rotate(3deg);
  }
  85% {
    transform: none;
  }
  91% {
    transform: translateY(-2%);
  }
}
@keyframes flash {
  0%,
  32% {
    opacity: 0;
    clip-path: inset(0 73% 0 0);
  }
  53% {
    opacity: 0.84;
    clip-path: inset(0 16% 0 0);
  }
  77% {
    opacity: 0.6;
    transform: translateY(-15%);
  }
  100% {
    opacity: 0;
    transform: translateY(-8%);
  }
}
@keyframes brace {
  43% {
    transform: scaleX(-1) rotate(8deg);
  }
  78% {
    transform: scaleX(-1) rotate(-2deg);
  }
}
@media (max-width: 850px) {
  .cart {
    bottom: 24%;
  }
  .rider {
    bottom: 35%;
  }
}
</style>
