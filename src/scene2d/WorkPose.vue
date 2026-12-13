<script setup lang="ts">
export type WorkMotion = "gu-bell" | "ye-dial" | "xu-salute" | "cen-mortar" | "xu-roots";
defineProps<{ motion: WorkMotion; flip?: boolean }>();
</script>

<template>
  <svg class="work-pose" viewBox="0 0 512 768" preserveAspectRatio="xMidYMax meet"
    :data-motion="motion" :style="{ transform: flip ? 'scaleX(-1)' : undefined }" aria-hidden="true">
    <svg :width="motion === 'xu-roots' ? 498 : 512" height="768" overflow="hidden">
      <image :href="'/art/world-evolution/' + motion + '-v1.webp'" width="1024" height="1536" />
    </svg>
  </svg>
</template>

<style scoped>
.work-pose { display:block; width:100%; height:100%; overflow:hidden; --left:0px; --right:-512px; }
/* The source drawings shift between columns. Align the planted feet. */
[data-motion="gu-bell"] { --right:-481px; }
[data-motion="xu-roots"] { --left:-13px; --right:-500px; }
image { transform:translateX(var(--left)); }
@media (prefers-reduced-motion:no-preference) {
  image { animation: inspect 6s steps(1,end) infinite; }
  [data-motion="xu-roots"] image { animation-delay:-1.8s; }
  [data-motion="gu-bell"] image { animation:signal 8s steps(1,end) infinite; }
  [data-motion="cen-mortar"] image { animation:pound 1.55s steps(1,end) infinite; }
  [data-motion="xu-salute"] image { animation:signal 3s steps(1,end) 1; }
}
@keyframes inspect {
  0%,92%,100% { transform:translateX(var(--left)); }
  19%,85% { transform:translateX(var(--right)); }
  27%,76% { transform:translate(var(--left),-768px); }
  36% { transform:translate(var(--right),-768px); }
}
@keyframes signal {
  0%,100% { transform:none; }
  10%,44% { transform:translateX(var(--right)); }
  14%,40% { transform:translateY(-768px); }
  18% { transform:translate(var(--right),-768px); }
  49% { transform:none; }
}
@keyframes pound {
  0%,80% { transform:none; }
  23%,71% { transform:translateX(-512px); }
  37%,63% { transform:translateY(-768px); }
  49% { transform:translate(-512px,-768px); }
}
</style>
