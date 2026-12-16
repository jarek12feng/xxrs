<script setup lang="ts">
defineProps<{ knotted: boolean }>();
</script>
<template>
  <svg class="spring-cord" viewBox="0 0 640 180" preserveAspectRatio="none" aria-hidden="true">
    <svg v-if="!knotted" x="538" y="4" width="105" height="108" viewBox="0 0 320 320" overflow="hidden">
      <image href="/art/escort/snow-porter.webp" width="640" height="320" transform="translate(320) scale(-1 1)" />
    </svg>
    <path v-if="knotted" d="M581 116L589 68" stroke="#463022" stroke-width="8"/>
    <path v-if="knotted" d="M580 116L588 68" stroke="#997659" stroke-width="3"/>
    <path d="M27 159L22 98" stroke="#513519" stroke-width="10"/>
    <path d="M26 159L21 98" stroke="#b38962" stroke-width="4"/>
    <path d="M22 112Q321 154 587 80" stroke="#3a2012" stroke-width="5"/>
    <path d="M22 112Q321 154 587 80" stroke="#d8b079" stroke-width="3" stroke-dasharray="5 1"/>
    <g v-if="knotted" stroke="#922c13" stroke-width="4.5">
      <path d="M25 113C8 93 4 123 25 113C40 91 45 123 25 113L13 133M46 116C35 100 29 123 46 116C60 98 69 125 46 116L55 134"/>
      <path d="M579 84L593 78L581 76L592 72"/>
    </g>
    <path v-else d="M13 108L28 105L14 113L30 109L11 118" stroke="#a6753f" stroke-width="4"/>
  </svg>
</template>
<style scoped>
.spring-cord { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; fill:none; filter:drop-shadow(0 2px 2px #1a110eaa); }
</style>
