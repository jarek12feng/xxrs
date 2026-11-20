<script setup lang="ts">
defineProps<{cut?:boolean;label:string}>();
</script>
<template>
  <svg class="ford-anchor" viewBox="0 0 84 68" role="img" :aria-label="label">
    <g fill="none" stroke-linecap="round">
      <path d="M3 19 Q20 28 31 14 T54 12" stroke="#4b3928" stroke-width="5"/>
      <path d="M3 19 Q20 28 31 14 T54 12" stroke="#d0ad79" stroke-width="2" stroke-dasharray="4 3"/>
      <path d="M4 23 Q21 32 32 18 T54 15" stroke="#b49772" stroke-width="2"/>
    </g>
    <g v-if="!cut" fill="#48545b" stroke="#b6b3a0" stroke-width="1.5" stroke-linejoin="round">
      <circle cx="56" cy="13" r="5" fill="none" stroke-width="3"/>
      <path d="m54 18 5-1 6 31 9-14 4 2-3 13-13 13-19-7-10-14 8 3 4 5 12 2-3-17-9 2-1-4 9-2z"/>
    </g>
    <path v-else d="m53 11 9-7m-8 10 12-2m-13 5 10 3" fill="none" stroke="#dac193" stroke-width="1.7"/>
  </svg>
</template>
<style scoped>.ford-anchor{position:absolute;pointer-events:none;filter:drop-shadow(0 2px 1px #142321bb)}</style>
