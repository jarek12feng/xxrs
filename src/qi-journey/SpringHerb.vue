<script setup lang="ts">
defineProps<{ exposed: boolean; lifted?: boolean }>();
</script>
<template>
  <div class="crevice" :class="{exposed, lifted}" role="img" :aria-label="lifted ? '药草连根提起' : exposed ? '石缝中露出的草根' : '石缝里的几尖草叶'">
    <img class="leaves" src="/art/scene2d/valley-herb-roots.webp" alt="">
    <img class="slate" src="/art/scene2d/spring-crack-herb.webp" alt="">
  </div>
</template>
<style scoped>
.crevice { position: relative; aspect-ratio: 16/9; }
.crevice img { position: absolute; display: block; }
.slate { width: 100%; bottom: 0; clip-path: polygon(0 67%,38% 62%,46% 77%,52% 68%,70% 75%,100% 76%,100% 100%,0 100%); }
.leaves { width: 53%; left: 22%; bottom: 14%; transform-origin: bottom; transform: scale(.55) rotate(-9deg); clip-path: inset(0 0 32%); filter: brightness(.88); transition: transform .6s, clip-path .6s, filter .6s; }
.exposed .leaves { transform: translateY(-12%); clip-path: inset(0); filter: brightness(1.2) drop-shadow(0 1px 1px #1c271f66); }
.lifted .leaves { transform: translate(-6%, -55%) rotate(-9deg); }
@media (prefers-reduced-motion: reduce) { .leaves {transition: none;} }
</style>
