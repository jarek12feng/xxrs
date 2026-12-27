<script setup lang="ts">
import { petStation, type GuestMotion } from "./guest-poses";
import type { RivalCastData } from "../../combat/rivals";
import type { CombatBeat } from "./sequence";
defineProps<{ intent: RivalCastData; beat?: CombatBeat; motion?: GuestMotion; petSheet?: string }>();
</script>

<template>
  <div
    class="guest"
    aria-hidden="true"
    :data-tactic="intent.tactic"
    :data-phase="beat?.phase"
    :data-cut="motion?.cut || undefined"
    :style="{
      color: intent.style.color,
      '--start': petStation(intent),
      '--home': petStation(beat?.snapshot.rival),
    }"
  >
    <template v-if="intent.style.school === 'beast'">
      <span class="pet-path" :data-marten="motion?.animal">
        <i
          v-if="motion && petSheet"
          :style="{ backgroundImage: 'url(' + petSheet + ')', backgroundPosition: motion.petFrame }"
        />
        <img v-else class="spirit-marten" src="/art/guest-duel/marten.webp" alt="" />
      </span>
      <svg v-if="motion?.ward" class="pet-ward" viewBox="-50 -70 100 140">
        <path d="M28-63 Q-77-24-20 57 Q-63-18 28-63" fill="#d3ffda" />
        <path d="M10-61 Q-68-33-40 35 M-31-12 Q-9-35 14-26 L31 14 L4 46 L-23 33Z" stroke-dasharray="20 5" />
        <path d="M-19-2L-9 5L-17 15L-5 7L9 14L2 4L12-4L-1-1L-6-14L-9-1Z" fill="#fff6be" />
      </svg>
      <svg v-if="beat" class="command-circle" viewBox="-50 -50 100 100">
        <circle r="42" stroke-dasharray="33 4 4 3" />
        <circle r="38" />
        <path
          v-if="intent.invoke"
          d="M-22 17Q-14 12-14-5A14 14 0 0 1 14-5Q14 12 22 17Q0 21-22 17ZM-14 5Q0 8 14 5M0-19V-27M-4 20Q0 31 4 20"
        />
        <g v-else fill="currentColor">
          <path d="M-14 14Q0-15 14 14Q19 24 0 19Q-19 24-14 14Z" />
          <ellipse v-for="n in 3" :key="n" :cx="(n - 2) * 14" :cy="n === 2 ? -15 : -9" rx="4" ry="7" />
        </g>
        <path
          v-for="n in 4"
          :key="n"
          :transform="'rotate(' + 90 * n + ')'"
          d="M-6-38L0-48L6-38L0-33Z"
          fill="currentColor"
        />
      </svg>
      <svg
        v-if="beat && intent.tactic !== 'rest' && intent.tactic !== 'counter' && intent.tactic !== 'shelter'"
        class="gust"
        viewBox="0 0 300 120"
        preserveAspectRatio="none"
      >
        <path
          v-if="intent.tactic === 'build'"
          d="M245 48Q200 99 127 94Q45 96 109 56Q187 31 212 72Q184 111 89 89"
          stroke-dasharray="3 6 20 7"
        />
        <path v-else d="M210 29Q176 2 115 53T20 87" stroke-dasharray="3 6 20 7" />
        <path
          v-if="intent.tactic === 'finish'"
          d="M212 29Q124 -28 12 62Q131 -15 212 29M212 34Q113 2 16 80Q117 13 212 34"
          fill="#efffdc"
        />
        <path
          v-if="intent.tactic === 'probe' || intent.tactic === 'finish'"
          d="M53 58L11 104L45 60M61 65L21 112L53 67M70 72L32 119L62 74"
          fill="currentColor"
        />
      </svg>
    </template>
    <template v-else-if="beat">
      <svg class="blood-flame" viewBox="-50 -50 100 100">
        <path
          v-if="intent.invoke"
          d="M-23-29H23L20-22Q43 0 20 22L23 28H-23L-20 22Q-43 0-20-22ZM0-29V-42M-20-22H20M-20 22H20M-4 29L-7 46M0 29V48M4 29L7 46"
          stroke="#ffe094"
          stroke-width="2.6"
        />
        <path
          d="M0 19C-24 17-17-4-12-10Q-12 0-8-2C-4-5-12-15 1-24Q-2-16 10-5L12-12C24 4 14 19 0 19Z"
          fill="#c02438"
        />
        <path d="M0 18Q-12 14 0-5Q15 15 0 18Z" fill="#ffe4a2" />
      </svg>
      <svg
        v-if="intent.tactic !== 'rest'"
        class="blood-stream"
        viewBox="0 0 300 120"
        preserveAspectRatio="none"
      >
        <g v-if="intent.tactic === 'build'">
          <path d="M0 54C61 114 164-5 300 60M0 55Q67 10 136 61T300 60" stroke="#94102c" stroke-width="4" />
          <path
            v-if="beat.snapshot.enemy > 0"
            class="thread"
            d="M0 54C61 114 164-5 300 60M0 55Q67 10 136 61T300 60"
            stroke="#ffb7a5"
            stroke-dasharray="22 7 3 6"
          />
        </g>
        <g v-else>
          <path d="M206 40Q113-16 8 62Q67 26 139 36L112 24Q162 23 206 40" fill="#bc1838" />
          <path d="M206 40Q113 11 24 68Q108 28 156 39L141 32Z" fill="#ffc283" />
          <path
            v-if="intent.tactic === 'finish'"
            d="M206 40Q84 146 4 46Q75 105 136 78L113 94Q171 70 206 40Z"
            fill="#e2373a"
            stroke="#ffdd9d"
          />
        </g>
      </svg>
    </template>
    <svg v-if="motion?.cut && beat?.phase === 'impact'" class="shards" viewBox="-50 -50 100 100">
      <path
        v-for="i in 9"
        :key="i"
        :transform="'rotate(' + 40 * i + ')'"
        d="M0-12L5-31L1-40Z"
        fill="#fff4bd"
      />
    </svg>
  </div>
</template>

<style scoped>
.guest {
  position: absolute;
  inset: 0;
  pointer-events: none;
  --pet-x: 22%;
  --pet-y: 96%;
}
.guest svg {
  position: absolute;
  stroke: currentColor;
  stroke-width: 1.7;
  fill: none;
  filter: drop-shadow(0 1px 3px #182b24) drop-shadow(0 0 5px currentColor);
}
.pet-path {
  position: absolute;
  z-index: 1;
  left: var(--start);
  top: 96%;
  height: 41%;
  aspect-ratio: 544/416;
  translate: -50% -100%;
  filter: drop-shadow(0 4px 3px #14281cc9);
}
.pet-path i,
.spirit-marten {
  display: block;
  width: 100%;
  height: 100%;
  background-size: 300% 200%;
  background-repeat: no-repeat;
}
.guest .pet-ward {
  height: 82%;
  left: 60%;
  top: 12%;
  translate: -50% 0;
  z-index: 2;
  stroke: #abffd3;
  fill: #63ffe523;
}
[data-phase="return"] .pet-path {
  scale: -1 1;
}
[data-phase="strike"]:is([data-tactic="counter"], [data-tactic="shelter"]) .pet-path {
  scale: -1 1;
}
[data-phase="return"]:is([data-tactic="counter"], [data-tactic="rest"], [data-tactic="shelter"]) .pet-path {
  scale: 1;
}
[data-phase="return"] .pet-path {
  left: var(--home);
}

.command-circle,
.blood-flame,
.shards {
  left: 82%;
  top: 46%;
  height: 46%;
  translate: -50% -50%;
}
[data-phase] .command-circle {
  height: 29%;
  left: 70%;
  top: 26%;
}
[data-phase="approach"] .command-circle,
[data-tactic="build"] .command-circle {
  left: 87%;
  top: 19%;
}
[data-tactic="counter"] .command-circle,
[data-tactic="rest"] .command-circle {
  left: 68%;
  top: 55%;
  height: 24%;
}
[data-phase="approach"][data-tactic="finish"] .command-circle {
  left: 95%;
  height: 19%;
  top: 6%;
}
[data-phase] .blood-flame {
  left: 69%;
  top: 35%;
  height: 26%;
  mix-blend-mode: screen;
}
[data-phase="approach"] .blood-flame,
[data-tactic="rest"] .blood-flame {
  left: 98%;
  top: 32%;
  height: 20%;
}
[data-tactic="build"]:not([data-phase="approach"]) .blood-flame {
  left: 100%;
  top: 47%;
  height: 19%;
}
[data-phase="approach"][data-tactic="finish"] .blood-flame {
  left: 86%;
  top: 15%;
  height: 27%;
}
[data-phase="impact"][data-cut] .blood-flame {
  display: none;
}

.gust,
.blood-stream {
  inset: 5% 0 0;
  width: 100%;
  height: 84%;
  overflow: visible;
  transform-origin: 70% 32%;
}
[data-tactic="build"] .blood-stream {
  transform-origin: 100% 50%;
}
[data-phase="approach"] :is(.blood-stream, .gust),
[data-phase="return"] svg {
  opacity: 0;
}
[data-tactic="counter"],
[data-tactic="rest"] {
  --pet-x: 75%;
}
[data-tactic="build"],
[data-cut]:not([data-tactic="counter"]) {
  --pet-x: 45%;
}
[data-phase="impact"] .pet-path {
  left: var(--pet-x);
  top: var(--pet-y);
}
[data-cut][data-phase="impact"] :is(.blood-stream, .gust) {
  opacity: 0;
}
[data-cut][data-phase="impact"] :is(.thread, .command-circle) {
  display: none;
}
[data-tactic="rest"] .command-circle {
  opacity: 0.55;
}
[data-phase="impact"][data-tactic="finish"] .pet-path {
  filter: drop-shadow(0 0 6px #bcffb6) drop-shadow(0 4px 3px #14281cc9);
}
.shards {
  left: 50%;
}
@media (prefers-reduced-motion: no-preference) {
  [data-phase="approach"] :is(.blood-flame, .command-circle) {
    animation: kindle var(--beat-time) ease-out both;
  }
  [data-phase="strike"] .pet-path {
    animation: leap var(--beat-time) ease-out both;
  }
  [data-phase="return"] .pet-path {
    animation: retreat var(--beat-time) ease-in-out both;
  }
  [data-phase="strike"] :is(.gust, .blood-stream) {
    animation: span-field var(--beat-time) ease-out both;
  }
  [data-phase="impact"] .thread {
    animation: flow var(--beat-time) linear both;
  }
  [data-phase="impact"] svg {
    animation: fade-spell var(--beat-time) ease-in both;
  }
  [data-phase="impact"] .shards {
    animation: kindle var(--beat-time) ease-out both;
  }
}
@keyframes kindle {
  from {
    scale: 0.25;
    opacity: 0;
    rotate: -25deg;
  }
  to {
    scale: 1.15;
  }
}
@keyframes leap {
  0% {
    left: var(--start);
    top: 96%;
  }
  47% {
    top: var(--apex, 65%);
  }
  100% {
    left: var(--pet-x);
    top: var(--pet-y);
  }
}
@keyframes retreat {
  0% {
    left: var(--pet-x);
    top: var(--pet-y);
  }
  45% {
    top: 85%;
  }
  100% {
    left: var(--home);
    top: 96%;
  }
}
[data-tactic="counter"],
[data-tactic="build"],
[data-tactic="rest"] {
  --apex: 86%;
}
[data-tactic="finish"] {
  --apex: 57%;
}
@keyframes span-field {
  from {
    opacity: 0;
    scale: 0.04 0.24;
  }
  to {
    opacity: 1;
    scale: 1;
  }
}
@keyframes flow {
  to {
    stroke-dashoffset: -152;
  }
}
@keyframes fade-spell {
  to {
    opacity: 0;
  }
}
</style>
