<script setup lang="ts">
import { watch } from "vue";
import type { State } from "../world";
import CharacterSprite from "../presentation/CharacterSprite.vue";
import { heroArt } from "../presentation/art";
import { useActorPlayback } from "../presentation/actor-action/use-actor-playback";

const props = defineProps<{ game: State }>();
const playback = useActorPlayback<"sever" | "return">();
const beat = playback.frame;
watch(
  () => props.game.expedition.arrayApproach,
  (approach) => {
    if (approach && !document.hidden && !playback.reduced.value)
      playback.play([{ value: approach, durationMs: 1700 }]);
  },
);
</script>
<template>
  <div class="channel" :class="[beat, { still: playback.hidden.value }]">
    <CharacterSprite
      class="caster"
      :character="heroArt(game)"
      :label="game.name"
      :pose="beat === 'sever' ? 'attack' : beat ? 'guard' : 'idle'"
    />
    <img
      class="stone"
      src="/art/conclave/spirit-array-stone-v1.webp"
      alt="压着药签的阵石"
    />
    <svg
      viewBox="0 0 500 300"
      preserveAspectRatio="none"
      fill="none"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <path
        v-if="!game.expedition.arrayApproach"
        d="M410 245Q296 139 365 111T344 233Q310 280 237 248"
      />
      <g v-if="beat === 'sever'">
        <path d="M117 104Q234 58 391 209" />
        <path d="M135 170Q285 259 402 80" />
      </g>
      <path
        v-if="beat === 'return'"
        d="M414 248Q371 1 199 119Q158 204 302 235T425 206"
      />
      <path
        v-if="game.expedition.arrayApproach === 'return'"
        d="M272 242Q331 267 410 238"
      />
      <path
        v-if="game.expedition.arrayApproach === 'sever'"
        d="M325 149L359 173 344 184 380 210"
      />
    </svg>
    <img
      v-if="beat"
      class="relic"
      :src="beat === 'sever' ? '/art/items/sword.webp' : '/art/items/vial.webp'"
      alt=""
    />
    <i v-if="!game.expedition.arrayApproach || beat" class="tag">药</i>
  </div>
</template>
<style scoped>
.channel {
  position: absolute;
  left: 11%;
  bottom: 4%;
  width: 47%;
  height: 54%;
  pointer-events: none;
  filter: drop-shadow(0 8px 6px #121913aa);
}
.caster,
.stone,
.relic,
svg,
.tag {
  position: absolute;
}
.caster {
  left: 3%;
  bottom: 9%;
  height: 88%;
  width: 36%;
}
.stone {
  left: 51%;
  bottom: 11%;
  width: 40%;
  height: 59%;
  object-fit: contain;
}
svg {
  inset: 0;
  width: 100%;
  height: 100%;
  stroke: #c4fff2;
  stroke-width: 3;
  filter: drop-shadow(0 0 5px #09fadc);
}
g path,
.return svg path:first-child {
  stroke-dasharray: 465;
  animation: draw 1s both;
}
g path {
  stroke: #fff3b1;
  stroke-width: 5;
}
g path + path {
  animation-delay: 0.38s;
}
.relic {
  left: 31%;
  top: 29%;
  width: 14%;
  animation: raise 1.7s both;
}
.sever .relic {
  width: 24%;
  animation: cut 1.55s both;
}
.tag {
  left: 65%;
  top: 72%;
  background: #eccea2;
  border: 2px solid #6b4024;
  border-top: 6px solid #8a2918;
  padding: 5px 3px;
  color: #702817;
  transform: rotate(57deg);
  font: 700 16px serif;
}
.sever .tag,
.return .tag {
  animation: lift 1s 0.6s both;
}
.still * {
  animation-play-state: paused;
}
@keyframes lift {
  to {
    left: 32%;
    top: 46%;
    transform: rotate(-22deg);
  }
}
@keyframes draw {
  from {
    stroke-dashoffset: 465;
  }
  to {
    stroke-dashoffset: -465;
  }
}
@keyframes raise {
  50% {
    transform: translateY(-24%) rotate(-38deg);
  }
}
@keyframes cut {
  30% {
    transform: translate(120%, 55%) rotate(98deg);
  }
  68% {
    transform: translate(130%, -20%) rotate(-36deg);
  }
}
</style>
