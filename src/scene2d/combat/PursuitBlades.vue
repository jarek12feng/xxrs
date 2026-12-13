<script setup lang="ts">
import type { ArtContext } from "../../combat";
import type { CombatPhase } from "./sequence";
defineProps<{ contact?: ArtContext["swordPursuit"]; phase: CombatPhase }>();
</script>

<template>
  <div class="cast-space pursuit-blades" :data-contact="contact" :data-phase="phase" aria-hidden="true">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none">
      <path v-if="phase === 'strike'" class="first" pathLength="1" d="M14 65 Q49 38 79 43"/>
      <template v-if="phase === 'impact'">
        <path v-if="!contact || contact === 'intercept'" class="second" pathLength="1" d="M30 55 Q68 64 94 45"/>
        <path v-else-if="contact === 'short'" class="short" pathLength="1" d="M29 54 Q51 53 65 49"/>
        <path v-else class="returning" pathLength="1" d="M94 45 Q60 35 20 57"/>
      </template>
    </svg>
  </div>
</template>
<style scoped src="./cast-space.css"></style>
<style scoped>
.pursuit-blades svg { width:100%; height:100%; overflow:visible; }
path { fill:none; vector-effect:non-scaling-stroke; stroke-linecap:round; stroke:#eee1b4; stroke-width:2.5px; filter:drop-shadow(0 0 3px #a8ccc3); animation:cut var(--beat-time) ease-out both; }
.second { stroke:#f8f8d8; stroke-width:3px; }
.short { stroke:#c8c9b2; opacity:.65; }
.returning { stroke:#e3b58c; }
.returning { animation-direction:reverse; }
@keyframes cut {
  from { clip-path:inset(0 100% 0 0); }
  30%,55% { clip-path:inset(0); }
  to { clip-path:inset(0 0 0 95%); }
}
@media (prefers-reduced-motion: reduce) { path { animation:none; } }
</style>
