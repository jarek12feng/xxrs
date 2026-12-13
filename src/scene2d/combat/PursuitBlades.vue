<script setup lang="ts">
import { useId } from "vue";
import type { ArtContext } from "../../combat";
import type { CombatPhase } from "./sequence";
defineProps<{ contact?: ArtContext["swordPursuit"]; phase: CombatPhase }>();
const gleam = useId();
</script>

<template>
  <div class="cast-space pursuit-blades" :data-contact="contact" :data-phase="phase" aria-hidden="true">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" :fill="'url(#'+gleam+')'">
      <defs>
        <linearGradient :id="gleam">
          <stop stop-color="#fd9a3e" stop-opacity="0"/>
          <stop offset=".5" stop-color="#ffae49" stop-opacity=".86"/>
          <stop offset=".81" stop-color="#ffef9f"/>
          <stop offset="1" stop-color="#fffefa"/>
        </linearGradient>
      </defs>
      <g v-if="phase === 'strike'" class="first">
        <path d="M10 72 Q44 27 86 42 Q47 34 10 72Z"/>
        <path class="edge" d="M10 72 Q44 27 86 42 M24 53 Q44 33 61 37"/>
        <path class="steel" d="M56 38Q74 36 97 47Q72 39 56 38ZM44 44l8-3-5 3ZM71 34l7 1-5-2Z"/>
      </g>
      <template v-if="phase === 'impact'">
        <g v-if="!contact || contact === 'intercept'" class="second">
          <path d="M9 42 Q49 81 100 41 Q51 87 9 42Z"/>
          <path class="edge" d="M20 51 Q55 77 100 41 M35 64 Q56 73 76 60"/>
          <path class="steel" d="M55 61Q78 59 105 35Q79 62 55 61ZM62 65l8-3-5 3ZM77 52l6-4-7 3ZM48 56l6 1-4-2Z"/>
        </g>
        <path v-else-if="contact === 'short'" class="short edge" d="M29 54 Q51 53 65 49"/>
        <path v-else class="returning edge" d="M94 45 Q60 35 20 57"/>
      </template>
    </svg>
  </div>
</template>
<style scoped src="./cast-space.css"></style>
<style scoped>
.pursuit-blades svg { width:100%; height:100%; overflow:visible; filter:drop-shadow(0 0 4px #ffbd57); }
.edge { fill:none; vector-effect:non-scaling-stroke; stroke-linecap:round; stroke:#fffbcd; stroke-width:2px; }
.steel { fill:#fff; }
.short { stroke:#c8c9b2; opacity:.65; }
.returning { stroke:#e3b58c; }
.first,.second,.short,.returning { animation:cut var(--beat-time) ease-out both; }
.returning { animation-direction:reverse; }
@keyframes cut {
  from { clip-path:inset(0 100% 0 0); }
  30%,55% { clip-path:inset(0 -8% 0 0); }
  to { clip-path:inset(0 0 0 95%); }
}
@media (prefers-reduced-motion: reduce) { svg > * { animation:none; } }
</style>
