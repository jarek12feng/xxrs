<script setup lang="ts">
import {computed} from "vue";
import type {CombatBeat} from "./sequence";
import {isManualRelease,isLineageEffect} from "../../combat/technique-move";
import LineageFlight from "./LineageFlight.vue";

const props=defineProps<{beat:CombatBeat; healing?:number}>();
// Work in the coordinate system between the two figures. Casts were locked
// before the next intent was drawn. A broken seal never sends a wave back.
const flights=computed(()=>{
  const {snapshot, incomingCast, incomingTell}=props.beat;
  const answered=snapshot.answered ?? (snapshot.artMove ?? snapshot.effect)===incomingTell;
  return (["player","enemy"] as const).flatMap(side=>{
    const own=side==="player";
    const cast=own?snapshot.playerCast:incomingCast;
    if(!cast || !isManualRelease(cast.effect))return [];
    const intact=own?answered:!answered;
    const bloom=["bloom","pollen","lotus","vein"].includes(cast.effect) && (own?!!props.healing:intact && snapshot.enemy>0);
    return [{side,cast,intact,bloom}];
  });
});
</script>
<template>
  <template v-if="beat.phase==='strike'||beat.phase==='impact'">
    <div v-for="f of flights" :key="f.side+beat.phase" class="cast-space manual-flight"
      :data-manual-flight="f.cast.effect" :data-side="f.side" :data-phase="beat.phase"
      :data-falter="!f.intact||undefined" aria-hidden="true"
      :style="{ color:f.cast.color, '--duration':beat.phaseMs+'ms' }">
      <LineageFlight v-if="isLineageEffect(f.cast.effect)" :effect="f.cast.effect" :phase="beat.phase" :intact="f.intact" :recovery="f.bloom"/>
      <svg v-else viewBox="0 0 320 180" preserveAspectRatio="none">
        <g v-if="f.cast.effect==='needles'">
          <g v-for="(y,i) in [-46,45,0]" :key="i" :style="{'--lag':i*.1}">
            <path class="thread" :d="'M22 87 Q165 '+(80+y*1.65)+' 295 '+(83+y*.23)" pathLength="1"/>
            <g :transform="'rotate('+(-y*.34)+' 295 84)'">
              <path class="needle" d="M297 83L267 80 249 83 267 86Z M253 76L260 83 253 90 256 83Z M257 82H237V84H257Z"/>
            </g>
          </g>
          <path v-if="beat.phase==='impact'&&f.intact" class="flash" d="M296 83L265 52 298 80 311 26 302 80 336 72 304 85 328 119 300 89 287 135 295 89 257 98Z"/>
        </g>
        <g v-else-if="f.cast.effect==='bloom'">
          <path class="root" pathLength="1" d="M14 110Q27 171 84 154C179 121 187 193 274 144C323 122 314 52 278 67C251 81 300 110 309 52"/>
          <path class="root thin" pathLength="1" d="M27 138C80 191 179 107 228 148S347 135 307 105Q269 76 266 45"/>
          <path v-for="(pt,i) in ['98 150','182 154','257 152','296 120','282 91','309 63']" :key="pt"
            :transform="'translate('+pt+') rotate('+(i%2?15:-60)+')'" class="leaf" :style="{'--lag':.085*i}"
            d="M0 0Q-12 -20 17 -26Q18 -7 0 0M0 -1Q-16 0 -18 -16Q-3 -16 0 -1"/>
          <g v-if="beat.phase==='impact' && f.bloom" class="sap">
            <path d="M0 0Q-16 -10 0 -29Q16 -9 0 0M0 0Q-21 3 -26 -14Q-6 -16 0 0M0 0Q20 3 26 -14Q7 -15 0 0"/>
            <circle cy="-5" r="4"/>
          </g>
        </g>
        <g v-else-if="f.cast.effect==='shell'" class="shell">
          <ellipse cx="0" cy="89" rx="74" ry="94" fill="currentColor" fill-opacity=".09" stroke="currentColor" stroke-width="1.6"/>
          <ellipse cx="0" cy="89" rx="60" ry="85" class="thread" pathLength="1"/>
          <path d="M0 0C96 18 93 158 0 179C78 154 82 22 0 0" fill-opacity=".65"/>
          <path v-for="y in [47,87,127]" :key="y" :transform="'translate('+(y===87?62:53)+' '+y+')'"
            d="M0 -13L7 0 0 13 -7 0Z M0 -6L3 0 0 6 -3 0Z" fill-rule="evenodd"/>
          <ellipse cy="172" rx="57" ry="6" class="thin" fill="none"/>
        </g>
        <g v-else-if="f.cast.effect==='lantern'" class="night">
          <path class="thread" pathLength="1" d="M46 78Q146 4 264 84Q146 153 46 78Z"/>
          <path d="M46 78L264 54 264 113Z" fill-opacity=".15" stroke="none"/>
          <path class="ray" d="M46 78L264 81 280 85 264 88Z"/>
          <g transform="translate(-33 0) translate(297 84) scale(.78) translate(-297 -84)">
          <g class="lens" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M297 37L327 84 297 131 267 84Z"/>
            <ellipse cx="297" cy="84" rx="14" ry="28"/>
            <path d="M294 65L300 103M300 65L294 103" stroke="#fff"/>
          </g>
          </g>
        </g>
        <g v-else-if="f.cast.effect==='pollen'" class="medicine">
          <path class="thread" pathLength="1" d="M17 94C106 27 127 148 206 91Q241 60 296 86"/>
          <path class="needle" d="M232 85L264 83 308 85 264 87Z M244 84Q230 84 228 74Q238 74 244 84"/>
          <circle v-for="n in 9" :key="n" :cx="n*29" :cy="86+12*Math.sin(n*1.25)" :r="n%3+1" />
          <g v-if="beat.phase==='impact' && f.bloom" class="sap">
            <path d="M0 -18Q-20 6 0 10Q20 6 0 -18Z"/>
            <circle r="3"/>
          </g>
        </g>
        <g v-else>
          <g class="seal" transform="translate(32 9)">
            <ellipse cx="51" cy="91" rx="20" ry="61"/>
            <ellipse cx="51" cy="91" rx="16" ry="54" stroke-dasharray="13 4 2 4"/>
            <path d="M50 43C15 102 83 76 52 139M50 43C85 102 18 76 52 139"/>
          </g>
          <g v-if="beat.phase==='strike'||f.intact" class="wave">
            <path d="M0 -52Q40 0 0 52Q65 0 0 -52 M20 -41Q55 0 20 41Q78 0 20 -41"/>
            <path class="thread" d="M-125 -4Q-57 32 32 0Q-49 -31 -156 -9"/>
          </g>
        </g>
      </svg>
    </div>
  </template>
</template>
<style scoped src="./cast-space.css"></style>
<style scoped>
.manual-flight {z-index:2;filter:drop-shadow(0 1px 2px #182a27) drop-shadow(0 0 4px currentColor)}
[data-side=enemy] {scale:-1 1;translate:0 -7%}
[data-manual-flight=shell][data-side=enemy] {translate:0 0}
.shell {transform-origin:0 90px;transform:scale(1.16,1.04)}
.lens {transform-origin:297px 84px}
.ray {transform-origin:46px 78px}
[data-phase=strike] .shell {animation:wrap var(--duration) ease-out both}
[data-phase=strike] .lens {animation:align-lens var(--duration) ease-out both}
[data-phase=strike] .ray {animation:light var(--duration) ease-in both}
[data-phase=impact] :is(.shell,.night,.medicine) {animation:fade var(--duration) ease-in both}
@keyframes wrap {from {scale:.15 .35;opacity:.2} 65% {scale:1.07 1.02} to {scale:1}}
@keyframes align-lens {from {scale:2;rotate:-65deg;opacity:0} to {scale:1;rotate:0deg}}
@keyframes light {from {scale:0 1} to {scale:1}}
[data-manual-flight=bloom] {scale:1 .9; transform-origin:center 35%}
[data-manual-flight=bloom][data-side=enemy] {scale:-1 .9}
svg:not(.lineage-flight) {width:100%;height:100%;overflow:visible;fill:currentColor;stroke:#fffad8;stroke-width:.7}
.thread,.root,.seal {fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
.root {stroke-width:3.5}
.thin {stroke:#f4ffb6;stroke-width:1.3}
.seal {fill:#6adbd722;stroke:#cdffff}
.wave,.needle,.flash,circle {fill:#ffffe5}
[data-phase=strike] :is(.thread,.root) {stroke-dasharray:1;animation:draw var(--duration) ease-out both}
[data-phase=strike] :is(.leaf,.needle,.thread) {animation-duration:calc(var(--duration)*(1 - var(--lag,0)));animation-delay:calc(var(--duration)*var(--lag,0))}
[data-phase=strike] .leaf {animation-name:sprout;animation-fill-mode:both}
[data-phase=strike] .needle {animation-name:shoot;animation-fill-mode:both}
[data-phase=strike] .wave {animation:pull var(--duration) ease-in both}
[data-phase=impact] .wave {animation:repel var(--duration) ease-out both}
[data-phase=impact] :is(.root,.leaf,.seal),[data-phase=impact][data-manual-flight=needles] svg {animation:fade var(--duration) ease-in both}
[data-phase=impact] .sap {animation:return-sap var(--duration) ease-in-out both}
[data-phase=impact][data-falter] {opacity:.35;animation:fade var(--duration) both}
@keyframes draw {from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes shoot {from{translate:-245px;opacity:0}to{translate:0;opacity:1}}
@keyframes sprout {0%,40%{opacity:0}to{opacity:1}}
@keyframes fade {to{opacity:0}}
@keyframes pull {from{transform:translate(235px,91px) scale(-.45,.45);opacity:0}to{transform:translate(122px,100px) scale(-1,1)}}
@keyframes repel {from{transform:translate(80px,100px) scale(.7)}70%{opacity:1}to{transform:translate(263px,91px) scale(1.2);opacity:0}}
@keyframes return-sap {from{translate:285px 112px;scale:.45}65%{translate:40px 105px;scale:1}to{translate:15px 83px;scale:1.45;opacity:0}}
@media(prefers-reduced-motion:reduce){.manual-flight{display:none}}
</style>
