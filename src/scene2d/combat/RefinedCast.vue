<script setup lang="ts">
import { itemArt } from "../../presentation/art";
import type { CombatPhase } from "./sequence";
defineProps<{ tool: "tideSeal" | "spiritPearl"; phase: CombatPhase }>();
</script>

<template>
  <div class="cast-space refined" :data-tool-cast="tool" :class="phase" aria-hidden="true">
    <template v-if="tool === 'tideSeal'">
      <div class="weight">
        <i class="shaft" />
        <svg viewBox="-160 -160 320 320" class="mandala">
          <circle r="138" stroke-dasharray="48 5 3 6" />
          <circle r="128" />
          <g v-for="i in 8" :key="i" :transform="'rotate(' + i * 45 + ')'">
            <path d="M-40 -108 L-40 -90 H-20 V-100 H-30 M40 -108 V-90 H20 V-100 H30 M-11 -89 L0 -119 L11 -89 L0 -74Z" />
            <path d="M0 -136V-150 M-17 -147H17" />
          </g>
        </svg>
        <img :src="itemArt(tool)" alt="" />
      </div>
      <div class="ground">
        <i class="circle" />
        <svg v-if="phase === 'impact'" class="rift" viewBox="0 0 420 142" preserveAspectRatio="none">
          <g v-for="sign in [-1,1]" :key="sign" :transform="'translate(210 94) scale('+sign+' 1)'">
            <path class="rock" d="M14 0L54 -41 65 -34 82 -65 131 -12 151 -29 186 3 139 -5 87 -7Z" />
            <path d="M14 0L54 -41 40 -14 65 -34 82 -65 75 -38 90 -25 70 -11M82 -65L131 -12 151 -29 186 3" />
            <path d="M1 -2L50 8 76 3 122 18 196 21 M86 9L132 4 151 8 M30 6L46 18 74 30" />
          </g>
        </svg>
        <template v-if="phase === 'impact'">
          <i v-for="i in 16" :key="i" class="chip" :style="{
            '--x': ((i % 2 ? -1 : 1) * (32 + (i * 37) % 128)) + 'px',
            '--y': -(24 + (i * 61) % 88) + 'px', '--delay': (i % 5) * .032,
          }" />
        </template>
      </div>
    </template>
    <template v-else>
      <div class="ward">
        <svg viewBox="-100 -100 200 200">
          <circle r="93" stroke-dasharray="46 3 4 5" />
          <circle r="87" />
          <g v-for="i in 12" :key="i" :transform="'rotate(' + i * 30 + ')'">
            <path d="M-20 -82 Q0 -74 20 -82Q0 -83 0 -99Q0 -83 -20 -82Z" />
          </g>
          <path class="shell" d="M22 -85Q143 0 22 85Q112 0 22 -85Z" />
        </svg>
      </div>
      <img :src="itemArt(tool)" alt="" class="pearl" />
      <svg v-if="phase === 'strike' || phase === 'impact'" class="echo" viewBox="0 0 500 240" preserveAspectRatio="none">
        <path d="M94 128 Q264 84 485 122Q241 109 94 141Z" />
        <path d="M97 125Q208 147 482 125" />
        <ellipse v-if="phase === 'impact'" cx="480" cy="124" rx="32" ry="72" />
      </svg>
    </template>
  </div>
</template>
<style scoped src="./cast-space.css"></style>
<style scoped>
.refined {
  z-index:1;
  color:#ffce6e;
  --t:var(--beat-time);
  --glow:drop-shadow(0 0 5px currentColor);
}
.refined * { position:absolute; pointer-events:none; }
svg { width:100%; height:100%; fill:none; stroke:currentColor; stroke-width:2; overflow:visible; }
img { width:100%; height:100%; object-fit:contain; filter:var(--glow); }
.weight,.ward,.pearl { translate:-50% -50%; aspect-ratio:1; }
.weight { height:69%; left:99%; top:28%; }
/* Tall opponents meet the descending seal at arm's length. */
[data-human-target] .weight { height:52%; margin-left:-41%; }
[data-human-target] .ground { left:65%; }
[data-human-target] .mandala { opacity:.58; }
.weight img { inset:0; filter:drop-shadow(0 2px 2px #fff7ba) drop-shadow(0 4px 12px #ffae32); }
.mandala { inset:-17%; width:134%; height:134%; filter:var(--glow); stroke-width:3; }
.shaft {
  inset:64% -10% -64%;
  background:linear-gradient(transparent,#fff5ac99 20%,#ff9e2222 85%,transparent),
    repeating-linear-gradient(90deg,#ffca4444 0 2px,transparent 3px 13%);
  clip-path:polygon(21% 0,79% 0,100% 100%,0 100%);
}
.ground { top:89%; left:99%; width:96%; height:62%; translate:-50% -65%; }
.circle {
  inset:47% 4% 17%;
  border-radius:50%; border:4px double #ffe698;
  background:radial-gradient(ellipse,#ffdc7766,transparent 65%);
  box-shadow:0 0 12px #ffbe41,inset 0 0 14px #ffe592;
}
.rift { filter:var(--glow); transform-origin:50% 65%; stroke:#fff0b9; }
.rock { fill:#673b21aa; stroke:#ffc24e; }
.chip { left:50%; top:65%; width:7px; height:11px; background:#985222; border-top:3px solid #fff5af; box-shadow:0 0 7px #ffbc51; }
.approach .weight { animation:lift var(--t) ease-out both; }
.approach :is(.ground,.shaft,.mandala) { opacity:0; }
.strike .weight { animation:press var(--t) both; }
.strike .mandala { animation:inscribe var(--t) both; }
.strike :is(.shaft,.circle) { animation:gather var(--t) both; }
.impact .weight { animation:fall var(--t) both; }
.impact .shaft,.impact .mandala,.return .ground,.return .weight { display:none; }
.impact .circle { animation:burst var(--t) ease-out both; }
.impact .rift { animation:split var(--t) ease-out both; }
.impact .chip { animation:scatter calc(var(--t) * .83) ease-out calc(var(--t) * var(--delay)) both; }
@keyframes lift {
  from { left:11%; top:49%; scale:.24; rotate:-12deg; }
  40% { left:29%; top:15%; scale:.48; rotate:9deg; }
  to { left:87%; top:3%; scale:.79; }
}
@keyframes press {
  from { left:87%; top:3%; scale:.79; }
  32% { left:99%; top:5%; scale:1.12; }
  70% { top:11%; scale:1.15; animation-timing-function:ease-in; }
  to { top:28%; scale:1; }
}
@keyframes inscribe { from { opacity:0; rotate:-58deg; scale:.5; } 54% { opacity:.96; } to { opacity:.46; rotate:20deg; } }
@keyframes gather { from { opacity:0; scale:.35 1; } 64% { opacity:.75; } to { opacity:1; } }
@keyframes fall { from { top:28%; } 19% { top:49%; scale:1.06 .88; } 48% { top:39%; opacity:.76; } to { top:26%; scale:.24; opacity:0; } }
@keyframes burst { from { scale:.8; } to { scale:1.42 1.45; opacity:0; } }
@keyframes split { from { scale:.5 .1; } 38% { scale:1; } to { scale:1.32 .6; opacity:0; } }
@keyframes scatter { from { opacity:0; } 15% { opacity:1; } 70% { translate:var(--x) var(--y); } to { translate:calc(var(--x) * 1.3) calc(var(--y) * .62); rotate:290deg; opacity:0; } }

[data-tool-cast="spiritPearl"] { color:#a9fffa; }
.ward {
  left:0; top:50%; height:105%; border-radius:50%;
  background:radial-gradient(circle,transparent 44%,#76ffee24 58%,#9ffffe85 66%,transparent 70%);
}
.ward svg { filter:var(--glow); stroke-width:1.1; }
.shell { fill:#efffffa8; }
.pearl { width:auto; height:24%; left:20%; top:35%; filter:drop-shadow(0 0 9px #84ffff) brightness(1.22); }
.echo { inset:0; filter:var(--glow); stroke:#e9ffff; }
.echo path:first-child { fill:#abfbfbbb; }
.approach .ward { animation:bloom var(--t) both; }
.approach .pearl { animation:orbit var(--t) ease-out both; }
.strike .ward { animation:catch var(--t) both; }
.strike .pearl { animation:rebound var(--t) both; }
.strike .echo { animation:reflect var(--t) both; }
.impact .echo { animation:afterglow var(--t) ease-out both; }
.impact .ward { animation:dissolve var(--t) both; }
.impact .pearl { animation:recall var(--t) both; }
.return :is(.ward,.pearl) { opacity:0; }
@keyframes bloom { from { scale:.16; rotate:-48deg; opacity:0; } }
@keyframes orbit {
  from { left:12%; top:51%; scale:.7; }
  32% { left:-19%; top:38%; }
  66% { left:-4%; top:0; }
  to { left:20%; top:35%; }
}
@keyframes catch { 42% { scale:.87 1; } 65% { scale:1.06; } }
@keyframes rebound { 42% { left:18%; top:49%; scale:1.36; } 68% { left:22%; top:45%; } }
@keyframes reflect { 0%,46% { clip-path:inset(-20% 82% -20% 0); } to { clip-path:inset(-20% 0 -20% 0); } }
@keyframes afterglow { to { clip-path:inset(-20% -20% -20% 100%); opacity:0; } }
@keyframes dissolve { to { scale:1.17; opacity:0; } }
@keyframes recall { to { left:7%; top:52%; scale:.37; opacity:0; } }
@media (prefers-reduced-motion:reduce) { .refined { display:none; } }
</style>
