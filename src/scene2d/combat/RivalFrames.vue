<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useCombatSheets } from "./use-combat-sheets";
import type { CombatPhase } from "./sequence";
import { dressedSheet, techniqueSheets, type rivalStance } from "./rival-poses";

const props = defineProps<{
  name: string;
  portrait?: string;
  release?: import("../../combat/technique-move").TechniqueForm["effect"];
  phase?: CombatPhase | "brief";
  duration?: number;
  turn?: number;
  stance?: ReturnType<typeof rivalStance>;
}>();
const base = computed(() => dressedSheet(props.name, props.portrait));
const forms = computed(() =>
  base.value ? techniqueSheets(base.value) : undefined,
);
const sheet = computed(() => forms.value?.[props.stance?.tell ?? "guard"]);
const multi = computed(() => !!props.stance);
const ready = useCombatSheets(
  () => !base.value ? [] : multi.value ? Object.values(forms.value!) : [base.value],
  (src, width, height) => {
    const size = src.startsWith("/art/realm-duels/") ? 2048 : 1792;
    return width === size && height === size / 2;
  },
);

// Freeze availability at wind-up. Decoding another sheet during a cut must
// neither swap its recovery nor start half a swing.
const playing = ref(false);
const recovery = ref("");
watch(
  [sheet, () => props.phase, () => props.turn],
  ([url, phase, turn], [prev, , last]) => {
    if (
      !phase ||
      url !== prev ||
      phase === "approach" ||
      phase === "brief" ||
      turn !== last
    ) {
      playing.value = !!phase && !!url && ready.value.has(url);
      const rest = props.stance?.broken
        ? forms.value?.strike
        : props.stance?.tell === "strike"
          ? base.value
          : url;
      recovery.value = rest && ready.value.has(rest) ? rest : "";
    }
  },
  { immediate: true },
);
const visible = computed(
  () =>
    sheet.value &&
    (props.phase
      ? playing.value
      : !!props.stance && ready.value.has(sheet.value)),
);
const contact = computed(
  () => props.phase === "impact" && props.stance?.broken,
);
</script>

<template>
  <span
    v-if="visible"
    :key="turn"
    aria-hidden="true"
    class="rival-frames"
    :data-swing="phase ?? 'ready'"
    :data-release="release"
    :data-form="stance?.title"
    :data-desperate="stance?.desperate || undefined"
    :data-feint="stance?.tell === 'discern' || undefined"
    :data-break="contact ? stance?.tell : undefined"
    :style="{
      '--swing-time': (duration ?? 450) + 'ms',
      '--recovery': 'url(' + (recovery || sheet) + ')',
    }"
  >
    <i
      :style="{ backgroundImage: 'url(' + sheet + ')' }"
      @animationend.self="phase === 'brief' && (playing = false)"
    />
    <svg v-if="contact" class="rival-parry" viewBox="-100 -100 200 200">
      <path
        v-if="stance?.tell === 'guard'"
        d="M-60 -93 Q40 0 -65 95 Q12 0 -60 -93 M-45 -78 Q26 0 -49 85 Q44 4 -45 -78"
      />
      <path
        v-else-if="stance?.tell === 'discern'"
        d="M-6 -5 L-90 -70 -33 -9 Z M18 -6 L85 -48 39 -6Z M-10 9 L-49 79 -3 24Z M20 6 L72 64 36 11Z"
      />
      <path
        v-else
        d="M-98 74 Q-29 38 96 -74 Q-12 42 -98 74 M-54 -41 L-4 -4 39 51 0 20Z"
      />
    </svg>
  </span>
</template>
<style>
/* The original image remains the accessible name, resting pose and fallback.
   Keep the plate wider than the original mark to let blades extend past it. */
.rival-frames {
  display: none;
}
@media (prefers-reduced-motion: no-preference) {
  /* Only replace the idle portrait. The same anchor also owns cast and hit SVGs. */
  :is(.combat-enemy, .duelist):has(> .rival-frames) > img {
    opacity: 0;
  }
  .rival-frames {
    display: block;
    position: absolute;
    inset: 0;
    container-type: size;
    pointer-events: none;
  }
  .rival-frames > i {
    position: absolute;
    bottom: 0;
    left: 50%;
    translate: -50% 0;
    height: min(100cqh, 156cqw);
    aspect-ratio: 2;
    background-size: 200% 200%;
    background-repeat: no-repeat;
    animation-duration: var(--swing-time);
    animation-timing-function: step-end;
    animation-fill-mode: both;
  }
  .rival-frames[data-swing="strike"] > i {
    animation-name: rival-step;
  }
  .rival-frames[data-swing="impact"] > i {
    animation-name: rival-contact;
  }
  .rival-frames[data-swing="return"] > i {
    animation-name: rival-recover;
    background-position: 100% 100%;
  }
  .rival-frames[data-swing="brief"] > i {
    animation-name: rival-four;
  }
  .rival-frames[data-feint]:is(
      [data-swing="ready"],
      [data-swing="approach"],
      [data-swing="strike"]
    )
    > i::before {
    content: "";
    position: absolute;
    inset: 0;
    background: inherit;
    opacity: 0.25;
    filter: sepia(0.5) hue-rotate(135deg) brightness(1.65);
    translate: 8% -1%;
    z-index: -1;
  }
  .rival-frames[data-desperate]:is(
      [data-swing="ready"],
      [data-swing="approach"],
      [data-swing="strike"]
    )::before {
    content: "";
    position: absolute;
    inset: 71% -6% -3%;
    border-radius: 50%;
    background: radial-gradient(
      ellipse closest-side,
      #ffbd6380,
      #d2422959 58%,
      transparent 100%
    );
    border-bottom: 2px solid #ffba78;
    box-shadow: 0 5px 14px -6px #ff5e36;
    animation: rival-embers 1.35s ease-in-out infinite alternate;
  }
  .rival-frames[data-break] > i {
    animation-name: rival-contact, rival-stagger;
    animation-timing-function: step-end, ease-out;
    transform-origin: 50% 93%;
  }
  .rival-parry {
    position: absolute;
    width: min(89%, 55cqh);
    top: 45%;
    left: 31%;
    translate: -50% -50%;
    fill: #fffbdc;
    color: #ffa144;
    filter: drop-shadow(0 0 4px currentColor) drop-shadow(0 0 8px currentColor);
    animation: deflect var(--swing-time) ease-out both;
  }
  [data-break="guard"] > .rival-parry {
    color: #64e3ee;
    left: 13%;
  }
  [data-break="discern"] > .rival-parry {
    color: #bda0ff;
  }
}
@keyframes rival-embers {
  to {
    opacity: 0.58;
    scale: 0.92 0.72;
  }
}
@keyframes deflect {
  from {
    scale: 0.2;
    opacity: 0;
  }
  29% {
    scale: 1;
    opacity: 1;
  }
  to {
    scale: 1.48;
    opacity: 0;
  }
}
@keyframes rival-stagger {
  15% {
    transform: translateX(-2%);
    filter: brightness(1.5);
  }
  55% {
    transform: translateX(6%) rotate(5deg);
  }
  to {
    transform: none;
  }
}
@keyframes rival-recover {
  from,
  to {
    background-image: var(--recovery);
  }
}
@keyframes rival-step {
  0% {
    background-position: 100% 0;
  }
  50%,
  100% {
    background-position: 0 100%;
  }
}
@keyframes rival-contact {
  0% {
    background-position: 0 100%;
  }
  47%,
  100% {
    background-image: var(--recovery);
    background-position: 100% 100%;
  }
}
@keyframes rival-four {
  0% {
    background-position: 0 0;
  }
  23% {
    background-position: 100% 0;
  }
  46% {
    background-position: 0 100%;
  }
  77%,
  100% {
    background-position: 100% 100%;
  }
}
</style>
