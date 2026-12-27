<script setup lang="ts">
import { inject, useId, watch } from "vue";
import type { DuelImpact } from "../combat/duel";
import type { CombatPhase } from "../scene2d/combat/sequence";
import { styleSoundKey } from "../scene2d/combat/style-sound";

const props = defineProps<{ impact: DuelImpact; phase: CombatPhase }>();
const sounds = inject(styleSoundKey, null);
const glaze = useId();
const effects = {
  ward: ["钟影护身", "vault-bronze"],
  heal: ["丹瓶回气", "water-drop"],
  break: ["打断", "breath-cut"],
  burst: ["剑气归一", "blade-ring"],
  charge: ["蓄剑", "breath-draw"],
  recover: ["回灵", "water-drop"],
} as const;
watch(
  () => props.phase === "impact" || props.phase === "return",
  (landed, _, onCleanup) => {
    if (!landed || !sounds) return;
    const cue = effects[props.impact][1];
    sounds.play(cue, "rival");
    onCleanup(() => sounds.stop("rival"));
  },
  { immediate: true },
);
</script>
<template>
  <span
    class="duel-cast"
    :data-form-kind="impact"
    :data-stage="phase"
    :data-duel-impact="phase === 'impact' || phase === 'return' ? impact : undefined"
    aria-hidden="true"
  >
    <svg
      v-if="impact === 'ward'"
      class="guard-bell"
      viewBox="-66 -12 132 132"
      fill="none"
      stroke="currentColor"
      stroke-width=".85"
    >
      <defs>
        <linearGradient :id="glaze">
          <stop stop-color="#ffed96" stop-opacity=".72" />
          <stop offset=".15" stop-color="#ffb130" stop-opacity=".21" />
          <stop offset=".48" stop-color="#ffdb80" stop-opacity=".04" />
          <stop offset=".81" stop-color="#ff9d25" stop-opacity=".15" />
          <stop offset="1" stop-color="#ffe890" stop-opacity=".65" />
        </linearGradient>
      </defs>
      <ellipse cy="105" rx="56" ry="7" stroke="#ffdd77" opacity=".55" />
      <path
        d="M-6 0 V-4 A6 6 0 0 1 6 -4 V0 M-12 1 Q-15 -5 -8 -4 L-6 -3 M12 1 Q15 -5 8 -4 L6 -3 M-10 -1H10"
        stroke-width="1.35"
      />
      <path
        d="M-56 105 C-42 87 -48 45 -43 26 Q-40 1 0 0 Q40 1 43 26 C48 45 42 87 56 105 Q0 117 -56 105Z"
        :fill="'url(#' + glaze + ')'"
        stroke="#fff3ac"
        stroke-width="1.5"
      />
      <g v-for="side in [-1, 1]" :key="side" :transform="'scale(' + side + ' 1)'">
        <path
          d="M0 3 Q35 3 39 26 C43 56 38 83 49 102 M0 5 Q27 4 32 17 M0 7 Q21 7 23 13 M0 94 Q26 94 47 91 M0 98 Q26 98 48 95 M0 106 Q33 106 54 102"
        />
        <path
          d="M30 19 L37 26 31 34 25 27Z M31 24 L33 27 31 29 29 27Z M37 36 V77 L34 83 31 77 V36"
          opacity=".8"
        />
        <path
          v-for="i in 5"
          :key="i"
          :transform="'translate(' + 8 * i + ' ' + (102 - i * i * 0.12) + ')'"
          d="M-3 0L0 -2 3 0 0 2Z"
        />
      </g>
      <g
        class="bell-contact"
        v-if="phase === 'impact'"
        transform="translate(-45 53)"
        fill="#fff9c9"
        stroke="none"
      >
        <path d="M-41 32 Q-9 24 0 0 Q-9 35 -41 32 M-28 15 Q-9 13 0 0 Q-9 18 -28 15" />
        <path d="M0 -26L2 -3 15 -10 4 0 16 6 3 4 0 24 -3 4 -24 0 -3 -3 -13 -14Z" />
        <path d="M-3 -40 Q-10 0 -4 36" fill="none" stroke="#fffbe1" stroke-width="1.7" />
      </g>
    </svg>
    <svg v-else viewBox="-60 -60 120 120" fill="none" stroke="currentColor" stroke-width="1.6">
      <g v-if="impact === 'heal' || impact === 'recover'">
        <path
          v-if="impact === 'heal'"
          fill="#234a40"
          d="M-7 -20H7V-11C7 -5 18 -4 15 13Q13 20 0 20Q-13 20 -15 13C-18 -4 -7 -5 -7 -11ZM-9 -16H9"
        />
        <path
          v-for="n in 3"
          :key="n"
          :transform="'rotate(' + 120 * n + ')'"
          d="M-39 20Q-50 -27 0 -42Q-40 -27 -39 20Z"
          fill="currentColor"
        />
      </g>
      <g v-else-if="impact === 'break'" fill="currentColor">
        <path v-for="n in 8" :key="n" :transform="'rotate(' + 45 * n + ')'" d="M0 -14L-3 -31L5 -52Z" />
      </g>
      <g v-else fill="currentColor">
        <path
          v-for="n in 3"
          :key="n"
          :transform="'rotate(' + (n - 2) * 19 + ')'"
          d="M-55 0L-40 -3H22V3H-40Z M22 -8H24V8H22Z M24 0H38"
        />
      </g>
    </svg>
    <b v-if="phase === 'impact' || phase === 'return'">{{ effects[impact][0] }}</b>
  </span>
</template>
<style scoped>
.duel-cast {
  position: absolute;
  z-index: 2;
  pointer-events: none;
  left: 9%;
  top: 55%;
  width: clamp(64px, 62%, 154px);
  aspect-ratio: 1;
  translate: -50% -50%;
  color: #c7edff;
  filter: drop-shadow(0 1px 3px #12252a);
}
.duel-cast svg {
  display: block;
  width: 100%;
  filter: drop-shadow(0 0 5px currentColor);
}
.duel-cast b {
  position: absolute;
  top: calc(50% + var(--cast-label, 14vh));
  left: 50%;
  translate: -50% 0;
  white-space: nowrap;
  font: 700 clamp(14px, 1.3vw, 21px)/1.4 serif;
  text-shadow:
    0 0 4px #101d1c,
    0 1px 2px #101d1c;
  background: #10231fe6;
  border-block: 1px solid currentColor;
  padding: 2px 12px;
}
@media (max-width: 900px) {
  .duel-cast {
    --cast-label: min(4vh, 30px);
  }
}
[data-form-kind="ward"] {
  color: #ffe199;
  inset: 0;
  width: auto;
  aspect-ratio: auto;
  translate: none;
  container-type: size;
  filter: none;
}
.duel-cast .guard-bell {
  position: absolute;
  left: 44%;
  scale: 1.19 1;
  bottom: 0;
  width: min(120cqh, 187cqw);
  translate: -50% 7%;
  transform-origin: 50% 90%;
  overflow: visible;
  filter: drop-shadow(0 0 2px #ffb31a) drop-shadow(0 0 6px #ffa31d70);
}
[data-form-kind="ward"] b {
  top: 112%;
}
@media (max-width: 900px) {
  [data-form-kind="ward"] b {
    top: 70%;
    left: 8%;
  }
}
[data-form-kind="break"] {
  color: #ffcf98;
}
[data-form-kind="heal"],
[data-form-kind="recover"] {
  color: #99ffd0;
  left: 73%;
  width: clamp(56px, 44%, 112px);
}
[data-stage="approach"],
[data-form-kind="break"][data-stage="strike"] {
  visibility: hidden;
}
@media (prefers-reduced-motion: no-preference) {
  [data-stage="strike"] svg {
    animation: gather var(--beat-time) ease-out both;
  }
  [data-stage="impact"] svg {
    animation: open-mark var(--beat-time) ease-out both;
  }
  [data-stage="impact"][data-form-kind="burst"] svg {
    animation: launch var(--beat-time) ease-out both;
  }
  [data-stage="impact"]:is([data-form-kind="heal"], [data-form-kind="recover"]) svg {
    animation: restore var(--beat-time) ease-in both;
  }
  [data-stage="return"] svg {
    opacity: 0;
  }
  [data-stage="return"] b {
    animation: fade-mark var(--beat-time) ease-in both;
  }
  [data-stage="strike"] .guard-bell {
    animation: bell-descend var(--beat-time) ease-out both;
  }
  [data-stage="impact"] .guard-bell {
    animation: bell-ring var(--beat-time) ease-out both;
  }
  .bell-contact {
    animation: bell-flash var(--beat-time) ease-out both;
  }
  [data-stage="return"] .guard-bell {
    animation: bell-dissolve var(--beat-time) ease-in both;
  }
}
@keyframes bell-descend {
  from {
    opacity: 0;
    transform: translateY(-8%);
  }
  70%,
  to {
    opacity: 1;
    transform: none;
  }
}
@keyframes bell-ring {
  0%,
  40%,
  100% {
    transform: none;
  }
  12% {
    transform: skewX(-1.6deg) scale(1.025, 1);
  }
  24% {
    transform: skewX(1deg);
  }
}
@keyframes bell-flash {
  0%,
  30% {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}
@keyframes bell-dissolve {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
    transform: translateY(-4%);
  }
}
@keyframes gather {
  from {
    opacity: 0;
    scale: 0.35;
  }
  to {
    opacity: 1;
    scale: 0.85;
  }
}
@keyframes open-mark {
  from {
    scale: 0.85;
  }
  to {
    scale: 1.38;
    opacity: 0;
  }
}
@keyframes launch {
  from {
    translate: 0 0;
  }
  to {
    translate: -120% 0;
    opacity: 0;
  }
}
@keyframes restore {
  from {
    scale: 1;
  }
  to {
    translate: -42% -12%;
    scale: 0.42;
    opacity: 0;
  }
}
@keyframes fade-mark {
  to {
    translate: -50% -25%;
    opacity: 0;
  }
}
</style>
