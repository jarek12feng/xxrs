<script setup lang="ts">
import { roadHomePositions } from "./actor-anchors";

defineProps<{ active: string; keeper: { speaker: string; actor: string } }>();
const emit = defineEmits<{ select: [id: string] }>();
const { worker, healer } = roadHomePositions;
</script>

<template>
  <div class="visit-field">
    <button class="healer" data-hotspot="healer" :aria-label="keeper.speaker" :style="{left:healer.x+'%',top:healer.y+'%'}" :aria-pressed="active === 'healer'" @click="emit('select', 'healer')">
      <img :src="keeper.actor" alt="" /><span class="caption">{{ keeper.speaker }}</span>
    </button>
    <div class="worker" :style="{left:worker.x+'%',top:worker.y+'%'}">
      <button class="worker-body" data-hotspot="person" aria-label="药工" :aria-pressed="active === 'person'" @click="emit('select', 'person')">
        <img class="worker-art" src="/art/initiation/mending.webp" alt="" /><span class="caption">药工</span>
      </button>
      <button class="basket" data-hotspot="basket" aria-label="药工手里的药篓" :aria-pressed="active === 'basket'" @click="emit('select', 'basket')">
        <span class="caption">药篓</span>
      </button>
      <button class="chart" data-hotspot="objects" aria-label="缺角航图" :aria-pressed="active === 'objects'" @click="emit('select', 'objects')">
        <span class="caption">缺角航图</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.visit-field {position:absolute; inset:0; pointer-events:none; container-type:inline-size}
.visit-field button {position:absolute; padding:0; border:0; background:transparent; pointer-events:auto; cursor:pointer}
.visit-field button:focus-visible {outline:none}
.healer, .worker {position:absolute; transform:translate(-50%,-100%)}
.healer {height:min(28%,30cqw); max-width:15%}
.healer img {display:block; width:auto; max-width:100%; height:100%; object-fit:contain; object-position:bottom; filter:drop-shadow(0 5px 4px #17170c77)}
/* Anchor the man's feet, not the midpoint of the sheet including the map stool. */
.worker {height:min(25%,26cqw); aspect-ratio:464/530; transform:translate(-65%,-100%)}
.worker::before {content:""; position:absolute; inset:87% 0 -4%; background:radial-gradient(ellipse,#17110aa8,transparent 72%)}
.worker-body {inset:0 0 0 30%; width:70%; height:100%}
.worker-art {position:absolute; right:0; top:0; display:block; width:142.857%; max-width:none; height:100%; pointer-events:none; filter:drop-shadow(0 4px 3px #17170c77)}
/* Hit areas share the artwork's coordinates as the scene resizes. */
.basket, .chart {transform:translate(-50%,-50%); min-height:0; border-radius:45%}
.basket {left:73%; top:51%; width:max(30%,36px); height:max(22%,32px)}
.chart {left:20%; top:69%; width:max(36%,36px); height:max(23%,32px)}
.visit-field button:is(:hover,:focus-visible) :is(img,.worker-art) {filter:drop-shadow(0 0 2px #fff3ca) drop-shadow(0 1px 3px #201c14)}
.visit-field :is(.basket,.chart):is(:focus-visible,:hover,[aria-pressed=true]) {box-shadow:0 0 12px #efd59080,inset 0 0 14px #ffd38963}
.caption {position:absolute; top:100%; left:50%; transform:translateX(-50%); padding:2px 6px; color:#fff2d3; background:#142b24ed; white-space:nowrap; visibility:hidden; pointer-events:none}
.basket .caption {left:100%; top:0; transform:none}
.visit-field button:is(:hover,:focus-visible) .caption {visibility:visible}
.visit-field button:focus-visible .caption {text-decoration:underline; text-underline-offset:3px}
</style>
