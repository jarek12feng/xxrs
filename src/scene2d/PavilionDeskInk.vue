<script setup lang="ts">
import { ref, watch } from "vue";
const props = defineProps<{ signed: boolean }>();
const freshInk = ref(false);
watch(() => props.signed, (signed) => { freshInk.value = signed; });
</script>

<template>
  <!-- Same view box and cover crop as the painted desktop. -->
  <svg v-if="signed" class="desk-ink" :class="{ fresh: freshInk }" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g fill="none" stroke="#57422f" stroke-linecap="round" stroke-linejoin="round">
      <path class="route-line" pathLength="1" stroke-width="2.1" d="M488 437l9-8 5 2 9-10 8 2 7-7 12 1"/>
      <path stroke-width="1.1" d="m497 421 6-5 3 3m12 14 5-5 5 3"/>
    </g>
    <path fill="none" stroke="#8b493a" stroke-width="1.7" d="m539 435 8 .4 1 5.2-8.5-.6z"/>
  </svg>
</template>

<style scoped>
.desk-ink { position:absolute; inset:0; width:100%; height:100%; }
.fresh .route-line { stroke-dasharray:1; animation:trace-journey .65s ease-out; }
@keyframes trace-journey { from {stroke-dashoffset:1} to {stroke-dashoffset:0} }
@media(prefers-reduced-motion:reduce){.fresh .route-line{animation:none}}
</style>

<style>
/* Keep the desk in frame on a narrow field. Both ink and envelope use the
   same 1672 × 941 cover projection as the painted ledger underneath. */
.pavilion-field .narrative-world {
  container-type: size;
  --landscape-position: 28.5% center;
}
.pavilion-field .narrative-world :is(.desk-ink, .desk-letter) {
  inset: auto;
  left: 28.5%;
  top: 50%;
  width: max(100cqw, calc(100cqh * 1672 / 941));
  height: max(100cqh, calc(100cqw * 941 / 1672));
  transform: translate(-28.5%, -50%);
  pointer-events: none;
}
</style>
