<script setup lang="ts">
import RoadMapPaper from "../scene2d/RoadMapPaper.vue";
defineProps<{ phase:string }>();
</script>

<template>
  <figure class="travel-chart">
    <RoadMapPaper joined />
    <figcaption>
      <strong>青嶂关行路图</strong>
      <span>{{ phase === 'takeoff' ? '坊市 · 纸上的第一点墨' : phase === 'cruise' ? '行营 · 图角上的山脊' : '青嶂关 · 墨线尽头' }}</span>
    </figcaption>
  </figure>
</template>

<style scoped>
.travel-chart{position:absolute;right:4%;top:4%;display:flex;align-items:center;gap:12px;margin:0;padding:8px 18px 8px 10px;background:linear-gradient(100deg,#201f16c9,#171e18ed);border-bottom:1px solid #c4a16b88;box-shadow:0 7px 20px #101b2040;color:#ecdfc2}
.travel-chart .map-leaves{width:clamp(52px,5vw,84px)}
.travel-chart figcaption{display:grid;gap:5px}
.travel-chart strong{font:500 clamp(16px,1.3vw,22px) 'Songti SC',serif}
.travel-chart span{font-size:13px;color:#ddccab}
@media(max-width:700px){.travel-chart{top:22%;left:5%;right:auto;gap:8px;padding:4px 10px 4px 5px}.travel-chart .map-leaves{width:43px}.travel-chart span{font-size:12px}}
</style>
