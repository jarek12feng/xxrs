<script setup lang="ts">
import { computed } from 'vue';
import type { State } from '../core';
import { characterArt, heroArt } from '../presentation/art';
const props = defineProps<{ game: State; parted: boolean }>();
const crossed = computed(() => props.game.goldenCore.farShore);
const warding = computed(() => props.parted && !crossed.value);
const description = computed(() => crossed.value
  ? '你收去护体灵光，立在石台上望向外海'
  : warding.value
    ? '护体丹光贴住衣袖，云气分开，露出石阶'
    : '云气横过石门，遮住门外的石阶');
</script>
<template>
  <div class="cloud-crossing" :class="{ crossed, parted: warding }" role="img" :aria-label="description">
    <div v-if="!crossed" class="cloud-pressure" aria-hidden="true">
      <div class="cloud-bank left"></div>
      <div class="cloud-bank right"></div>
    </div>
    <div class="cloud-hero">
      <img :src="characterArt(heroArt(game.social.gender, game.realm), warding ? 'guard' : 'idle')" alt="" />
    </div>
  </div>
</template>
<style scoped>
.cloud-crossing { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.cloud-hero { position: absolute; left: 33%; top: 91%; width: 24%; height: 40%; transform: translate(-50%, -100%); }
.cloud-hero img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: bottom;
  filter: drop-shadow(3px 6px 3px #413c314d);
}
.parted .cloud-hero img { filter: drop-shadow(0 0 2px #fff0b9) drop-shadow(0 0 9px #c99e57ad); }
.crossed .cloud-hero { left: 42%; height: 39%; }
.cloud-pressure {
  position: absolute;
  inset: 22% 8% 14%;
  mask-image: radial-gradient(ellipse at 52% 53%, #000 25%, transparent 75%);
}
.cloud-bank { position: absolute; inset: 0; }
.cloud-bank::before {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse 54% 19% at 50% 44%, #e0e7daf5, transparent 96%),
    radial-gradient(ellipse 57% 12% at 63% 61%, #c7d0cbea, transparent 98%);
  filter: blur(5px);
}
.cloud-bank.right { transform: scale(-1, .85); }
.parted .cloud-bank.left { transform: translate(-56%, -6%); opacity: .8; }
.parted .cloud-bank.right { transform: translate(54%, 8%) scale(-1, .85); opacity: .8; }
@media (prefers-reduced-motion: no-preference) {
  .cloud-bank { transition: transform 540ms ease-out, opacity 540ms ease-out; }
  .cloud-bank::before { animation: cloud-drift 10s ease-in-out infinite alternate; }
  .cloud-bank.right::before { animation-duration: 8s; }
}
@keyframes cloud-drift { from { transform: translateX(-7%); } to { transform: translateX(8%); } }
</style>
