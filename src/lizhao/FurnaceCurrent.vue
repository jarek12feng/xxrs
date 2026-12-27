<script setup lang="ts">
import type { FurnaceCurrent } from "./furnace";

defineProps<{ current: FurnaceCurrent }>();
</script>

<template>
  <div class="furnace-current" :data-current="current" aria-hidden="true">
  <svg viewBox="0 0 240 100" preserveAspectRatio="none" fill="none">
    <template v-if="current === 'press'">
      <path class="ink" d="M202 82 Q146 99 118 73 T45 83 Q23 90 0 89 Q45 106 74 82 T131 89 Q161 109 202 82Z"/>
      <path class="glint" d="M194 91 Q168 104 129 83 T71 76 M126 69 Q89 37 53 76 T2 85"/>
      <path class="foam" d="M202 83 C130 127 102 38 58 78 Q37 94 5 89"/>
      <path class="spray" d="M184 91 Q147 114 82 90 T0 92"/>
      <path class="spray" d="M128 66 Q92 32 48 74"/>
    </template>
    <template v-else>
      <path class="ink" d="M0 94 C64 105 103 72 132 35 Q163 -4 240 0 Q165 -4 125 34 T0 94Z"/>
      <path class="glint" d="M0 94 Q85 89 109 55 T175 8 M42 97 Q106 90 131 44 T235 0"/>
      <path class="foam" d="M0 94 C71 104 103 68 131 34 Q162 -3 240 0"/>
      <path class="spray" d="M12 97 C99 121 115 55 150 32 Q190 4 236 1"/>
      <circle class="wheel" cx="240" cy="0" r="17"/>
    </template>
  </svg>
  </div>
</template>

<style scoped>
.furnace-current {
  position: absolute;
  pointer-events: none;
  left: 20%;
  right: 65%;
  top: 34%;
  bottom: 55%;
  z-index: 1;
  filter: drop-shadow(0 2px 3px #16241f);
}
@supports (left: anchor(--caster center)) {
  .furnace-current {
    left: calc(anchor(--caster center) + anchor-size(--caster height) * .15);
    right: calc(anchor(--foe center) + anchor-size(--foe width) * .26);
    top: anchor(--caster center);
    bottom: calc(anchor(--foe bottom) + anchor-size(--foe width) * .28);
  }
  .furnace-current[data-current="draw"] svg {
    transform: scaleY(-1);
  }
}
svg { width: 100%; height: 100%; overflow: visible; }
@media(max-width:900px) { .furnace-current { display:none; } }
.ink { fill:#0e2d27e3; stroke:#6a8973; stroke-width:1.6; }
.glint { stroke:#e1ffc1b0; stroke-width:1.2; }
.foam { stroke:#aff3b7; stroke-width:2; stroke-dasharray:19 6 3 4; }
.spray { stroke:#24392e; stroke-width:5; stroke-linecap:round; stroke-dasharray:.1 13 2 24; }
.wheel { stroke:#dcffc4; stroke-width:3; stroke-dasharray:11 5; filter:drop-shadow(0 0 6px #88ff97); }
@media(prefers-reduced-motion:no-preference) {
  .foam,.spray,.wheel { animation: draw-current 1.25s linear 3; }
  @keyframes draw-current { to { stroke-dashoffset:-96; } }
}
</style>
