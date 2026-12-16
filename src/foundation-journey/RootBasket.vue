<script setup lang="ts">
defineProps<{ active:boolean; steady:boolean }>();
</script>
<template>
  <span class="prop-art basket" :class="{active,steady}" aria-hidden="true">
    <i/><i/><img src="/art/initiation/ferry-drift-basket.webp" alt="" />
  </span>
</template>
<style scoped>
.basket{display:block;position:relative;width:clamp(58px,6.6vw,98px);aspect-ratio:1.25;pointer-events:none}
.basket img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 4px 5px #151109b0);rotate:-58deg}
.basket i{position:absolute;bottom:0;left:-15%;width:130%;height:28%;border:2px solid #e8ffffb5;border-radius:50%;box-shadow:0 0 6px #68b7bc99}
.basket i+i{bottom:8%;left:-30%;width:80%}
.basket.active i{border-color:#a8fff0;box-shadow:0 0 8px #75fff4}
.basket.steady img{rotate:0deg}
.basket.steady i{opacity:.5}
@media(prefers-reduced-motion:no-preference){
  .basket img{transition:rotate .42s ease-out}
  .basket:not(.steady) i{animation:ripple 2.4s ease-out infinite}
  .basket:not(.steady) i+i{animation-delay:-1.2s}
  @keyframes ripple{from{scale:.55;opacity:1}to{scale:1.3;opacity:0}}
}
</style>
