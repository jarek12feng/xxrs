<script setup lang="ts">
import RoadMapPaper from "./RoadMapPaper.vue";
defineProps<{ guide: string; thanked: boolean }>();
</script>

<template>
  <figure class="old-chart">
    <RoadMapPaper />
    <figcaption>
      <strong>听松山旧航图</strong>
      <p>{{ thanked ? '沿折痕往下，是药工指给你的坊市。关前药道的终点藏在图角里，得问' + guide + '。' : '纸上还黏着一点药末。沿河的墨线到了青嶂关脚下，断在古阵的小记号旁。' }}</p>
    </figcaption>
  </figure>
</template>

<style scoped>
.old-chart { display:grid; grid-template-columns:clamp(68px,23%,116px) 1fr; gap:16px; align-items:center; margin:0; padding:10px 4px; }
.old-chart strong { color:#ead5a0; font-family:serif; font-size:1.13em; }
.old-chart p { line-height:1.7; margin:.45em 0 0; }
</style>
