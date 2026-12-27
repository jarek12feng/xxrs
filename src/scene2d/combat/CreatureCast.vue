<script setup lang="ts">
import { computed } from "vue";
import type { RivalCastData } from "../../combat/rivals";
import type { CombatBeat } from "./sequence";
const props = defineProps<{ intent: RivalCastData; beat: CombatBeat; cut: boolean }>();
const kind = computed(() => props.intent.style.school);
const local = computed(() => ["rest", "shelter"].includes(props.intent.tactic));
const siphon = computed(() => kind.value === "corpse" && props.intent.skill.interruptible);
const motion = computed(() => props.intent.style.motion);
</script>
<template>
  <div
    class="creature-cast"
    :data-kind="kind"
    :data-phase="beat.phase"
    :data-local="local || undefined"
    :data-cut="cut || undefined"
    :data-burst="intent.invoke || intent.tactic === 'finish' || undefined"
  >
    <svg v-if="local" class="shell" viewBox="-60 -60 120 120">
      <ellipse rx="43" ry="52" stroke-dasharray="36 6 5 6" fill="currentColor" fill-opacity=".09" />
      <path d="M-41 23 Q0 47 41 23 M-41 11 Q0 35 41 11 M-41 -1 Q0 23 41 -1" />
    </svg>
    <template v-else-if="kind === 'corpse'">
      <svg v-if="siphon" class="seal" viewBox="-18 -36 36 72">
        <path fill="#d9ac56" stroke="#ffe996" d="M-14 -32H14L11 32H-14Z" />
        <path
          stroke="#932a20"
          stroke-width="2"
          d="M-9 -25L0 -30L8 -24M0 -29L0 19L-6 12M-10 -16H9M-8 -11L7 -4L-8 6M-10 0L9 10L-4 25M-8 19H7"
        />
      </svg>
      <svg v-if="siphon" class="threads" viewBox="0 0 300 100" preserveAspectRatio="none">
        <path v-for="n in 3" :key="n" :d="'M0 47 Q64 ' + (n * 46 - 36) + ' 145 50 T286 44'" />
        <path v-if="cut && beat.phase === 'impact'" stroke="#fff1b0" stroke-width="5" d="M100 98L164 3" />
      </svg>
    </template>
    <svg v-else-if="kind === 'construct'" class="hub" viewBox="-60 -60 120 120">
      <g class="gear">
        <circle r="47" stroke-width="3" stroke-dasharray="17 3 3 2" />
        <path
          v-for="i in 8"
          :key="i"
          :transform="'rotate(' + i * 45 + ')'"
          d="M-8 -39H8 M-7 -34H-1 M1 -34H7 M-4 -29H4"
        />
      </g>
      <path fill="#66281e" fill-opacity=".65" d="M0 -26L26 0L0 26L-26 0Z" />
      <path stroke="#ffefbf" d="M-12 -5H12M0 -14V15L-6 10M-12 5H12" />
    </svg>
    <svg v-if="!local && !siphon" class="blow" viewBox="-60 -60 120 120">
      <g v-if="kind === 'construct'">
        <path
          v-for="n in 3"
          :key="n"
          :transform="'translate(' + (n * 14 - 32) + ' 0)'"
          d="M8 -38L-14 -22V22L8 38L-6 20V-20Z"
          fill="currentColor"
        />
        <path v-if="motion === 'wood'" d="M-8 18Q-46 -9 -40 -41 Q-35 -8 -4 1 M0 1Q42 7 52 33" />
      </g>
      <g v-else-if="motion === 'coil' || motion === 'surge'">
        <path
          v-for="n in 3"
          :key="n"
          :transform="'rotate(' + n * 120 + ')'"
          d="M-40 -19C-16 -58 42 -29 30 9 Q19 -21 -6 -12 Q20 -30 -40 -19Z"
          fill="currentColor"
          fill-opacity=".68"
        />
      </g>
      <g v-else-if="motion === 'venom'">
        <circle
          v-for="n in 9"
          :key="n"
          :r="4 + (n % 4)"
          :transform="'rotate(' + n * 43 + ') translate(0 ' + (18 + (n % 3) * 10) + ')'"
          fill="currentColor"
          fill-opacity=".45"
        />
      </g>
      <path
        v-else-if="motion === 'horn'"
        stroke-width="4"
        d="M0 42Q-16 31 -25 14L-31 -40M-23 14L-44 -11V-31M-28 -8L-12 -23V-38M0 42Q16 31 25 14L31 -40M23 14L44 -11V-31M28 -8L12 -23V-38"
      />
      <g v-else>
        <path
          v-for="n in 3"
          :key="n"
          :transform="'translate(' + (n - 2) * 14 + ' 0)'"
          d="M30 -46 Q-12 -5 -25 46 Q-18 -4 30 -46Z"
          fill="currentColor"
        />
      </g>
    </svg>
  </div>
</template>
<style scoped>
.creature-cast {
  position: absolute;
  inset: 0;
  filter: drop-shadow(0 0 3px #152829) drop-shadow(0 0 6px currentColor);
}
svg {
  position: absolute;
  left: 90%;
  top: 46%;
  height: 52%;
  aspect-ratio: 1;
  translate: -50% -50%;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  overflow: visible;
  stroke-linecap: round;
}
.shell {
  height: 105%;
  left: 100%;
  top: 50%;
}
.seal {
  left: 56%;
  height: 22%;
  aspect-ratio: 0.5;
  top: 21%;
  rotate: -8deg;
}
.threads {
  width: 100%;
  height: 50%;
  left: 50%;
  stroke-width: 2.5;
  stroke-dasharray: 35 5 4 5;
}
.blow {
  left: 6%;
  height: 55%;
}
[data-kind="corpse"] .blow {
  --cast-from: 53%;
  --cast-mid: 28%;
}
[data-kind="wild"] .blow {
  --cast-mid: 48%;
}
[data-burst] .blow {
  height: 74%;
}
[data-phase="approach"] .blow {
  left: var(--cast-from, 80%);
  scale: 0.48;
}
[data-phase="approach"] .threads {
  clip-path: inset(0 0 0 76%);
}
[data-phase="return"] {
  opacity: 0;
}
[data-cut][data-phase="impact"] .threads {
  stroke-dasharray: 8 12;
}
@media (prefers-reduced-motion: no-preference) {
  .gear {
    animation: rotate 1.4s steps(12) infinite;
    transform-box: fill-box;
    transform-origin: center;
  }
  [data-phase="strike"] .blow {
    animation: launch var(--beat-time) ease-in both;
  }
  [data-phase="strike"] .threads {
    animation: bind var(--beat-time) ease-out both;
  }
  [data-phase="impact"] .blow,
  [data-cut][data-phase="impact"] .threads {
    animation: burst var(--beat-time) ease-out both;
  }
  [data-phase="impact"]:not([data-cut]) .threads {
    animation: drain var(--beat-time) linear both;
  }
  [data-phase="impact"] .shell {
    animation: breathe var(--beat-time) ease-out both;
  }
  @keyframes rotate {
    to {
      rotate: 360deg;
    }
  }
  @keyframes launch {
    from {
      left: var(--cast-from, 80%);
      scale: 0.48;
    }
    60% {
      top: var(--cast-mid, 35%);
    }
  }
  @keyframes burst {
    to {
      scale: 1.48;
      opacity: 0;
    }
  }
  @keyframes bind {
    from {
      clip-path: inset(0 0 0 76%);
    }
    to {
      clip-path: inset(0);
    }
  }
  @keyframes drain {
    to {
      stroke-dashoffset: -147;
    }
  }
  @keyframes breathe {
    from {
      scale: 0.64;
      opacity: 0.3;
    }
  }
}
</style>
