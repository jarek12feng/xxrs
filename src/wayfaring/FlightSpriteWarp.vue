<script setup lang="ts">
import { useId } from 'vue';
defineProps<{ src: string; field: string; matrix: string; width: number; height: number }>();
const filterId = `flight-warp-${useId()}`;
</script>

<template>
  <svg :viewBox="`0 0 ${width} ${height}`" aria-hidden="true">
    <defs>
      <filter :id="filterId" filterUnits="userSpaceOnUse" x="0" y="0" :width="width" :height="height" color-interpolation-filters="sRGB">
        <feImage :href="field" x="0" y="0" :width="width" :height="height" />
        <feColorMatrix type="matrix" :values="matrix" result="offsets" />
        <feDisplacementMap in="SourceGraphic" in2="offsets" scale="150" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
    <image :href="src" :width="width" :height="height" :filter="`url(#${filterId})`" />
  </svg>
</template>
