<script setup lang="ts">
import { computed } from "vue";
import { actorAppearance, heroArt } from "../presentation/art";
import PassWind from "../scene2d/PassWind.vue";

const props = defineProps<{ step: number; pose?: "attack" | "guard" | "meditate"; gender: string | null; realm: number }>();
const actor = computed(() => actorAppearance(
  heroArt(props.gender, props.realm), props.step === 0 ? "guard" : props.pose ?? "idle", 1,
));
</script>

<template>
  <div class="cart-field" :data-step="step" aria-hidden="true">
    <PassWind v-if="step === 1" class="bend-wind" obstacle="gale" marks />
    <div class="cart">
      <img class="wheels" src="/art/escort/cart.webp" alt="" />
      <img class="load" src="/art/items/herbs.webp" alt="" />
    </div>
    <img class="traveler" :class="{ flipped: actor.flipX }" :src="actor.src" alt="" />
  </div>
</template>

<style scoped>
.cart-field { position: absolute; inset: 0; pointer-events: none; }
.cart { position: absolute; left: 37%; bottom: 7%; width: clamp(104px,21%,270px); filter: drop-shadow(1px 7px 3px #291e1680); }
.wheels { display: block; width: 100%; }
.load { position: absolute; right: 7%; top: 2%; width: 25%; }
.traveler { position: absolute; left: 25%; bottom: 8%; height: 32%; max-width: 22%; object-fit: contain; object-position: bottom; }
.traveler.flipped { transform: scaleX(-1); }
.cart-field[data-step="0"] .cart { transform: rotate(5deg) translateX(8%); animation: wheel-slip 680ms ease-out both; }
.cart-field[data-step="1"] .cart { transform: translate(7%,-14%); transition: transform 380ms ease-out; }
.bend-wind { --wind-marks-x: 58%; --wind-marks-y: 66%; }
@keyframes wheel-slip {
  from { transform: rotate(0) translateX(0); }
  to { transform: rotate(5deg) translateX(8%); }
}
@media (prefers-reduced-motion: reduce) {
  .cart-field[data-step] .cart { animation: none; transition: none; }
}
</style>
