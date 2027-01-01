<script setup lang="ts">
defineProps<{ move: string }>();
</script>
<template>
  <div class="exchange" :class="move" aria-hidden="true">
    <div v-if="move === 'discern'" class="weakness" />
    <img v-else src="/art/scene-signs/slash.webp" :class="{ incoming: move !== 'strike' }" alt="" />
    <img v-if="move === 'guard'" class="shield" src="/art/scene-signs/guard.webp" alt="" />
  </div>
</template>
<style scoped>
.exchange { display:none }
@media (prefers-reduced-motion:no-preference) {
  .exchange {
    display:block; pointer-events:none; position:absolute;
    left:var(--clash-left,37%); bottom:var(--clash-bottom,34%);
    width:var(--clash-width,32%); height:24%;
    animation:sweep .48s ease-out both;
  }
  img {position:absolute; inset:0; width:100%; height:100%; transform:rotate(10deg)}
  .incoming {transform:rotate(180deg); filter:hue-rotate(210deg) saturate(1.7)}
  .guard .incoming {left:30%; width:70%; top:-34%}
  .shield {width:38%; object-fit:contain; transform:none}
  .weakness {
    position:absolute; right:-8%; top:4%; width:30%; aspect-ratio:1;
    background:radial-gradient(circle,white 3%,#fff5a0 7%,#f8911b99 14%,transparent 56%);
    filter:drop-shadow(0 0 6px #ffce43);
  }
  .discern {transform-origin:93% 30%}
  .recoil,.miss {filter:drop-shadow(0 0 5px #d34a23); transform-origin:right center}
  .strike {transform-origin:left center}
  .guard {transform-origin:30% center}
  @keyframes sweep {
    0% {opacity:0; scale:.15 .45}
    35% {opacity:1; scale:1}
    58% {opacity:1}
    100% {opacity:0; scale:1.08 1.1}
  }
}
</style>
