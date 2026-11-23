<script setup lang="ts">
import { itemArt } from '../presentation/art';
defineProps<{ joined?: boolean; met?: boolean }>();
</script>

<template>
    <span :class="['map-leaves', {joined}]" aria-hidden="true">
      <img :src="itemArt('map')" alt="" class="map-sheet" />
      <img v-if="met || joined" :src="itemArt('map')" alt="" class="map-corner" />
    </span>
</template>

<style scoped>
.map-leaves{position:relative;display:block;aspect-ratio:1;filter:drop-shadow(1px 4px 2px #100b0788)}
.map-leaves img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.map-sheet{clip-path:polygon(0 0,58% 0,56% 19%,55% 25%,57% 27%,53% 30%,54% 32%,50% 34%,52% 37%,100% 50%,100% 100%,0 100%)}
.map-corner{clip-path:polygon(58% 0,100% 0,100% 50%,52% 37%,50% 34%,54% 32%,53% 30%,57% 27%,55% 25%,56% 19%);transform:translate(16%,-5%) rotate(7deg);transform-origin:60% 28%;transition:transform .55s ease}
.joined .map-sheet{clip-path:none}
.joined .map-corner{transform:none}
@media(prefers-reduced-motion:reduce){.map-corner{transition:none}}
</style>
