<script setup lang="ts">
import type { EquipmentId } from "../../equipment/catalog";
import type { CombatPhase } from "./sequence";

defineProps<{
  tool: EquipmentId;
  image?: string;
  phase: CombatPhase;
  ordinary?: boolean;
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
    <img v-if="image && tool !== 'sword'" class="hand-tool" :src="image" alt="" />
    <svg
      v-if="phase === 'strike' || phase === 'impact'"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      <g v-if="tool === 'bell'" :key="phase" class="bell-rings">
        <ellipse cx="17" cy="49" rx="8" ry="14" />
        <ellipse v-if="!ordinary" cx="17" cy="49" rx="15" ry="23" />
        <path v-if="phase === 'impact'" d="M26 34Q42 49 26 65" />
      </g>
      <g v-else-if="tool === 'mirror'" class="mirror-light">
        <path v-if="!ordinary" class="mirror-beam" d="M17 38 L96 31 L98 40Z" />
        <path class="mirror-line" pathLength="1" :d="ordinary ? 'M17 38L50 36' : 'M17 38L97 36'" />
        <path v-if="!ordinary && phase === 'impact'" class="mirror-glint" d="M94 30l6 11m0-11-6 11" />
      </g>
      <g v-else-if="tool === 'vial'" class="vial-stream">
        <path v-if="ordinary" pathLength="1" d="M18 46q11 0 5 11" />
        <g v-else>
          <path class="vial-spill-wake" d="M19 46C30 39 29 52 6 51Q-1 50 1 47" />
          <path class="vial-spill-core" d="M18 47C26 42 26 51 6 50Q2 49 3 47" />
          <g v-if="phase === 'impact' && recovered" class="vial-recovery">
            <ellipse cx="7" cy="47" rx="10" ry="7" />
            <path class="vial-spiral" pathLength="1" d="M-1 61 C22 53 0 54 0 48 S19 42 5 35" />
            <path d="M0 50Q-4 43 0 38M14 49q5-3 4-9" />
          </g>
        </g>
      </g>
      <g v-else-if="tool === 'cord'" class="wind-cord">
        <path pathLength="1" :d="ordinary ? 'M13 53Q30 68 35 51T29 41' : 'M14 51Q44 64 73 45T97 48'" />
        <path v-if="!ordinary && phase === 'impact'" class="cord-coil" d="M86 43 Q107 44 99 53 Q94 59 90 52 Q86 46 103 45" />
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
.hand-tool {
  position: absolute;
  left: var(--tool-x, 13%);
  top: var(--held-tool-y, var(--tool-y, 43%));
  width: clamp(34px, 15%, 78px);
  aspect-ratio: 1;
  object-fit: contain;
  translate: -50% -50%;
  transform: translateX(var(--tool-reach)) rotate(var(--tilt, 0deg)) scale(var(--tool-scale, 1));
  filter: drop-shadow(1px 3px 2px #172820cc);
  transition: transform 180ms ease-out, opacity 180ms;
  animation: lift 175ms ease-out backwards;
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
.bell-rings {
  stroke: #ffe4a3;
  stroke-width: 2;
  transform-origin: 17% 49%;
  animation: ring 300ms ease-out both;
}
.mirror-beam {
  fill: #fff1c958;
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
  stroke: #6bbfa278;
  stroke-width: 5;
}
.vial-spill-core {
  stroke: #c7f5df;
  stroke-width: 2;
}
.vial-spill-wake,
.vial-spill-core {
  animation: pour 210ms ease-in both;
}
.vial-recovery {
  stroke: #c7f5df;
  fill: #89d5af29;
  animation: ring 300ms ease-out both;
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
  stroke: #bfd4a9;
  stroke-width: 3;
  filter: drop-shadow(0 1px 1px #243f31);
}
.cord-coil {
  stroke-width: 2;
  animation: glint 300ms ease-out both;
}
.held-seal {
  stroke: #d5b978;
  stroke-width: 3;
  animation: glint 290ms ease-out both;
}
.pearl-halo {
  stroke: #cdffed;
  stroke-width: 1.5;
  transform-origin: 13% 43%;
  animation: ring 300ms ease-out both;
}
.sword-edge {
  stroke: #f8edc5;
  stroke-width: 3;
  filter: drop-shadow(0 0 3px #c5efdc);
}
[data-tool="tideBlade"] .sword-edge {
  stroke: #a3e9df;
}
.mirror-line,
.vial-stream > path,
.wind-cord path:first-child,
.sword-edge {
  stroke-dasharray: 1;
  animation: draw 220ms ease-out both;
}
[data-beat="impact"] .sword-edge {
  animation: glint 260ms ease-out both;
}
@keyframes lift {
  from { opacity: 0; translate: -65% -27%; }
  to { opacity: 1; translate: -50% -50%; }
}
@keyframes draw {
  from { stroke-dashoffset: 1; }
  to { stroke-dashoffset: 0; }
}
@keyframes pour {
  from { clip-path: inset(-10% -10% -10% 20%); }
  to { clip-path: inset(-10%); }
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
    animation: none;
    transition: none;
  }
}
</style>
