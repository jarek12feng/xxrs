<script setup lang="ts">
import { computed } from 'vue';
import { furnaceSigns } from './pill-furnace';
import type { QiCultivation } from './state';

const props = defineProps<{ work: NonNullable<QiCultivation['work']> }>();
const signs = computed(() => furnaceSigns(props.work));
</script>
<template>
  <div class="furnace" aria-hidden="true" :data-surface="signs.surface" :data-phase="work.progress" :style="{ '--fire-size': (0.14 + work.pressure * 0.25) }">
    <i class="foot left"></i><i class="foot right"></i>
    <div class="embers"></div><div class="flames"><i></i><i></i><i></i></div>
    <div class="lug l"></div><div class="lug r"></div>
    <div class="bowl"></div>
    <div class="rim"><div class="liquid"><i></i><i></i><i></i></div></div>
  </div>
</template>
<style scoped>
.furnace {position:absolute;left:40%;bottom:24%;width:clamp(130px,17vw,230px);aspect-ratio:1.6;filter:drop-shadow(0 7px 5px #18140ddd);pointer-events:none}
.bowl,.foot {background:linear-gradient(95deg,#30271e,#746947 22%,#494534 55%,#2b332a 75%,#75654a);border:1px solid #9a8961}
.bowl {position:absolute;inset:24% 7% 19%;border-radius:16% 16% 44% 44%;box-shadow:inset 0 -4px 5px #372819,inset 0 7px 1px #947d50}
.bowl::after {content:"";position:absolute;inset:27% 0 24%;border-block:2px ridge #82724a;background:repeating-linear-gradient(120deg,transparent 0 9px,#9d8a592b 10px 12px)}
.lug{position:absolute;top:19%;width:15%;height:31%;border:clamp(3px,.45vw,7px) ridge #817451;border-radius:45% 45% 35% 35%;box-shadow:0 1px 2px #30271e}.lug.l{left:0;transform:rotate(-20deg)}.lug.r{right:0;transform:rotate(20deg)}
.foot {position:absolute;bottom:5%;width:7%;height:34%;border-radius:40%}.left{left:20%;transform:rotate(13deg)}.right{right:20%;transform:rotate(-13deg)}
.rim {position:absolute;inset:9% 5% 54%;border-radius:50%;background:linear-gradient(#b29a6a,#433a2d 52%,#baa078);padding:3%}
.liquid {position:relative;height:100%;overflow:hidden;border-radius:50%;background:radial-gradient(ellipse,#a79c60,#5a5b39 65%,#282c21);box-shadow:inset 0 2px 5px #272419}
.liquid i {position:absolute;left:31%;top:32%;width:24%;height:30%;border-radius:60%;background:#d9cd9b;transform:rotate(-11deg)}
.liquid i:nth-child(2){left:52%;top:47%;transform:rotate(16deg);background:#baad77}.liquid i:nth-child(3){display:none}
[data-phase="0"][data-surface="ready"] .liquid i:first-child {width:54%;height:14%;background:#fff1cf}
[data-phase="1"] .liquid i {width:43%;left:14%;height:24%;background:#e6dcba}
[data-phase="1"] .liquid i:nth-child(2){left:48%;background:#c1a660}
[data-phase="1"][data-surface="ready"] .liquid i:nth-child(2){left:42%;transform:rotate(-12deg)}
[data-phase="2"] .liquid i:first-child {width:13%;height:66%;top:12%;left:52%;background:radial-gradient(at 34% 28%,#ffe8a2,#bb8736 63%,#634b27)}
[data-phase="2"] .liquid i:nth-child(2){left:20%;width:36%;height:13%;background:#d4a855}
[data-phase="2"][data-surface="ready"] .liquid i:nth-child(2){display:none}
[data-surface="hot"] .liquid {background:repeating-radial-gradient(ellipse at 62% 51%,#917749 0 4%,#705a37 6% 9%);}
[data-surface="hot"] .liquid i:nth-child(3){display:block;left:18%;width:8%;background:#ddce9b;box-shadow:10px -3px 0 #ddd2a1,18px 3px 0 #d5c790}
.embers{position:absolute;bottom:2%;left:30%;width:40%;height:12%;border-radius:50%;background:radial-gradient(ellipse,#e5ae5c,#893f24 44%,#43372a 70%)}
.flames{position:absolute;bottom:7%;left:32%;width:36%;height:44%;transform-origin:bottom;transform:scaleY(var(--fire-size));transition:transform .25s}.flames i{position:absolute;bottom:0;width:38%;height:80%;border-radius:78% 10% 60% 45%;background:linear-gradient(#c46b35,#eac175);transform:rotate(-10deg)}.flames i:nth-child(2){left:32%;height:100%}.flames i:nth-child(3){left:60%;height:70%}
@media(prefers-reduced-motion:no-preference){[data-phase="2"][data-surface="ready"] .liquid i:first-child{animation:roll 2.8s ease-in-out infinite alternate}@keyframes roll{from{transform:translateX(-90%)}to{transform:translateX(90%)}}}
@media(prefers-reduced-motion:reduce){.flames{transition:none}}
</style>
