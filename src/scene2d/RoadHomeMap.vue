<script setup lang="ts">
import RoadMapPaper from "./RoadMapPaper.vue";
defineProps<{ thanked: boolean }>();
</script>

<template>
  <figure class="old-chart">
    <RoadMapPaper />
    <figcaption>
      <strong>听松山旧航图</strong>
      <p>{{ thanked ? '沿折痕往下，是药工指给你的坊市。越过山口的那一笔，断在缺角处。' : '纸上还黏着一点药末。东边缺了一角，沿河的墨线到了这里便没了下文。' }}</p>
    </figcaption>
  </figure>
</template>

<style scoped>
.old-chart { display:grid; grid-template-columns:clamp(68px,23%,116px) 1fr; gap:16px; align-items:center; margin:0; padding:10px 4px; }
.old-chart strong { color:#ead5a0; font-family:serif; font-size:1.13em; }
.old-chart p { line-height:1.7; margin:.45em 0 0; }
</style>
