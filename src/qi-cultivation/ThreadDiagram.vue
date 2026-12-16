<script setup lang="ts">
defineProps<{ leftLoose: boolean }>();
</script>

<template>
  <svg viewBox="0 0 230 62" fill="none" stroke-linecap="round" aria-hidden="true">
    <g :transform="leftLoose ? undefined : 'translate(230 0) scale(-1 1)'">
      <path d="M114 27 Q94 32 79 45 T32 43 Q24 35 9 41" stroke="#9de3cf" stroke-width="4" class="loose" />
      <path d="M117 29 L221 18 M117 29 C156 66 169 4 138 11 S74 63 70 25 S107 20 117 29" stroke="#142d29" stroke-width="9" />
      <path d="M117 29 L221 18 M117 29 C156 66 169 4 138 11 S74 63 70 25 S107 20 117 29" stroke="#f2d39d" stroke-width="4" />
      <path d="M96 20 Q115 26 127 39" stroke="#142d29" stroke-width="9" />
      <path d="M96 20 Q115 26 127 39" stroke="#f2d39d" stroke-width="4" />
    </g>
  </svg>
</template>

<style scoped>
svg { display:block; width:min(230px,90%); margin:auto; filter:drop-shadow(0 2px 1px #101b1799); }
@media (prefers-reduced-motion:no-preference) {
  .loose { transform-origin:114px 27px; animation:tug 1.6s ease-in-out infinite alternate; }
}
@keyframes tug { to { transform:rotate(3deg); } }
</style>
