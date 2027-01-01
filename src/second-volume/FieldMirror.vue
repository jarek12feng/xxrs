<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { mirrorBearer } from "./mirror";

const props = defineProps<{ game: State; speaker: string }>();
const owner = computed(() => mirrorBearer(props.game, props.speaker));
const double = computed(() => owner.value === "su" && (props.game.second?.duel?.turn ?? 0) < 3);
</script>
<template>
  <div v-if="owner" :key="game.second?.duel?.turn" class="field-mirror" :data-bearer="owner">
    <img src="/art/treasures/mirror.webp" alt="照隙镜" />
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <g v-if="double" fill="#e1fffe">
        <circle cx="38" cy="28" r="7"/><circle cx="55" cy="28" r="7"/>
      </g>
      <g v-else-if="owner === 'ye'" fill="#ffe795" stroke="#603616" stroke-width=".6">
        <path v-for="n in (game.second?.flags.lostStake ? 6 : 7)" :key="n" :transform="'rotate('+n*360/7+' 46 28)'" d="M44 6h4v3h-1l-1 13-1-13h-1z"/>
      </g>
      <path v-else d="M29 24q9 -6 17 0t17 0 M27 30q9 -6 18 0t20 0 M32 36q7 -5 14 0t14 0" fill="none" stroke="#bdfaf9" stroke-width="1.6"/>
    </svg>
  </div>
</template>
<style scoped>
.field-mirror {
  position:absolute;
  top:44%;
  left:59%;
  width:min(10vw,15vh);
  aspect-ratio:1;
  transform:translate(-50%,-50%) rotate(-11deg);
  filter:drop-shadow(0 3px 4px #0a202d) drop-shadow(0 0 8px #bdfcf5);
  pointer-events:none;
}
.field-mirror:is([data-bearer=water],[data-bearer=me]) {left:40%}
.field-mirror img,.field-mirror svg {position:absolute;inset:0;width:100%;height:100%}
.field-mirror svg {filter:drop-shadow(0 0 3px #56ddff)}
[data-bearer=ye] svg {filter:drop-shadow(0 0 3px #fbbe5e)}
@media (prefers-reduced-motion:no-preference) {
  .field-mirror svg {animation:glint .7s ease-out both}
}
@keyframes glint {from{opacity:.2} 45%{filter:brightness(2) drop-shadow(0 0 7px #fff)}}
</style>
