<script setup lang="ts">
import { getEquipment, type EquipmentId } from "../../equipment/catalog";
import type { EquipmentContext } from "../../equipment/context";
import type { CombatPhase } from "./sequence";
import EquipmentInlay from "./EquipmentInlay.vue";
import RelicEntrance from "./RelicEntrance.vue";

const cordPath = "M14 51Q44 64 73 45T97 48";

defineProps<{
  tool: EquipmentId;
  equipment?: EquipmentContext;
  image?: string;
  phase: CombatPhase;
  ordinary?: boolean;
  arrayTarget?: boolean;
  pursuit?: boolean;
  recovered?: boolean;
}>();
</script>

<template>
  <div
    class="cast-space tool-cast"
    :data-tool="tool"
    :data-beat="phase"
    :class="{ ordinary }"
    aria-hidden="true"
  >
    <!-- The close-combat pose already draws the sword in the hero's grip. -->
    <div v-if="image && tool !== 'sword'" class="hand-position">
      <RelicEntrance v-if="!ordinary" :shape="getEquipment(tool).shape" />
      <img class="hand-tool" :src="image" alt="" />
    </div>
    <svg
      v-if="phase === 'strike' || phase === 'impact'"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      <!-- The pursuit's follow-up can be blocked or cut short. Only gild its first sweep. -->
      <EquipmentInlay
        v-if="equipment && (!pursuit || phase === 'strike')"
        :equipment="equipment" :tool="tool" :phase="phase" :pursuit="pursuit"
      />
      <g v-if="tool === 'bell'" :key="phase" class="bell-rings">
        <path v-if="!ordinary && phase === 'impact'" class="bronze-front"
          d="M31 6Q71 38 24 88 Q59 42 31 6Z M38 17Q67 37 39 72Q61 38 38 17Z" />
        <ellipse cx="17" cy="49" rx="8" ry="14" />
        <ellipse v-if="!ordinary" cx="17" cy="49" rx="15" ry="23" />
        <path v-if="!ordinary" class="bell-echo" d="M19 23C42 29 42 68 19 75C39 65 39 32 19 23Z"/>
        <path v-if="phase === 'impact'" d="M26 34Q42 49 26 65" />
      </g>
      <g v-else-if="tool === 'mirror'" class="mirror-light">
        <path v-if="!ordinary" class="mirror-beam" d="M17 38 L96 31 L98 40Z M17 38L93 28L80 31Z M17 38L90 43L84 41Z" />
        <path class="mirror-line" pathLength="1" :d="ordinary ? 'M17 38L50 36' : 'M17 38L97 36'" />
        <path v-if="!ordinary && phase === 'impact'" class="mirror-glint" d="M94 30l6 11m0-11-6 11" />
      </g>
      <g v-else-if="tool === 'vial'" class="vial-stream">
        <path v-if="ordinary" pathLength="1" d="M18 46q11 0 5 11" />
        <g v-else class="vial-water">
          <path class="vial-spill-wake" d="M13 41C3 41 20 63 1 71Q-12 76-12 64Q-10 72-1 68C13 64 3 39 13 41Z" />
          <path class="vial-spill-core" pathLength="1" d="M13 41C5 42 17 62 0 70Q-11 74-12 64" />
          <path class="vial-drops" pathLength="1" d="M13 41C1 44 19 65-1 75Q-13 78-16 63" />
          <g v-if="phase === 'impact' && recovered" class="vial-recovery">
            <ellipse cx="7" cy="47" rx="10" ry="7" />
            <path class="vial-spiral" pathLength="1" d="M-1 61 C22 53 0 54 0 48 S19 42 5 35" />
            <path d="M0 50Q-4 43 0 38M14 49q5-3 4-9" />
          </g>
        </g>
      </g>
      <g v-else-if="tool === 'cord'" class="wind-cord">
        <path pathLength="1" :d="ordinary ? 'M13 53Q30 68 35 51T29 41' : cordPath" />
        <path v-if="!ordinary" class="cord-thread" pathLength="1" :d="cordPath" />
        <g v-if="!ordinary && phase === 'impact'" class="cord-coil">
          <path d="M78 44 C72 60 117 60 115 47 S80 32 78 44 M77 50 C80 64 115 64 117 45" />
          <path v-if="!arrayTarget" d="M81 57 Q91 37 109 40 L114 53" />
          <path v-else d="M82 35 L111 61 M111 35 L82 61" />
        </g>
      </g>
      <g v-else-if="tool === 'tideSeal'" class="held-seal">
        <path d="M2 62Q14 56 26 62m-28 4q16-4 32 0" />
      </g>
      <ellipse v-else-if="tool === 'spiritPearl'" class="pearl-halo" cx="13" cy="43" rx="7" ry="11" />
      <path
        v-else-if="!pursuit"
        class="sword-edge"
        pathLength="1"
        d="M8 47Q54 27 86 41"
      />
    </svg>
  </div>
</template>

<style scoped src="./cast-space.css"></style>
<style scoped>
.tool-cast {
  --tool-reach: 0px;
}
.ordinary {
  --tool-scale: .84;
}
.hand-position {
  position: absolute;
  left: var(--tool-x, 13%);
  top: var(--held-tool-y, var(--tool-y, 43%));
  width: clamp(34px, 15%, 78px);
  aspect-ratio: 1;
  translate: -50% -50%;
}
.tool-cast:not(.ordinary) .hand-position {
  width: clamp(50px, 19%, 106px);
  left: var(--tool-x, 16%);
}
.hand-tool {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  transform: translateX(var(--tool-reach)) rotate(var(--tilt, 0deg)) scale(var(--tool-scale, 1));
  filter: drop-shadow(1px 3px 2px #172820cc) drop-shadow(0 0 3px #fff5bc88);
  transition: transform calc(var(--beat-time) * .6) ease-out, opacity calc(var(--beat-time) * .6);
}
.hand-tool[src$="/reforged-vial.webp"] {
  scale: 1.4; /* The reforged painting has a wider transparent margin. */
}
[data-beat="approach"] .hand-position {
  animation: lift var(--beat-time) ease-out backwards;
}
[data-beat="strike"] {
  --tool-reach: 9px;
}
[data-beat="impact"] {
  --tool-reach: 14px;
}
[data-tool="bell"][data-beat="strike"] {
  --tilt: -14deg;
}
[data-tool="bell"][data-beat="impact"] {
  --tilt: 11deg;
}
[data-tool="mirror"][data-beat="strike"],
[data-tool="mirror"][data-beat="impact"] {
  --tilt: 22deg;
}
[data-tool="vial"] {
  --tool-x: 17%;
  --tool-y: 47%;
}
[data-tool="vial"][data-beat="strike"],
[data-tool="vial"][data-beat="impact"] {
  --tilt: -54deg;
}
[data-tool="cord"] {
  --tool-y: 53%;
}
[data-tool="cord"][data-beat="strike"] {
  --tilt: -33deg;
}
[data-tool="tideSeal"] {
  --tool-y: 56%;
}
:is([data-tool="sword"], [data-tool="tideBlade"]) {
  --tool-x: 15%;
  --tool-y: 58%;
  --tilt: -32deg;
}
:is([data-tool="sword"], [data-tool="tideBlade"])[data-beat="strike"] {
  --tool-reach: clamp(21px, 4vw, 62px);
  --tilt: 55deg;
}
:is([data-tool="sword"], [data-tool="tideBlade"])[data-beat="impact"] {
  --tool-reach: clamp(18px, 3vw, 48px);
  --tilt: 88deg;
}
[data-beat="return"] .hand-tool {
  --tool-scale: .6;
  --tilt: 0deg;
  opacity: 0;
}
svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  fill: none;
}
path,
ellipse {
  vector-effect: non-scaling-stroke;
  stroke-linecap: round;
}
.tool-cast:not(.ordinary)[data-tool="bell"]:is([data-beat="strike"],[data-beat="impact"]) {
  --tool-x:26%;
  --tool-y:31%;
  --tool-scale:1.46;
}
.tool-cast:not(.ordinary)[data-tool="bell"] .hand-position {
  transition:left var(--beat-time) ease-out, top var(--beat-time) ease-out;
}
.tool-cast:not(.ordinary) .bell-rings { translate:10% -14%; }
.bronze-front { fill:#ffc86470; stroke:#ffe6a2; }
.tool-cast:not(.ordinary) .mirror-light {
  transform:skewY(var(--ray-angle, 8deg)); transform-origin:17% 38%;
}
.tool-cast:not(.ordinary)[data-tool="mirror"] { --tool-y:38%; }
.tool-cast:not(.ordinary) .wind-cord {
  transform:skewY(var(--cord-angle, 0deg)); transform-origin:14% 51%;
}
.tool-cast:not(.ordinary)[data-beat="impact"] .wind-cord > path { stroke-width:3; }
@media (prefers-reduced-motion:no-preference) {
  .tool-cast:not(.ordinary)[data-tool="bell"][data-beat="impact"] .hand-tool {
    animation: toll var(--beat-time) ease-out both;
  }
  .tool-cast:not(.ordinary)[data-beat="strike"] .mirror-light {
    animation: scan var(--beat-time) ease-in-out both;
  }
  .tool-cast:not(.ordinary)[data-beat="impact"] .mirror-glint {
    transform-origin:97% 36%; animation: flash var(--beat-time) ease-out both;
  }
  @keyframes toll { 14% { rotate:-16deg; } 44% { rotate:9deg; } 81% { rotate:-4deg; } }
  @keyframes scan {
    from { transform:skewY(-11deg); opacity:.17; }
    to { transform:skewY(var(--ray-angle,8deg)); }
  }
  @keyframes flash { 22% { scale:2.1; } to { scale:.28; opacity:0; } }
  @keyframes bind { from { scale:1.42 1.82; } 44% { scale:.87 .72; } to { scale:1; opacity:.38; } }
}
.bell-rings {
  stroke: #ffe4a3;
  stroke-width: 2;
  transform-origin: 17% 49%;
  animation: ring var(--beat-time) ease-out both;
}
.bell-echo {
  fill: #ffc25672;
  filter: drop-shadow(0 0 3px #e89947);
}
.mirror-beam {
  fill: #fff1c958;
  filter: drop-shadow(0 1px 2px #ffeba1);
}
.mirror-line,
.mirror-glint {
  stroke: #fff7d9;
  stroke-width: 2;
}
.vial-stream {
  stroke: #b8ecd5;
  stroke-width: 1.7;
}
.vial-spill-wake {
  fill: #60eab29e;
  stroke: #9ffad886;
  filter: drop-shadow(0 1px 4px #209f81);
}
.vial-spill-core {
  stroke: #ebfff6;
  stroke-width: 2.5;
}
.vial-drops {
  stroke: #cbffef;
  stroke-dasharray: .003 .065 .02 .035;
  stroke-width: 3;
}
@media (prefers-reduced-motion: no-preference) {
  .vial-drops { animation: droplets calc(510ms * var(--duel-scale, 1)) linear both; }
  @keyframes droplets {
    from { stroke-dashoffset: 1; opacity: 0; }
    40% { opacity: 1; }
    to { stroke-dashoffset: 0; opacity: 0; }
  }
  [data-beat="strike"] .vial-water {
    animation: pour var(--beat-time) ease-in both;
  }
  [data-beat="strike"] .wind-cord,
  [data-beat="strike"] .mirror-light {
    animation: uncoil var(--beat-time) ease-out both;
  }
  @keyframes uncoil {
    from { clip-path: inset(0 86% 0 0); }
    to { clip-path: inset(0 -5% 0 0); }
  }
  [data-beat="strike"] .vial-spill-core {
    stroke-dasharray: 1;
    animation: draw var(--beat-time) ease-in both;
  }
}
.vial-recovery {
  stroke: #c7f5df;
  fill: #89d5af29;
  animation: ring var(--beat-time) ease-out both;
  transform-origin: 7% 47%;
}
.vial-spiral {
  stroke:#d8ffeb;
  stroke-width:2;
  fill:none;
  stroke-dasharray:.18 .07 .04 .71;
  filter:drop-shadow(0 0 3px #5cf9ba);
}
@media(prefers-reduced-motion:no-preference) {
  .vial-spiral { animation: gather var(--beat-time) ease-out both; }
  @keyframes gather { from {stroke-dashoffset:.3} to {stroke-dashoffset:-.72} }
}
.wind-cord {
  stroke: #99c9a6;
  stroke-width: 4;
  filter: drop-shadow(0 1px 1px #243f31);
}
.cord-thread {
  stroke: #fff3b5;
  stroke-dasharray: .014 .009;
  stroke-width: 1.7;
}
.cord-coil {
  stroke: #ffefaf;
  stroke-width: 2.6;
  transform-origin: 97% 49%;
  animation: bind var(--beat-time) ease-out both;
}
.held-seal {
  stroke: #d5b978;
  stroke-width: 3;
  animation: glint var(--beat-time) ease-out both;
}
.pearl-halo {
  stroke: #cdffed;
  stroke-width: 1.5;
  transform-origin: 13% 43%;
  animation: ring var(--beat-time) ease-out both;
}
.sword-edge {
  stroke: #f8edc5;
  stroke-width: 3;
  filter: drop-shadow(0 0 3px #c5efdc);
}
[data-tool="tideBlade"] .sword-edge {
  stroke: #a3e9df;
}
[data-beat="strike"] .vial-stream > path,
[data-beat="strike"] .sword-edge {
  stroke-dasharray: 1;
  animation: draw var(--beat-time) ease-out both;
}
[data-beat="impact"] .sword-edge {
  animation: glint var(--beat-time) ease-out both;
}
@keyframes lift {
  from { opacity: 0; translate: -88% -12%; scale: .46; }
  74% { opacity: 1; translate: -50% -55%; scale: 1.09; }
  to { opacity: 1; translate: -50% -50%; }
}
@keyframes draw {
  from { stroke-dashoffset: 1; }
  to { stroke-dashoffset: 0; }
}
@keyframes pour {
  from { clip-path: inset(0 0 60% -20%); }
  to { clip-path: inset(0 0 20% -20%); }
}
@keyframes glint {
  from { opacity: .95; }
  to { opacity: .2; }
}
@keyframes ring {
  from { scale: .45; opacity: .95; }
  to { scale: 1.32; opacity: .16; }
}
@media (prefers-reduced-motion: reduce) {
  .tool-cast * {
    animation: none !important;
    transition: none !important;
  }
}
</style>
