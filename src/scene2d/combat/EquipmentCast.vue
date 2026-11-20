<script setup lang="ts">
import type { HandTool } from "./artifact-effects";
import { itemArt } from "../../presentation/art";
import type { CombatPhase } from "./sequence";

defineProps<{ tool: HandTool; phase: CombatPhase }>();
</script>

<template>
  <div
    class="cast-space tool-cast"
    :data-tool="tool"
    :data-beat="phase"
    aria-hidden="true"
  >
    <img class="hand-tool" :src="itemArt(tool)" alt="" />
    <svg
      v-if="phase === 'strike' || phase === 'impact'"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      <g v-if="tool === 'bell'" class="bell-rings">
        <ellipse cx="16" cy="49" rx="8" ry="15" />
        <ellipse cx="16" cy="49" rx="13" ry="21" />
      </g>
      <g v-else-if="tool === 'mirror'" class="mirror-light">
        <path class="mirror-beam" d="M14 39 L93 33 L98 40Z" />
        <path class="mirror-line" pathLength="1" d="M14 39 L96 37" />
      </g>
      <g v-else-if="tool === 'vial'" class="vial-stream">
        <path pathLength="1" d="M13 39 C25 29 24 56 2 54 Q-6 52 -3 45" />
        <path pathLength="1" d="M15 38 C30 36 17 62 -2 57" />
      </g>
      <g v-else class="wind-cord">
        <path
          pathLength="1"
          d="M15 53 Q44 65 76 45 T98 47 Q93 57 88 50 Q82 43 98 40"
        />
      </g>
    </svg>
  </div>
</template>

<style scoped src="./cast-space.css"></style>
<style scoped>
.hand-tool {
  position: absolute;
  left: 13%;
  top: 43%;
  width: clamp(30px, 11%, 60px);
  aspect-ratio: 1;
  object-fit: contain;
  translate: -50% -50%;
  filter: drop-shadow(1px 3px 2px #172820aa);
  transition:
    rotate 180ms,
    scale 180ms,
    opacity 180ms;
}
[data-tool="bell"][data-beat="strike"] .hand-tool {
  rotate: -13deg;
}
[data-tool="bell"][data-beat="impact"] .hand-tool {
  rotate: 10deg;
}
[data-tool="mirror"][data-beat="strike"] .hand-tool {
  rotate: 24deg;
}
[data-tool="vial"][data-beat="strike"] .hand-tool,
[data-tool="vial"][data-beat="impact"] .hand-tool {
  rotate: -52deg;
}
[data-tool="cord"] .hand-tool {
  top: 53%;
}
[data-beat="return"] .hand-tool {
  scale: 0.75;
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
  stroke: #f4da97;
  stroke-width: 2;
  transform-origin: 16% 49%;
  animation: ring 480ms ease-out both;
}
.mirror-beam {
  fill: #fff1c955;
}
.mirror-line {
  stroke: #fff1cf;
  stroke-width: 2;
}
.vial-stream {
  stroke: #b8ecd5;
  stroke-width: 2.5;
}
.wind-cord {
  stroke: #acca99;
  stroke-width: 3;
  filter: drop-shadow(0 1px 1px #243f31);
}
.mirror-line,
.vial-stream path,
.wind-cord path {
  stroke-dasharray: 1;
  animation: draw 230ms ease-out both;
}
@keyframes draw {
  from {
    stroke-dashoffset: 1;
  }
  to {
    stroke-dashoffset: 0;
  }
}
@keyframes ring {
  from {
    scale: 0.38;
    opacity: 0.95;
  }
  to {
    scale: 1.42;
    opacity: 0.15;
  }
}
@media (prefers-reduced-motion: reduce) {
  .tool-cast * {
    animation: none;
    transition: none;
  }
}
</style>
