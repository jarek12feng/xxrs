<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { actorAppearance, heroArt } from "../presentation/art";
import PassWind from "../scene2d/PassWind.vue";
import MountainCart from "./MountainCart.vue";

const props = defineProps<{ step: number; action?: string; gender: string | null; realm: number; age?: number }>();
// A resumed bend has no first action to replay.
const rescue = ref("");
watch(() => props.step, (step, before) => {
  rescue.value = step === 1 && before === 0 ? props.action ?? "" : "";
});
const actor = computed(() => {
  const action = rescue.value || (props.step === 2 && props.action);
  const pose = action === "listen" ? "meditate" : action === "blade" || action === "breath" || action === "cut"
    ? "attack" : props.step === 1 && !action ? "idle" : "guard";
  return actorAppearance(heroArt(props.gender, props.realm, props.age), pose, 1);
});
</script>

<template>
  <div class="cart-field" :data-step="step" :data-rescue="rescue" aria-hidden="true">
    <PassWind v-if="step === 1" class="bend-wind" obstacle="gale" marks />
    <MountainCart v-if="step" class="oncoming" />
    <MountainCart class="near" />
    <svg v-if="step === 0 || rescue" class="timber" viewBox="0 0 136 61">
      <g stroke="#36261c" stroke-width="3" stroke-linejoin="round" fill="#674832">
        <path d="M6 35L51 25L35 6L47 9L67 22L122 11L117 21L132 20L123 29L131 37L62 46L12 57Z"/>
        <ellipse cx="11" cy="46" rx="8" ry="12" fill="#b2936c" transform="rotate(-14 11 46)"/>
        <path d="M21 39L50 33L61 34L73 28M43 44L86 35L92 38L122 30M80 23L112 17" stroke="#957757" stroke-width="2"/>
      </g>
    </svg>
    <i v-if="rescue === 'blade' || rescue === 'breath' || rescue === 'spring'" class="art" />
    <i v-if="step === 2 && action === 'listen'" class="echo" />
    <svg v-if="step === 2 && action === 'cut'" class="rope" viewBox="0 0 160 110">
      <path d="M5 108 Q72 8 114 53 T155 0" fill="none" stroke="#e6b670" stroke-width="4" />
    </svg>
    <img v-if="step === 2 && action === 'nurse'" class="seedlings" src="/art/items/herbs.webp" alt="" />
    <img class="traveler" :class="{ flipped: actor.flipX }" :src="actor.src" alt="" />
  </div>
</template>

<style scoped>
.cart-field { position:absolute; inset:0; pointer-events:none; overflow:hidden; }
.near { left:36%; bottom:8%; width:20%; transform-origin:70% 90%; }
[data-step="0"] .near { --tilt:19deg; animation:slip 740ms ease-out both; }
.cart-field:not([data-rescue=""]) .near { animation:recover 880ms ease-out both; }
.oncoming { left:41%; bottom:36%; width:12%; transform:scaleX(-1); }
.cart-field:not([data-rescue=""]) .oncoming { animation:arrive 1100ms ease-out both; }
[data-step="2"] .near { animation:descend 1550ms ease-in both; --strides:2; }
[data-step="2"] .oncoming { animation:cross 1550ms ease-in-out both; --strides:2; }
.timber { position:absolute; width:10%; bottom:6%; left:47%; filter:drop-shadow(0 4px 2px #2014099e); }
[data-step="1"] .timber { animation:split 550ms 270ms ease-in both; }
[data-rescue="spring"] .timber, [data-rescue="ropes"] .timber { animation-name:remove; }
.traveler { position:absolute; left:14%; bottom:8%; height:32%; max-width:19%; object-fit:contain; object-position:bottom; }
[data-step="2"] .traveler { animation:yield-road 1550ms ease both; }
.traveler.flipped { transform:scaleX(-1); }
.cart-field:not([data-rescue=""]) .traveler { animation:lunge 720ms ease-out; }
.art,.echo { position:absolute; left:44%; bottom:9%; width:11%; aspect-ratio:1; border-radius:50%; color:#b8ffff; border-right:6px solid; filter:drop-shadow(0 0 7px currentColor); animation:slice 540ms ease-out both; }
[data-rescue="blade"] .art { color:#ffe198; box-shadow:12px 0 0 -5px; }
[data-rescue="spring"] .art,.echo { color:#a3ed87; border:4px double; animation:ripple 860ms ease-out both; }
.rope,.seedlings { position:absolute; width:14%; left:38%; bottom:20%; animation:split 850ms ease-out both; }
.seedlings { left:28%; bottom:21%; width:6%; animation:ripple 1400ms ease-out both; }
.echo { color:#acfbfa; animation-iteration-count:2; }
.bend-wind { --wind-marks-x:58%; --wind-marks-y:66%; }
@keyframes yield-road { to { translate:25% -43%; scale:.84; } }
@keyframes slip { from { transform:translate(-12%,-8%); } to { transform:rotate(7deg); } }
@keyframes recover { 0%,30% { transform:rotate(7deg); } 72% { transform:translate(-5%,-4%) rotate(-3deg); } }
@keyframes arrive { from { transform:translate(40%,-50%) scale(-.7,.7); opacity:0; } }
@keyframes descend { to { transform:translate(-99%,20%) scale(1.1); } }
@keyframes cross { to { transform:translate(130%,-34%) scale(-.85,.85); } }
@keyframes split { to { transform:translate(95%,-110%) rotate(68deg); opacity:0; } }
@keyframes remove { to { transform:translate(75%,16%); opacity:0; } }
@keyframes lunge { 28% { translate:18% 2%; } }
@keyframes slice { from { transform:translate(-185%,-68%) rotate(-38deg) scale(.25); } 32% { transform:translate(-86%,-108%) rotate(2deg) scale(.6); } 65% { opacity:1; } to { transform:translate(38%,14%) rotate(35deg); opacity:0; } }
@keyframes ripple { from { transform:scale(.2); } to { transform:scale(1.3); opacity:0; } }
@media (prefers-reduced-motion: reduce) {
  .cart-field[data-step] > * { animation:none; }
  [data-step="1"] .timber,.art,.echo,.seedlings,.rope { display:none; }
}
</style>
