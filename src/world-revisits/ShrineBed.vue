<script setup lang="ts">
import type { shrineBed } from "./seasons";

defineProps<{ bed: NonNullable<ReturnType<typeof shrineBed>> }>();
</script>

<template>
  <span class="old-bed prop-art" aria-hidden="true" :data-era="bed.era" :data-choice="bed.choice">
    <img v-if="bed.choice === 'roots' && bed.era >= 2" class="wall-vine" src="/art/world-evolution/shrine-vine-v1.png" alt="" />
    <svg class="soil" viewBox="0 0 180 80">
      <ellipse cx="89" cy="65" rx="85" ry="13" fill="#130e09" opacity=".64"/>
      <path fill="#493422" stroke="#2d2115" stroke-width="3" d="M7 65L23 53 83 45 157 49 171 61 133 70 59 74Z"/>
      <path fill="#84603e" d="M8 64L26 53 102 47 158 51 111 55 75 61 46 60Z"/>
      <g v-if="bed.choice === 'supplies' && !bed.era">
        <path v-for="i in 4" :key="i" :transform="'translate('+(i*35-20)+' '+(61-i)+')'"
          stroke="#b18853" fill="#64402b" d="M0 3Q14-12 30 0Q17 8 0 3"/>
      </g>
      <path v-if="bed.choice === 'roots' && bed.era" fill="#ae8752" stroke="#543519" d="M134 58L140 19 149 20 140 59Z"/>
      <g v-if="bed.choice === 'supplies' && bed.era" class="medicine-rack">
        <path v-if="bed.era === 1" stroke="#927044" stroke-width="5" d="M54 59L50 10M79 56L82 8M109 58L114 12M15 37L163 31"/>
        <path :fill="bed.era === 3 ? '#736f56' : '#806032'" stroke="#3b3020" stroke-width="2"
          d="M24 60L18 7 29 4 35 59ZM142 56L146 2 158 4 154 56Z"/>
        <path fill="none" stroke="#bd9c60" stroke-width="2" d="M18 14Q85 24 158 10M19 17L31 13M146 14L158 8"/>
      </g>
    </svg>
    <img v-for="i in (bed.choice === 'roots' ? bed.era+1 : bed.era)" :key="i" class="shoot" :class="'shoot-'+i"
      :src="bed.era === 0 || bed.choice === 'supplies' ? '/art/scene2d/valley-herb-roots.webp' : '/art/items/herbs.webp'" alt="" />
    <template v-if="bed.choice === 'supplies'">
      <img v-for="i in bed.era" :key="i" class="tag" :class="'tag-'+i" src="/art/items/medicine-tag.webp" alt="" />
    </template>
  </span>
</template>

<style scoped>
.old-bed { display:block; position:relative; width:clamp(78px,17cqw,220px); aspect-ratio:2.25; pointer-events:none; filter:drop-shadow(1px 3px 3px #140d06a6); }
.old-bed > * { position:absolute; }
.soil { width:100%; bottom:0; left:0; }
.wall-vine { height:42cqh; bottom:24%; left:58%; transform:translateX(-50%) rotate(19deg); transform-origin:center bottom; }
[data-era="2"] .wall-vine { mask-image:linear-gradient(transparent 31%,black 46%); }
[data-era="3"] .wall-vine { height:57cqh; filter:brightness(1.2) drop-shadow(1px 1px 1px #231804); }
.shoot { width:40%; bottom:11%; left:24%; }
.shoot-2 { left:45%; transform:scaleX(-1) rotate(13deg); width:34%; }
.shoot-3 { left:7%; width:29%; transform:rotate(-13deg); }
.shoot-4 { left:61%; width:44%; transform:rotate(18deg); }
[data-choice="supplies"] .shoot { width:32%; bottom:6%; }
.tag { width:22%; top:12%; left:38%; transform:rotate(-8deg); }
.tag-2 { left:60%; transform:rotate(12deg); }
.tag-3 { left:17%; transform:rotate(5deg); }
</style>
