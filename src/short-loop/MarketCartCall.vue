<script setup lang="ts">
import MountainCart from "./MountainCart.vue";

defineProps<{ busy: boolean }>();
defineEmits<{ inspect: [] }>();
</script>

<template>
  <button type="button" class="slipping-cart" aria-label="循着喊声看药车" :disabled="busy" @click="$emit('inspect')">
    <span>「后车停下！轮子打滑了！」</span>
    <MountainCart class="wagon" />
    <i aria-hidden="true" />
  </button>
</template>

<style scoped>
.slipping-cart {
  position:absolute; left:60%; bottom:15%; width:13%; aspect-ratio:1.5;
  background:transparent; border:none; padding:0; pointer-events:auto; cursor:pointer;
  color:#ffedbe; text-shadow:0 1px 3px #20160c; font:inherit;
}
.wagon { width:80%; bottom:6%; left:21%; transform:rotate(6deg); --tilt:20deg; }
.slipping-cart span {
  position:absolute; top:100%; left:50%; transform:translateX(-50%); white-space:nowrap;
  font-size:clamp(13px,1.14vw,21px); padding:4px 6px;
  background:linear-gradient(90deg,transparent,#231d12ed 12% 87%,transparent);
}
.slipping-cart i { position:absolute; right:14%; bottom:1%; width:15%; height:6%; background:#b4a18a; border-radius:50%; filter:blur(3px); opacity:0; }
.slipping-cart:is(:hover,:focus-visible) .wagon { filter:drop-shadow(0 0 6px #fbe095); }
@media(prefers-reduced-motion:no-preference) {
  .wagon { animation:skid 1650ms ease-out both; }
  .slipping-cart i { animation:dust 900ms 590ms ease-out; }
  .slipping-cart span { animation:call 6s ease-out both; }
  .slipping-cart:is(:hover,:focus-visible) span { animation:none; }
  @keyframes skid {
    0% { transform:translate(35%,-29%) rotate(-5deg) scale(.8); --tilt:0deg; }
    45% { transform:translate(-3%,4%) rotate(11deg); }
    65% { transform:translate(4%,-2%) rotate(1deg); }
  }
  @keyframes dust { 40% { opacity:.75; } to { transform:translate(130%,-160%) scale(4); } }
  @keyframes call { 0%,7%,100% { opacity:0; } 12%,85% { opacity:1; } }
}
@media(max-height:800px) and (min-width:901px) { .slipping-cart { left:61%; bottom:13.5%; width:11%; } }
@media(max-width:900px) { .slipping-cart { left:60%; bottom:18%; width:15%; } }
</style>
