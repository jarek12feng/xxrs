<script setup lang="ts">
import { useId } from "vue";
import { ascendants, type Ascendant } from "../../combat";
import type { CombatPhase } from "./sequence";

defineProps<{ id: Ascendant; phase: CombatPhase; layered?: boolean }>();
const glaze = useId();
</script>

<template>
  <div class="cast-space ascendant" :class="{ layered }" :data-ascendant="id" :data-phase="phase" aria-hidden="true">
    <svg viewBox="0 0 600 300" preserveAspectRatio="none">
      <defs>
        <linearGradient :id="glaze" x1="0" y1="0" x2="0" y2="1">
          <stop stop-color="#fff3b1"/>
          <stop offset=".28" stop-color="currentColor"/>
          <stop offset="1" stop-color="#132c42" stop-opacity=".18"/>
        </linearGradient>
      </defs>
      <!-- The inkstone calls up a landscape, then sends the broken wave back. -->
      <g v-if="id === 'jade'">
        <g class="peaks">
          <path fill="#063933" opacity=".64" d="M40 241L85 185 96 191 134 96 156 157 175 150 230 214 255 182 331 248Z"/>
          <path :fill="'url(#'+glaze+')'" d="M19 255L98 152 121 184 161 54 183 129 198 119 221 199 252 167 343 250Z"/>
          <path fill="none" stroke="#ffefb2" stroke-width="2" d="M19 255L98 152 121 184 161 54 183 129 198 119 221 199 252 167 343 250"/>
          <path fill="#09504b" d="M161 54L158 148 135 191 171 169 215 252 186 170ZM98 152L72 226 121 185ZM252 167L235 219 282 237Z"/>
          <path fill="#fffece" d="M161 54L144 111 161 91 174 97ZM30 207Q180 182 320 221Q191 196 30 207Z"/>
          <ellipse cx="158" cy="249" rx="186" ry="21" fill="none" stroke="currentColor" stroke-width="2"/>
        </g>
        <g v-if="phase !== 'approach'" class="surge">
          <path d="M132 239C321 251 410 87 569 142C419 122 315 274 132 239Z"/>
          <path fill="#ffface" d="M161 248Q335 262 577 131Q333 280 161 248ZM276 214Q485 81 582 142Q486 92 276 214Z"/>
          <path d="M445 170Q492 127 536 109Q496 145 445 170ZM504 158L595 141 530 165Z"/>
        </g>
      </g>
      <!-- The thread enters one breach and reappears beside the target. -->
      <g v-else>
        <g v-for="x in [148,435]" :key="x" :transform="'translate('+x+' 0)'">
          <g class="rift">
            <path fill="#151932" stroke="currentColor" stroke-width="4" d="M44 33L13 117 23 123 -39 269 -13 175 -30 164Z"/>
            <path fill="#fff3c1" d="M44 33L2 133 11 135 -39 269 6 137 -7 144Z"/>
            <path d="M-54 101L-56 126 -80 129 -56 133 -52 158 -49 132 -26 130 -49 127ZM31 198L35 218 56 221 35 225 32 242 28 225 9 222 28 217Z"/>
          </g>
        </g>
        <g v-if="phase !== 'approach'" class="thread">
          <path d="M5 185L150 141 134 161ZM442 140L594 121 443 160Z"/>
          <path fill="#fff9d7" d="M48 176L150 148 136 156ZM440 149L583 124 454 154Z"/>
          <path fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="7 11" d="M159 150C215 75 368 214 434 146"/>
          <path :fill="'url(#'+glaze+')'" fill-rule="evenodd" stroke="#fff2c0" stroke-width="2"
            d="M420 151Q488 113 592 123Q481 166 420 151ZM449 146L555 128 476 146Z"/>
        </g>
      </g>
    </svg>
    <strong>{{ ascendants[id].name }} · {{ ascendants[id].art }}</strong>
  </div>
</template>

<style scoped src="./cast-space.css"></style>
<style scoped>
.ascendant { color:#77ffce; }
[data-ascendant="sky"] { color:#cdb5ff; }
svg { width:100%; height:100%; overflow:visible; fill:currentColor; filter:drop-shadow(0 0 5px currentColor); }
strong {
  position:absolute; z-index:2; top:0; left:50%; translate:-50% -50%;
  background:linear-gradient(90deg,transparent,#091a28ee 14% 86%,transparent);
  text-shadow:0 2px 3px #041c20; padding:2px 2em; white-space:nowrap;
  font:700 clamp(16px,1.45vw,23px)/1.45 "Kaiti SC",KaiTi,serif; letter-spacing:.08em;
}
[data-phase="return"] svg { opacity:.3; }
@media (prefers-reduced-motion:no-preference) {
  .layered .peaks { opacity:.58; }
  .layered[data-phase="strike"] .surge { visibility:hidden; }
  .layered[data-phase="impact"] .surge { animation-delay:calc(var(--beat-time) * .25); animation-duration:calc(var(--beat-time) * .72); }
  .layered[data-phase="return"] svg { opacity:0; }
  .peaks { transform-origin:28% 84%; animation:rise var(--beat-time) ease-out both; }
  .rift { transform-origin:0 50%; animation:open var(--beat-time) ease-out both; }
  .surge,.thread { animation:cross var(--beat-time) ease-out both; }
  [data-phase="return"] { animation:fade var(--beat-time) ease-in both; }
  @keyframes rise { from { transform:scaleY(.12); opacity:.1 } }
  @keyframes open { from { transform:scale(.08,.3); opacity:.1 } }
  @keyframes cross { from { clip-path:inset(-30% 100% -30% -30%) } to { clip-path:inset(-30%) } }
  @keyframes fade { to { opacity:0 } }
}
</style>
