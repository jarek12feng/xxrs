<script setup lang="ts">
import { computed } from "vue";
import type { CombatBeat, CombatSnapshot } from "./sequence";

const props = defineProps<{ snapshot: CombatSnapshot | null; beat: CombatBeat | null }>();
const kind = computed(() => {
  const { snapshot, beat } = props;
  if (!snapshot || snapshot.fieldwork) return;
  // A committed snapshot already describes the NEXT tell. Keep the wind-up on the previous one.
  if (beat) {
    if (beat.incomingTell !== "guard" || (beat.phase !== "approach" && beat.phase !== "strike")) return;
  } else if (snapshot.tell !== "guard" || snapshot.enemy <= 0 || snapshot.player <= 0) return;

  switch (snapshot.enemyImage) {
    case "/art/bestiary/root.webp": return "sickle";
    case "/art/bestiary/wind.webp": return "claw";
    case "/art/bestiary/sluice.webp": return "anchor";
    case "/art/bestiary/pearl.webp": return "surge";
    case "/art/bestiary/bronze.webp":
    case "/art/bestiary/bell.webp": return "array";
    case "/art/bestiary/blade.webp": return "rival";
    case "/art/bestiary/echo.webp": return "beast";
  }
  switch (snapshot.id) {
    case "qi-0-3-spring-python": return "beast";
    case "qi-1-3-platform-guardian": return "stone";
    case "lizhao-inner": return "venom";
    case "sea-2": return "surge";
    case "lizhao-han":
    case "qi-narrative-branch": return "rival";
    case "rank5": return "array";
  }
  if (snapshot.id === "well") return "stone";
});
</script>

<template>
  <div v-if="kind" :data-boss-tell="kind" :data-stage="beat?.phase ?? 'ready'" aria-hidden="true">
    <svg viewBox="-180 -160 360 320" preserveAspectRatio="none">
      <g class="foot">
        <path d="M-147 120Q-129 93-31 96Q-242 123-26 145Q-147 141-147 120 M-3 141Q172 124 60 98Q219 121-3 141" />
        <path d="M-165 115Q-148 143-72 146Q-161 144-165 115 M40 149Q136 137 167 108Q151 139 40 149" />
      </g>
      <g class="crest">
        <template v-if="kind === 'stone'">
          <path class="ink" d="M-153 48L-146-64 -70-131 60-135 151-71 145 51 83 100 124 44 126-57 57-111 -61-109 -129-52 -126 39 -92 99Z" />
          <path d="M-144 29L-141-62 -70-125 -18-122 -67-120 -137-59Z M18-123L66-128 142-64 143 48 138-61 65-122Z"/>
          <g class="dust">
            <path d="M-170-51l12-18 15-4-8 22-13 6Z M-101-95l-4-12 16-15 2 13Z M86-116l13-12 22 24-12 5Z M149-17l8-22 11 15-9 18Z M-158 58l10-16 13 8-5 20Z M125 78l13-21 10 11-6 7Z" />
            <path class="light" d="M-170-51l12-18 15-4-13 7Z M86-116l13-12 22 24-21-18Z M149-17l8-22 11 15-10-8Z M-158 58l10-16 13 8-12-3Z"/>
          </g>
          <path class="light" d="M-129-25V-55L-59-112H-23V-104H-49V-107H-28V-109H-58L-126-54Z M129-25V-55L59-112H23V-104H49V-107H28V-109H58L126-54Z M-14-122L0-143 14-122 0-99Z"/>
        </template>
        <template v-else-if="kind === 'sickle'">
          <path v-for="side in [-1, 1]" :key="side" :transform="`scale(${side} 1)`"
            d="M-151 100Q-186 -105 94 -116Q-147 -61 -151 100L-130 58Z" />
        </template>
        <template v-else-if="kind === 'claw'">
          <path v-for="i in 3" :key="i" :transform="`translate(${i*23-46} 0)`"
            d="M98 -114Q-131 -54 -133 85Q-102 -44 98 -114Z" />
        </template>
        <template v-else-if="kind === 'anchor'">
          <g fill="none" stroke="currentColor" stroke-width="4" transform="rotate(-34)">
            <ellipse v-for="i in 9" :key="i" :cx="(i-5)*27" cy="-105" :rx="18" :ry="i%2 ? 8 : 3" />
          </g>
          <path d="M-157 4L-108 38L-136 38Q-49 159 141 30Q-18 188 -153 49L-165 74Z" />
        </template>
        <template v-else-if="kind === 'surge' || kind === 'venom'">
          <g v-for="side in [-1, 1]" :key="side" :transform="`scale(${side} 1)`">
            <path d="M-62 110Q-190 59 -150 -41Q-134 -97 -85 -66Q-136 -69 -132 -21L-109 -35Q-156 20 -62 110Z"/>
            <circle v-for="i in 4" :key="i" class="dust" :r="7-i" :cx="-153 + i*i*4" :cy="-40-i*17" />
          </g>
        </template>
        <template v-else-if="kind === 'beast'">
          <path class="ink" d="M-105 89Q-198 25-138-63Q-146-36-126-32Q-152-19-158 3Q-121-34-91-18Q-143-10-113 38Q-123 20-134 23Q-135 53-105 89 M74 105Q135 41 124-8Q150 9 144 39Q178 3 149-59Q216 36 74 105"/>
          <path d="M-143-83Q-179-30-149-22Q-171-21-167 12Q-143-21-116-21Q-162-1-112 70Q-214 11-143-83 M155-73Q206 31 95 86Q187 33 155-73 M130-61Q156-14 139 38Q146-18 130-61"/>
          <path class="light" d="M-164 14Q-144-25-100-20Q-138-16-147 8Q-136-4-120-5Q-152 6-140 35Q-155 12-143 1Z M161-36Q181 40 94 88Q179 30 161-36"/>
          <path class="dust" d="M-133-46Q-128-84-112-77T-133-46 M-111-33Q-101-57-89-51T-111-33 M161-58Q132-80 142-91T161-58 M141 3Q103-24 113-33T141 3"/>
        </template>
        <template v-else-if="kind === 'array'">
          <circle class="ink" r="127" fill="none" stroke="currentColor" stroke-width="15" stroke-dasharray="86 14"/>
          <circle r="132" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="95 9"/>
          <g class="dust">
            <path v-for="n in 8" :key="n" :transform="`rotate(${45*n})`" d="M-25-118H25L11-115H-11Z M0-109L-8-126 0-146 8-126Z"/>
            <path class="light" d="M-124-6L-100-66 -67-77 -39-110 11-97 52-110 90-91 51-107 12-93 -38-106 -65-74 -98-64Z"/>
          </g>
        </template>
        <template v-else>
          <path class="ink" d="M-155 85Q-181-131 166-146Q-115-98-155 85" />
          <path d="M-164 77Q-150-131 151-146Q-134-114-164 77 M-109-21Q-29-142 174-119Q-5-119-109-21 M164-91Q147 16 78 70Q146-11 164-91"/>
          <path class="light dust" d="M-135 11Q-74-123 162-132Q-57-109-135 11 M-69-39L125-140 53-105Z M157-36L132 23 135 24Z"/>
        </template>
      </g>
    </svg>
  </div>
</template>

<style scoped>
[data-boss-tell] {
  --glow: #ea6837;
  position: absolute;
  pointer-events: none;
  z-index: -1;
  left: 68%;
  top: 49%;
  translate: -50% -50%;
  width: 31%;
  height: 55%;
  color: #ffbd73;
  background: radial-gradient(ellipse, #251009a6 17%, color-mix(in srgb, var(--glow) 43%, transparent) 43%, transparent 70%);
}
@media (max-width: 900px) {
  [data-boss-tell] { left: 72.5%; top: 44%; width: 44%; height: 40%; }
}
@supports (left: anchor(--foe center)) {
  [data-boss-tell] {
    left: anchor(--foe center);
    top: anchor(--foe center);
    width: min(anchor-size(--foe width) * 1.55, anchor-size(--foe height) * 1.65);
    height: calc(anchor-size(--foe height) * 1.14);
  }
}
[data-boss-tell="venom"] { --glow: #822cb1; color: #edc2ff; }
[data-boss-tell="sickle"] { --glow: #a13d1a; color: #ffb65d; }
[data-boss-tell="claw"] { --glow: #ca8520; color: #fff6bc; }
[data-boss-tell="anchor"] { --glow: #418492; color: #ffe5a7; }
[data-boss-tell="surge"],
[data-boss-tell="beast"] { --glow: #00aaaf; color: #7eeae5; }
[data-boss-tell="array"] { --glow: #83c297; color: #f9dd8c; }
[data-boss-tell="rival"] { --glow: #db563a; color: #ffab84; }
svg { width: 100%; height: 100%; overflow: visible; fill: currentColor; filter: drop-shadow(0 0 4px var(--glow)); }
.light { fill: #fffbd9; }
.ink { color: var(--glow); opacity: .6; }
.crest { transform-origin: center; }
.foot { transform-origin: 50% 88%; }
[data-stage="ready"] { opacity: .82; }
@media (prefers-reduced-motion:no-preference) {
  [data-stage="ready"] .dust { animation: rise calc(720ms * var(--duel-scale, 1)) ease-out both; }
  [data-stage="approach"] .crest { animation: gather var(--beat-time) ease-out both; }
  [data-stage="approach"] .foot { animation: draw-in var(--beat-time) ease-in both; }
  [data-stage="strike"] .crest { animation: press var(--beat-time) ease-in both; }
  [data-stage="strike"] .foot { animation: release var(--beat-time) ease-out both; }
  @keyframes rise { from { translate: 0 14%; opacity: 0; } }
  @keyframes gather { to { translate: 0 -8%; scale: .83 1.04; } }
  @keyframes draw-in { to { scale: .66 1.3; } }
  @keyframes press {
    from { translate: 0 -8%; scale: .83 1.04; }
    74% { translate: -17% 12%; scale: 1 .8; }
    to { translate: -29% 31%; scale: 1.18 .44; opacity: 0; }
  }
  @keyframes release {
    from { scale: .66 1.3; }
    38% { scale: .8; }
    to { scale: 1.45 1.1; opacity: 0; }
  }
}
</style>

<style>
:is(.narrative-stage,.escort-field):has(.duel-plan:not(.running)) [data-boss-tell] { display: none; }
</style>
