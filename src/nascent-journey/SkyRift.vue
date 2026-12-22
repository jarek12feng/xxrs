<script setup lang="ts">
defineProps<{ beam: boolean; opening: boolean; unstable: boolean }>();

const motes = [
  [14, 82, 3, 0], [32, 64, 2, 1], [22, 48, 4, 2], [42, 78, 3, 3],
  [48, 33, 2, 4], [56, 72, 3, 0], [64, 46, 3, 2], [73, 85, 2, 1],
  [82, 57, 4, 3], [92, 70, 2, 4], [60, 20, 2, 2], [36, 19, 3, 0],
] as const;
</script>

<template>
  <div class="sky-rift" :class="{ beam, opening, unstable }" role="img"
    :aria-label="beam ? '虚空裂缝在远空展开，接引光柱从天门落下' : '古闸上方裂开一道虚空缝隙，层层裂壁隐入远处的暗星'">
    <i v-for="([x,y,size,delay],i) in motes" :key="i" :style="{left:x+'%',top:y+'%',width:size+'px',animationDelay:-delay+'s'}"/>
  </div>
</template>

<style scoped>
.sky-rift {position:absolute;inset:0;mix-blend-mode:screen;pointer-events:none}
.sky-rift::before,.sky-rift::after {content:"";position:absolute;inset:0}
.sky-rift::before {background:radial-gradient(ellipse 15% 48% at 50% 31%,#ffffcead,#fda24338 45%,transparent);animation:corona 4s ease-in-out infinite alternate}
.sky-rift.beam::after {background:radial-gradient(ellipse 8% 62% at 51% 32%,#fff6d8dc,#fcd87740 64%,transparent)}
.sky-rift.opening::after {animation:unseal 2.8s ease-out both}
.sky-rift i {position:absolute;aspect-ratio:1;border-radius:50%;background:#fffdcf;box-shadow:0 0 5px 2px #ffa63b;animation:lift 4.9s ease-in infinite}
.sky-rift.unstable{filter:hue-rotate(-32deg);animation:corona .6s ease-out infinite alternate}
@keyframes unseal {from {opacity:0;transform:scaleX(.04)} 40%{transform:scaleX(2.4)}}
@keyframes corona {from {opacity:.27;transform:scaleX(.77)}}
@keyframes lift {0%,100% {opacity:0} 30% {opacity:1} to {translate:12px -116px}}
:global(.scene-paused) .sky-rift, :global(.scene-paused) .sky-rift :is(i),:global(.scene-paused) .sky-rift::before,:global(.scene-paused) .sky-rift::after {animation-play-state:paused}
@media(prefers-reduced-motion:reduce){.sky-rift,.sky-rift i,.sky-rift::before,.sky-rift::after {animation:none}}
</style>
