<script setup lang="ts">
import type { CombatBeat } from "../scene2d/combat/sequence";
defineProps<{ beat: CombatBeat; stone: boolean }>();
</script>
<template>
  <svg v-if="beat.phase==='strike'||beat.phase==='impact'" class="breakwater" viewBox="0 0 800 340"
    :style="{ '--beat': (beat.phaseMs+beat.impactMs)+'ms' }"
    :class="{rock:stone, braced:beat.snapshot.effect==='guard', wounded:beat.snapshot.player<=0}"
    aria-hidden="true">
    <g v-if="beat.snapshot.effect==='guard'" class="shield">
      <path d="M272 85 Q413 170 292 258 Q373 175 272 85"/>
      <path d="M281 108 Q377 170 297 244" fill="none" stroke="currentColor" />
    </g>
    <g v-if="stone" class="shards">
      <path v-for="i in 14" :key="i" d="M0 -3 L6 -2 4 4 -4 3Z"
        :style="{'--x': (i%2?-1:1)*(20+i*9)+'px','--y': -(19+(i*23)%70)+'px','--angle': (i*37)+'deg'}"/>
    </g>
    <g v-else class="spray">
      <ellipse cx="424" cy="234" rx="151" ry="17" stroke-width="2"/>
      <path v-for="i in 15" :key="i" :d="'M424 232 q'+(i-8)*9+' '+(-40-(i*23)%126)+' '+(i-8)*24+' 0'" :stroke-width="i%3+1"/>
    </g>
  </svg>
</template>
<style scoped>
.breakwater { position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;color:#b9f3e9;fill:currentColor;filter:drop-shadow(0 0 6px #93cbd7) }
.shield { transform-origin:290px 174px; animation:brace var(--beat) both }
.shards { transform:translate(480px,206px);fill:#c9ae7d;stroke:#443932 }
.braced .shards {transform:translate(340px,183px)}
.shards path { animation:chip var(--beat) ease-out both }
.spray { fill:none;stroke:currentColor;stroke-linecap:round;stroke-dasharray:18 6 3 36;transform-origin:424px 234px;animation:wave var(--beat) ease-out both }
.wounded {color:#ffcca0;filter:drop-shadow(0 0 9px #801c0b)}
@keyframes brace { 0%{transform:scale(.2);opacity:0} 30%{transform:scale(1);opacity:.91} 50%{transform:scale(.94);opacity:.77} 100%{opacity:0} }
@keyframes chip { 0%,20%{opacity:0} 26%{opacity:1} 62%{transform:translate(calc(var(--x) * .57),var(--y)) rotate(var(--angle));opacity:.94} 100%{transform:translate(var(--x),45px) rotate(1turn);opacity:0} }
@keyframes wave { 0%{transform:scale(.14);opacity:0} 42%{opacity:.86} 100%{transform:scale(1.3,.9);opacity:0;stroke-dashoffset:130} }
@media(prefers-reduced-motion:reduce){.breakwater{display:none}}
</style>
