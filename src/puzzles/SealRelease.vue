<script setup lang="ts">
import { ref, watch } from "vue";
import type { Board } from "./model";
const props = defineProps<{
  step: number;
  board?: Board;
  cue: string | undefined;
}>();
const stamp = ref(0),
  broken = ref(false);
const kind = ref<NonNullable<Board["diagram"]>["kind"]>();
// Only animate an actual resolution. Restoring a saved scene has no previous board.
watch(
  () => [props.step, props.board] as const,
  ([step], [before, previous], onCleanup) => {
    if (step === before || !previous) return;
    if (!["failure", "minor-break", "vault-bronze"].includes(props.cue ?? ""))
      return;
    broken.value = props.cue === "failure";
    kind.value = previous.diagram?.kind;
    stamp.value = step;
    const id = setTimeout(() => (stamp.value = 0), 1040);
    onCleanup(() => {
      clearTimeout(id);
      stamp.value = 0;
    });
  },
);
</script>
<template>
  <svg
    v-if="stamp"
    :key="stamp"
    class="seal-break"
    :class="[kind, { broken, retry: !!board }]"
    viewBox="-110 -110 220 220"
    aria-hidden="true"
  >
    <g v-if="!broken" class="heart">
      <g v-if="kind === 'valves' || kind === 'water'">
        <path
          d="M0 -42C-4 -27 -23 -10 -23 3A23 23 0 0 0 23 3C23 -10 4 -27 0 -42Z"
          fill="#0c564fa3"
          stroke-width="2"
        />
        <path d="M-14 2Q-15 15 -3 17" stroke-width="3" />
        <ellipse cy="27" rx="40" ry="8" />
        <ellipse cy="27" rx="63" ry="14" stroke-dasharray="20 3 6 2" />
      </g>
      <g v-else-if="kind === 'rings'">
        <path
          d="M0 -55L7 -35L4 25L20 32L3 31L0 47L-3 31L-20 32L-4 25L-7 -35Z"
          fill="currentColor"
        />
        <circle r="32" stroke-dasharray="1 2 15 2" />
      </g>
      <g v-else>
        <path
          d="M0 -48L6 -6L48 0L6 6L0 48L-6 6L-48 0L-6 -6Z"
          fill="currentColor"
        />
        <path d="M-18 -18L18 18M-18 18L18 -18" />
      </g>
    </g>
    <g class="sparks">
      <g v-for="n in 12" :key="n" :transform="'rotate(' + n * 30 + ')'">
        <path
          class="spark"
          :d="n % 2 ? 'M0 52L0 57' : 'M0 46L0 62'"
          stroke-width="2"
        />
      </g>
    </g>
    <g
      v-for="side in [-1, 1]"
      :key="side"
      :style="{ '--side': side }"
      class="leaf"
    >
      <g :transform="'scale(' + side + ' 1)'">
        <path d="M0 -64 A64 64 0 0 1 0 64 M0 -49 A49 49 0 0 1 0 49" />
        <path
          d="M0 -56 A56 56 0 0 1 0 56"
          stroke-dasharray="6 3 12 2"
          stroke-width="4"
        />
        <path
          v-for="i in 4"
          :key="i"
          :transform="'rotate(' + (45 * i - 22.5) + ')'"
          d="M-15 -48H15L8 -40H-8ZM-4 -75H4M-7 -80H7M-12 -85H12"
        />
        <path
          d="M7 -33H22V-23H12V-12H32V11H21V0H11V23H21V32H7"
          stroke-width="3"
        />
      </g>
      <path
        d="M0 -64L-6 -36L5 -20L-3 -9L5 7L-4 18L2 29L0 64"
        stroke-width="2"
      />
    </g>
  </svg>
</template>
<style scoped>
.seal-break {
  /* The landscape remounts between seals. Stay in its grid cell across that change. */
  grid-area: 2 / 1 / 3 / 2;
  position: absolute;
  pointer-events: none;
  width: min(34vh, 28%);
  left: 50%;
  top: 39%;
  translate: -50% -50%;
  z-index: 3;
  fill: none;
  stroke: #ffe098;
  color: #fff1af;
  filter: drop-shadow(0 0 4px #ffe08f);
  overflow: visible;
}
.leaf {
  animation: part 0.84s ease-out both;
}
.heart {
  animation: core 1s ease-out both;
}
.seal-break:is(.valves, .water) .heart {
  stroke: #a7ffeb;
}
.seal-break.rings .heart {
  color: #e6fdff;
  stroke: #d2feff;
}
.spark {
  animation: split 0.59s 0.2s ease-out both;
}
.broken .spark {
  animation: split 0.37s 0.18s reverse both;
}
.seal-break.retry {
  left: 6%;
  top: 45%;
  width: 7%;
}
.seal-break:has(+ .view-field .sign) {
  top: 30%;
  width: min(17vh, 15%);
}
@keyframes core {
  0%,
  22% {
    opacity: 0;
    transform: scale(0.48);
  }
  48%,
  70% {
    opacity: 1;
    transform: scale(1);
  }
  100% {
    opacity: 0;
    transform: translateY(-20px) scale(0.75);
  }
}
@keyframes split {
  0% {
    opacity: 0;
    transform: translateY(0);
  }
  25% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(48px);
  }
}
.seal-break:not(.broken):has(+ .view-field .hero-body.solo) {
  left: 25%;
  width: min(25vh, 18%);
}
.broken {
  top: 69%;
  width: min(15vh, 14%);
  stroke: #ff9b6c;
  filter: drop-shadow(0 0 3px #b84113);
}
.broken .leaf {
  animation: rebound 0.63s ease-out both;
}
@keyframes part {
  from {
    opacity: 0;
    scale: 0.72;
  }
  25% {
    opacity: 1;
    translate: 0;
    scale: 1;
  }
  to {
    translate: calc(var(--side) * 65%) 0;
    rotate: calc(var(--side) * 14deg);
    opacity: 0;
  }
}
@keyframes rebound {
  from {
    translate: calc(var(--side) * 32%) 0;
    opacity: 0;
  }
  33% {
    translate: 0;
    opacity: 1;
  }
  45% {
    translate: 0 -6%;
  }
  to {
    translate: 0 5%;
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .seal-break {
    display: none;
  }
}
</style>
