<script setup lang="ts">
import { roadHomePositions } from "./actor-anchors";
import RoadMapPaper from "./RoadMapPaper.vue";

defineProps<{ active: string }>();
const emit = defineEmits<{ select: [id: string] }>();
const { worker, healer, chart } = roadHomePositions;
</script>

<template>
  <div class="visit-field">
    <button class="healer" data-hotspot="healer" aria-label="温蘅" :style="{left:healer.x+'%',top:healer.y+'%'}" :aria-pressed="active === 'healer'" @click="emit('select', 'healer')">
      <img src="/art/characters/wenheng.webp" alt="" /><span class="caption">温蘅</span>
    </button>
    <div class="worker" :style="{left:worker.x+'%',top:worker.y+'%'}">
      <button class="worker-body" data-hotspot="person" aria-label="药工" :aria-pressed="active === 'person'" @click="emit('select', 'person')">
        <span class="worker-art" aria-hidden="true"></span><span class="caption">药工</span>
      </button>
      <button class="basket" data-hotspot="basket" aria-label="药工手里的药篓" :aria-pressed="active === 'basket'" @click="emit('select', 'basket')">
        <span class="caption">药篓</span>
      </button>
    </div>
    <button class="chart" data-hotspot="objects" aria-label="缺角航图" :style="{left:chart.x+'%',top:chart.y+'%'}" :aria-pressed="active === 'objects'" @click="emit('select', 'objects')">
      <span class="map-bench"><RoadMapPaper /></span><span class="caption">缺角航图</span>
    </button>
  </div>
</template>

<style scoped>
.visit-field {position:absolute; inset:0; pointer-events:none; container-type:inline-size}
.visit-field button {position:absolute; padding:0; border:0; background:transparent; pointer-events:auto; cursor:pointer}
.visit-field button:focus-visible {outline:none}
.healer, .worker, .chart {position:absolute; transform:translate(-50%,-100%)}
.healer {height:min(28%,30cqw); max-width:15%}
.healer img {display:block; width:auto; max-width:100%; height:100%; object-fit:contain; object-position:bottom; filter:drop-shadow(0 5px 4px #17170c77)}
.worker {height:min(32%,30cqw); aspect-ratio:1/2}
.worker-body, .worker-art {inset:0; width:100%; height:100%}
.worker-art {display:block; background:url("/art/scene2d/opening-people-v1.png") right bottom / 200% 100% no-repeat; filter:drop-shadow(0 5px 4px #17170c77)}
/* The basket is part of the worker's sprite. Both hit areas follow the same feet and scale. */
.basket {left:60%; top:34%; transform:translate(-50%,-50%); width:max(30%,44px); height:clamp(28px,30%,44px); min-height:0; max-height:30%}
.worker:has(.basket:focus-visible) .worker-art::after {
  content:""; position:absolute; inset:0; background:inherit; filter:brightness(1.3);
  mask-image:radial-gradient(ellipse 15% 8% at 60% 34%, black 65%, transparent);
}
.chart {width:clamp(55px,7%,104px); height:max(9%,44px)}
.map-bench {position:absolute; inset:auto 0 0; height:50%; border-top:6px solid #6d4a2d; border-inline:5px solid #493523; box-sizing:border-box; filter:drop-shadow(0 4px 2px #100d0945)}
.map-bench .map-leaves {position:absolute; width:90%; left:5%; top:0; transform:translateY(-66%) rotate(-8deg) scaleY(.55)}
.visit-field button:focus-visible :is(img,.worker-art,.map-bench) {filter:drop-shadow(0 0 2px #fff3ca) drop-shadow(0 1px 3px #201c14)}
.caption {position:absolute; top:100%; left:50%; transform:translateX(-50%); padding:2px 6px; color:#fff2d3; background:#142b24ed; white-space:nowrap; visibility:hidden; pointer-events:none}
.basket .caption {left:100%; top:0; transform:none}
.visit-field button:is(:hover,:focus-visible) .caption {visibility:visible}
.visit-field button:focus-visible .caption {text-decoration:underline; text-underline-offset:3px}
</style>
