<script setup lang="ts">
import { useId } from "vue";
import type { CombatArt, Move } from "../../combat";
import type { CombatBeat } from "./sequence";

defineProps<{ beat: CombatBeat | null; move?: Move; art?: CombatArt }>();
const wash = useId();
</script>

<template>
  <!-- One brush stroke behind the target. The foreground hit and numbers stay on the actor. -->
  <svg
    v-if="beat"
    :key="beat.snapshot.turn"
    :data-finishing-blow="move ?? 'basic'"
    :data-source="art"
    aria-hidden="true"
    viewBox="-300 -160 600 320"
  >
    <defs>
      <linearGradient :id="wash" x1="0" y1="1" x2="1" y2="0">
        <stop stop-color="#0b2025" stop-opacity="0" />
        <stop offset=".24" stop-color="#0d2429" stop-opacity=".88" />
        <stop offset=".64" stop-color="#172726" />
        <stop offset="1" stop-color="#152426" stop-opacity=".12" />
      </linearGradient>
    </defs>
    <g class="stroke">
      <g class="ink" :fill="`url(#${wash})`">
        <path d="M-295 81Q-157 57-45-9L-99 9Q21-43 162-134L128-98L207-146L155-105L223-144Q168-96 126-74L216-111L177-87L283-125L193-70L241-85Q165-47 109-32L154-38Q31 17-94 53L-59 36Q-157 79-268 96L-201 73Z" />
        <path d="M-238 110Q-132 83-97 62L-116 77L-24 32L-61 63L-51 62Q-145 102-238 110ZM-218 46Q-140 38-28-31L-122 25Z" />
      </g>
      <g class="silk">
        <path fill="currentColor" d="M-296 85Q-114 57 108-74L87-52Q160-80 252-132L169-77L209-89L111-45L156-56Q25 4-27 10Q-157 77-296 85Z" />
        <path d="M-292 84Q-37 42 286-143Q213-90 37-9L80-32Q-125 63-292 84Z" />
        <path d="M-239 101Q-122 76 25 7Q-62 58-239 101ZM-199 53Q-140 43-79 17L-116 36ZM42-30Q140-76 201-132L149-83ZM172-60L271-106L236-85ZM-172 85L-94 60L-141 78Z" />
      </g>
    </g>
    <g class="drift">
      <path fill="currentColor" d="M-198-12l18-3 13 8-18 1ZM-109-55l11 4 4 9-12-5ZM73-101l13-16-4 15-10 7ZM149-69l18-8-9 10-13 1ZM191 1l20 5-12 4-11-5ZM-82 84l20-15-11 14ZM130 42l11 1 9 11-15-5Z" />
      <path d="M-209 31l23-5-11 5ZM-142-25l10 4-5 2ZM-74-80l8 8-5-1ZM32-117l5-11-1 12ZM125-93l17-12-7 9ZM177-28l31-5-14 6ZM214 17l10 3-6 2ZM74 76l9 10-7-3ZM-157 80l15-7-6 6Z" />
    </g>
    <path class="flecks" d="M-246 4l7-1-2 3ZM-198 49l13-2-7 4ZM-122-71l6 4-4 1ZM-48-104l6 9-5-2ZM97-122l5-5-2 6ZM175-95l11-5-5 5ZM178-91l5-1-4 3ZM231-27l10-3-6 5ZM171 5l10 4-7 1ZM143 69l8 8-6-1ZM-101 93l9-7-4 6ZM-143 110l6-4-2 4Z" />
  </svg>
</template>

<style scoped>
svg {
  position: absolute;
  z-index: -1;
  pointer-events: none;
  overflow: visible;
  left: 67%;
  top: 47%;
  width: min(48%, 740px);
  height: auto;
  translate: -50% -50%;
  color: #efb454;
  fill: #fff5c7;
}
@media (max-width: 900px) {
  svg { left: 71%; top: 43%; width: 56%; }
}
@supports (left: anchor(--foe center)) {
  svg {
    left: calc(anchor(--foe center) - anchor-size(--foe width) * .05);
    top: calc(anchor(--foe top) + anchor-size(--foe height) * .46);
    width: min(anchor-size(--foe width) * 2.25, anchor-size(--foe height) * 2.9, 740px);
  }
}
[data-finishing-blow="guard"] .stroke { rotate: 35deg; }
[data-finishing-blow="discern"] .stroke { rotate: -13deg; }
[data-finishing-blow="discern"], [data-source="tideCut"] { color: #5fd4cf; fill: #e5fffc; }
[data-source="springBind"], [data-source="vialStream"] { color: #a3da66; fill: #f4ffd1; }
.stroke, .ink, .silk, .drift, .flecks { transform-origin: center; }
@media (prefers-reduced-motion: reduce) {
  svg { display: none; }
}
@media (prefers-reduced-motion: no-preference) {
  .ink { animation: blot var(--impact-time) ease-out both; }
  .silk { animation: brush var(--impact-time) ease-out both; }
  .drift { animation: scatter var(--impact-time) ease-out both; }
  .flecks { animation: lift var(--impact-time) ease-out both; }
}
@keyframes blot {
  from { opacity: .4; transform: scale(.32, .18); }
  17% { opacity: .94; transform: scale(1, .96); }
  83%, to { opacity: 0; transform: scale(1.1, 1.14); }
}
@keyframes brush {
  from { clip-path: inset(0 61% 0 0); opacity: .6; }
  15%, 24% { clip-path: inset(0); opacity: 1; }
  66%, to { clip-path: inset(0 0 0 87%); opacity: 0; }
}
@keyframes scatter {
  from { opacity: 0; transform: scale(.26); }
  18% { opacity: 1; }
  49% { opacity: .94; transform: translateY(-4%) scale(.97); }
  to { opacity: 0; transform: translateY(9%) scale(1.17) rotate(7deg); }
}
@keyframes lift {
  0%, 14% { opacity: 0; transform: scale(.46); }
  40%, 65% { opacity: 1; }
  to { opacity: 0; transform: translateY(-7%) scale(1.15) rotate(-5deg); }
}
</style>
