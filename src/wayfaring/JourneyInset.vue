<script setup lang="ts">
import { computed, ref } from 'vue';
const props = defineProps<{
  points: readonly { x: number; y: number; name: string }[];
  progress: number;
  sea: boolean;
  viaName?: string;
}>();
const collapsed = ref(false);
const chart = computed(() => {
  const xs = props.points.map(point => point.x), ys = props.points.map(point => point.y);
  const left = Math.min(...xs), top = Math.min(...ys);
  const width = Math.max(...xs) - left, height = Math.max(...ys) - top;
  const scale = Math.min(180 / (width || 1), 60 / (height || 1));
  let distance = 0;
  const nodes = props.points.map((point, index) => {
    const previous = props.points[index - 1];
    if (previous) distance += Math.hypot(point.x - previous.x, point.y - previous.y) * scale;
    return { x: 110 + (point.x - left - width / 2) * scale,
      y: 45 + (point.y - top - height / 2) * scale, name: point.name, distance };
  });
  return { nodes, distance, line: nodes.map(point => point.x + ',' + point.y).join(' ') };
});
const fraction = computed(() => {
  const travel = Math.max(0, Math.min(1, (props.progress - .06) / .92));
  return travel * travel * (3 - 2 * travel);
});
const marker = computed(() => {
  const { nodes, distance } = chart.value;
  const at = fraction.value * distance;
  const index = nodes.findIndex(point => point.distance >= at);
  const end = nodes[index < 0 ? nodes.length - 1 : index]!;
  const start = nodes[Math.max(0, index - 1)]!;
  const ratio = (at - start.distance) / (end.distance - start.distance || 1);
  return { x: start.x + (end.x - start.x) * ratio, y: start.y + (end.y - start.y) * ratio };
});
</script>
<template>
  <div v-if="chart.distance" class="journey-inset" :class="{ folded: collapsed, landed: progress >= 1 }">
    <button type="button" :aria-expanded="!collapsed" :aria-label="collapsed ? '展开行程小图' : '收起行程小图'" @click="collapsed = !collapsed">
      {{ sea ? '潮路' : '山河' }}行图 <span aria-hidden="true">{{ collapsed ? '＋' : '−' }}</span>
    </button>
    <template v-if="!collapsed">
      <svg viewBox="0 0 220 90" aria-hidden="true">
        <path v-if="sea" class="relief" d="M0 24q30 -15 60 0t60 0t60 0t60 0 M0 49q30 -15 60 0t60 0t60 0t60 0 M0 75q30 -15 60 0t60 0t60 0t60 0"/>
        <path v-else class="relief" d="M0 58l30 -26 14 11 35 -35 36 37 20 -14 45 34 40 -32 M0 74l30 -25 15 9 34 -32 35 34 22 -14 46 36 38 -30"/>
        <polyline :points="chart.line" fill="none" stroke="#c6d7cb" stroke-dasharray="3 4"/>
        <polyline :points="chart.line" fill="none" stroke="#edcd87" stroke-width="2" pathLength="1" :stroke-dasharray="fraction + ' 1'"/>
        <circle v-for="(point,index) in chart.nodes" :key="index" :cx="point.x" :cy="point.y" r="3" fill="#173333" stroke="#edcd87"><title>{{ point.name }}</title></circle>
        <circle class="locator" :cx="marker.x" :cy="marker.y" r="4" fill="#fff6ce" stroke="#9e7336" stroke-width="2"/>
      </svg>
      <div class="legend">{{ points[0]?.name }} {{ viaName ? '↔' : '→' }} {{ viaName || points[points.length - 1]?.name }}</div>
    </template>
  </div>
</template>
<style scoped>
.journey-inset { position:absolute; z-index:3; right:3%; top:4%; width:clamp(168px,14vw,260px); color:#f5ead2; background:#122f31da; border:1px solid #cab27e90; border-radius:7px; box-shadow:0 2px 12px #09212445; overflow:hidden; }
.journey-inset.folded { width:auto; }
.journey-inset button { width:100%; display:flex; justify-content:space-between; gap:12px; align-items:center; background:transparent; color:inherit; font:inherit; font-size:13px; border:0; padding:6px 10px; cursor:pointer; }
.journey-inset button:focus-visible { outline:2px solid #f8df98; outline-offset:-3px; }
svg { display:block; width:100%; }
.relief { fill:none; stroke:#9bc5bc; opacity:.2; }
.legend { text-align:center; padding:2px 6px 6px; font-size:12px; }
.landed .locator { stroke:#ffda83; }
.journey-inset.landed { opacity:.76; transition:opacity .8s; }
.journey-inset:hover, .journey-inset:focus-within { opacity:1; }
@media(prefers-reduced-motion:reduce) { .journey-inset { transition:none !important; } }
@media(max-width:700px) { .journey-inset { width:128px; top:18%; right:2%; } }
</style>
