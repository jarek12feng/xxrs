<script setup lang="ts">
import { computed, inject, watch } from "vue";
import { isManualRelease } from "../../combat/technique-move";
import type { RivalCastData } from "../../combat/rivals";
import type { GuestMotion } from "./guest-poses";
import CreatureCast from "./CreatureCast.vue";
import GuestCast from "./GuestCast.vue";
import type { CombatBeat } from "./sequence";
import { styleSoundKey } from "./style-sound";
const props = defineProps<{
  guest?: GuestMotion;
  petSheet?: string;
  intent: RivalCastData;
  beat: CombatBeat;
  basic: boolean;
  close: boolean;
}>();
const sound = inject(styleSoundKey, null);
const broken = computed(
  () =>
    (props.intent.style.school === "array" || props.intent.style.school==="corpse") &&
    props.intent.skill.interruptible &&
    (props.beat.snapshot.artMove ?? props.beat.snapshot.effect) === props.beat.incomingTell,
);
const manualBreak = computed(() => {
  const effect = props.intent.cast?.effect;
  const { snapshot, incomingTell } = props.beat;
  if (!isManualRelease(effect) || !props.intent.skill.interruptible ||
      !(snapshot.answered ?? (snapshot.artMove ?? snapshot.effect) === incomingTell)) return "";
  switch (effect) {
    case "bloom": return "藤脉已断";
    case "shell": return "罡气已破";
    case "lantern": return "灯影已散";
    case "pollen": return "药针已断";
    case "unite": return "双锋已分";
    case "twins": return "双流已散";
    case "divide": return "剑路已偏";
    case "vein": return "续脉已断";
    case "orbit": return "潮劲已卸";
    case "frost": return "霜影已破";
    case "axis": return "墨线已断";
    case "lotus": return "露莲已散";
    default: return "掌势已破";
  }
});
const feedback = computed(() => {
  if (props.guest?.feedback) return props.guest.feedback;
  if (props.beat.phase !== "impact") return "";
  return manualBreak.value || (broken.value ? (props.intent.style.school === "corpse" ? "阴丝已断" : "阵眼已破") : "");
});
const cue = {
  wild:"blade-pass",construct:"vault-bronze",corpse:"breath-cut",
  blade: "blade-ring",
  body: "vault-bronze",
  spirit: "breath-cut",
  spell: "water-drop",
  array: "breath-draw",
  renew: "spring-return",
  blood: "breath-cut",
  beast: "blade-pass",
} as const;
watch(
  () =>
    props.beat.phase === "approach" &&
    props.intent.style.school === "beast" &&
    props.intent.tactic !== "rest",
  (active, _, cleanup) => {
    if (!active || !sound) return;
    sound.play("bell-ward", "rival");
    cleanup(() => sound.stop("rival"));
  },
  { immediate: true },
);
watch(
  () => props.beat.phase === "impact" || props.beat.phase === "return",
  (active, _, cleanup) => {
    if (!active || !sound) return;
    const soundCue =
      broken.value || manualBreak.value || props.guest?.cut
        ? "breath-cut"
        : props.intent.cast?.effect === "lantern" ? "mirror-ray"
        : props.guest?.ward
          ? "vault-bronze"
          : props.guest && props.intent.tactic === "rest"
            ? "breath-draw"
            : props.intent.style.school === "blood" && props.intent.tactic === "build"
              ? "breath-draw"
              : cue[props.intent.style.school];
    sound.play(soundCue, "rival");
    cleanup(() => sound.stop("rival"));
  },
  { immediate: true },
);
const local = computed(() => ["rest", "shelter"].includes(props.intent.tactic));
const strong = computed(() => props.intent.invoke || ["finish", "desperate"].includes(props.intent.tactic));
const motion = computed(() => props.intent.style.motion);
const blades = computed(() =>
  motion.value === "pine" ? 5 : motion.value === "twin" ? 2 : motion.value === "frost" ? 3 : 1,
);
</script>
<template>
  <div
    class="cast-space rival-cast"
    aria-hidden="true"
    :data-release="isManualRelease(intent.cast?.effect) || undefined"
    :data-motion="motion"
    :data-temper="intent.temper"
    :data-broken="broken || undefined"
    :data-school="intent.style.school"
    :data-beat="beat.phase"
    :data-ward="guest?.ward || undefined"
    :data-melee="close || undefined"
    :data-local="local || undefined"
    :data-strong="strong || undefined"
    :style="{ '--hue': intent.style.color }"
  >
    <svg
      v-if="intent.temper && intent.invoke"
      class="treasure-seal"
      viewBox="-56 -56 112 112"
      fill="none"
      stroke="currentColor"
    >
      <circle r="49" stroke-dasharray="31 3 1 3" />
      <circle r="44" />
      <path
        v-for="i in 8"
        :key="i"
        :transform="'rotate(' + i * 45 + ')'"
        d="M-8 -39H8 M-7 -35H-2 M2 -35H7 M-6 -31H6"
      />
    </svg>
    <b :class="{ 'guest-result': feedback }">{{
      feedback || (intent.invoke ? intent.style.artifact.name + " · " : "") + intent.skill.name
    }}</b>
    <svg
      v-if="basic && !close"
      class="answer"
      viewBox="0 0 300 100"
      preserveAspectRatio="none"
      :data-response="beat.snapshot.effect"
    >
      <path
        v-if="beat.snapshot.effect === 'strike'"
        d="M-5 80 Q135 15 246 42 L219 36 290 48 216 54 241 48 Q132 26 -5 80Z"
      />
      <path
        v-else-if="beat.snapshot.effect === 'guard'"
        d="M8 3 Q66 48 8 97 Q46 48 8 3 M15 1 Q81 50 15 99 Q73 50 15 1"
      />
      <path v-else d="M0 43 Q79 -12 137 44 T294 28 Q204 107 137 46 T0 43" />
    </svg>
    <CreatureCast v-if="['wild','construct','corpse'].includes(intent.style.school)" :intent="intent" :beat="beat" :cut="!!broken" />
    <GuestCast v-else-if="guest" :motion="guest" :pet-sheet="petSheet" :intent="intent" :beat="beat" />
    <div v-else-if="!isManualRelease(intent.cast?.effect)" class="flight">
      <svg
        viewBox="-60 -60 120 120"
        fill="none"
        stroke="currentColor"
        stroke-width="1.55"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <g v-if="local && motion !== 'lotus' && motion !== 'pearl'">
          <ellipse rx="42" ry="56" fill="currentColor" fill-opacity=".1" />
          <ellipse rx="38" ry="52" stroke-dasharray="19 4 2 4" />
          <path d="M-40 7 Q0 29 40 7 M-40 -7 Q0 -29 40 -7" />
        </g>
        <g v-else-if="local || motion === 'lotus'" class="wheel">
          <path
            v-for="i in 8"
            :key="i"
            :transform="'rotate(' + i * 45 + ')'"
            d="M0 0 Q-23 -29 0 -51 Q23 -29 0 0 L0 -36"
            fill="currentColor"
            fill-opacity=".09"
          />
          <circle r="13" />
        </g>
        <g v-else-if="motion === 'swallow' || motion === 'cleave' || motion === 'crescent'">
          <path d="M18 -53 Q-65 6 34 54 Q-88 8 18 -53" fill="currentColor" />
          <path
            v-if="motion === 'swallow'"
            d="M-8 -14 Q3 2 41 -32 L20 0 43 17 Q10 3 -8 -14"
            fill="currentColor"
          />
          <circle v-if="motion === 'crescent'" cx="10" cy="4" r="21" />
          <path v-if="motion === 'cleave'" d="M5 -56 L-36 9 12 54" stroke-width="3" />
        </g>
        <g v-else-if="intent.style.school === 'blade'">
          <g v-for="i in blades" :key="i" :transform="'rotate(' + (i - (blades + 1) / 2) * 16 + ' 34 0)'">
            <path d="M-57 0 L-40 -3 20 -2 20 2 -40 3Z" fill="currentColor" fill-opacity=".7" />
            <path d="M16 -8 L23 0 16 8 M20 0 H39 L46 -3 52 0 46 3 39 0" />
          </g>
        </g>
        <g v-else-if="motion === 'mountain' || motion === 'tablet' || motion === 'stone'">
          <path
            d="M-28 -34 H28 V29 H-28Z M-23 -29 H23 V24 H-23Z M0 -21 V15 H-15 V-9 M0 15 H15 V-9 M-38 36 H38 M-25 42 H25"
          />
          <path
            v-if="motion === 'mountain'"
            d="M-15 -35 Q-18 -52 0 -47 Q18 -52 15 -35 M-46 9 L-36 -11 -30 1 M28 4 L39 -17 50 8"
          />
          <path v-if="motion === 'tablet'" d="M-28 -34 L0 -46 28 -34 M0 -36 L-6 -18 9 -8 -7 20 4 29" />
          <path
            v-if="motion === 'stone'"
            d="M-45 -18 V36 L-39 48 -33 36 V-18Z M33 -18 V36 L39 48 45 36 V-18Z"
          />
        </g>
        <g v-else-if="motion === 'gate' || motion === 'echo'">
          <circle
            v-for="i in 4"
            :key="i"
            :r="i * 12"
            :stroke-dasharray="i % 2 ? '4 3' : undefined"
            class="pulse"
            :style="{ animationDelay: -i * 60 + 'ms' }"
          />
          <path
            v-if="motion === 'gate'"
            d="M-32 33 V-30 H32 V33 M-16 -39 V39 M0 -52 V52 M16 -39 V39"
            stroke-width="3"
          />
          <path v-else d="M-48 0 Q0 -42 48 0 Q0 42 -48 0 M0 -31V31" />
        </g>
        <g v-else-if="motion === 'stars' || motion === 'ink'" class="wheel">
          <circle r="50" stroke-dasharray="22 4 3 4" />
          <circle r="44" />
          <path
            v-if="motion === 'stars'"
            d="M-33 -21 L-27 2 -10 14 12 12 28 24 37 4 20 -8 12 12"
            stroke-width="3"
            stroke-dasharray="1 4"
          />
          <path v-else d="M-28 -28 H28 V28 H-28Z M0 -40 L40 0 0 40 -40 0Z M-27 -6 H27 M-6 -27 V27" />
          <circle
            v-for="i in 7"
            :key="i"
            :transform="'rotate(' + i * 51.43 + ')'"
            cy="-44"
            r="3"
            fill="currentColor"
          />
        </g>
        <g v-else-if="motion === 'shuttle' || motion === 'ice'">
          <path
            v-for="i in motion === 'ice' ? 6 : 1"
            :key="i"
            :transform="'rotate(' + i * 60 + ')'"
            d="M0 0 L-9 -20 0 -54 9 -20Z M0 -54V0 M-16 -30 L0 -13 16 -30"
          />
        </g>
        <g v-else>
          <path
            v-for="i in 3"
            :key="i"
            :transform="'translate(0 ' + (i * 9 - 10) + ')'"
            d="M-56 12 Q-33 -25 -11 -6 T52 -8 Q18 23 -11 -3 T-56 12"
            fill="currentColor"
          />
          <circle v-if="motion === 'pearl'" r="23" cy="-21" fill="currentColor" fill-opacity=".5" />
          <path v-if="motion === 'tide'" d="M-23 23 V-47 Q0 -33 28 -45 L16 -16 Q-4 -5 -23 -18" />
          <g v-if="motion === 'dew'">
            <ellipse rx="45" ry="11" cy="-12" />
            <circle v-for="i in 5" :key="i" :cx="i * 15 - 45" :cy="-24 - (i % 2) * 12" r="4" />
          </g>
          <path v-if="motion === 'rivers'" d="M-28 -37 Q10 4 39 -42 M-33 -31 Q10 10 44 -36" />
        </g>
      </svg>
    </div>
  </div>
</template>
<style scoped src="./cast-space.css"></style>
<style scoped>
.rival-cast {
  z-index: 3;
  color: var(--hue);
  --end: 12%;
  --height: 43%;
  --size: 58%;
  --angle: 0deg;
}
.treasure-seal {
  position: absolute;
  left: 100%;
  top: 50%;
  height: 112%;
  translate: -50% -50%;
  filter: drop-shadow(0 0 5px currentColor);
}
.rival-cast[data-release] .treasure-seal {
  top:66%; height:65%; opacity:.6;
}
.rival-cast[data-release][data-beat="impact"] .treasure-seal {opacity:.18}
.rival-cast b {
  position: absolute;
  top: -11%;
  left: 58%;
  color: var(--hue);
  white-space: nowrap;
  font-family: serif;
  letter-spacing: 0.12em;
  text-shadow:
    0 2px 3px #0b1918,
    0 0 5px #000,
    0 0 10px #000;
  font-size: clamp(15px, 1.36vw, 22px);
}
.flight {
  position: absolute;
  left: var(--end);
  top: var(--height);
  height: var(--size);
  aspect-ratio: 1;
  translate: -50% -50%;
  rotate: var(--angle);
  filter: drop-shadow(0 0 4px currentColor) drop-shadow(0 0 10px #153030);
}
.flight svg {
  width: 100%;
  height: 100%;
  overflow: visible;
}
[data-strong] {
  --size: 88%;
}
[data-motion="gate"],
[data-motion="echo"] {
  --height: 26%;
  --end: 1%;
}
[data-motion="mountain"],
[data-motion="stone"],
[data-motion="tablet"] {
  --height: 54%;
}
[data-motion="shuttle"] {
  --angle: -150deg;
}
[data-motion="ink"],
[data-motion="stars"] {
  --height: 88%;
  --end: 0%;
  --size: 105%;
}
[data-school="array"] .wheel {
  transform-box: fill-box;
  transform-origin: center;
  transform: scaleY(0.39);
}
[data-local] {
  --end: 100%;
  --height: 49%;
  --size: 113%;
}
[data-melee] {
  --end: 50%;
  --size: 70%;
}
.answer {
  position: absolute;
  width: 100%;
  height: 61%;
  top: 16%;
  fill: #fff0b6;
  filter: drop-shadow(0 0 5px #ffbb48);
  overflow: visible;
}
[data-local][data-beat="approach"] .flight {
  left: 100%;
}
[data-beat="approach"] .answer {
  opacity: 0;
}
[data-beat="approach"] .flight {
  left: 80%;
  scale: 0.56;
}
[data-beat="return"]:not([data-school="beast"]),
[data-school="beast"][data-beat="return"] b {
  opacity: 0.12;
}
[data-ward] .answer {
  mask-image: linear-gradient(to right, black 46%, #0003 52%);
}
.rival-cast b.guest-result {
  color: #fff2ae;
}
@media (prefers-reduced-motion: no-preference) {
  [data-beat="approach"] .flight {
    animation: form var(--beat-time) ease-out both;
  }
  [data-beat="strike"] .flight {
    animation: cross var(--beat-time) ease-in both;
  }
  [data-temper="bold"][data-beat="strike"] .flight {
    animation-timing-function: cubic-bezier(0.1, 0.65, 0.35, 1);
  }
  [data-temper="patient"][data-beat="strike"] .flight {
    animation-timing-function: cubic-bezier(0.72, 0.02, 0.92, 0.44);
  }
  [data-temper="fierce"][data-beat="strike"] .flight {
    animation-timing-function: cubic-bezier(0.45, 0.05, 0.6, 1.25);
  }
  [data-broken][data-beat="impact"] .flight {
    animation-name: shatter;
  }
  @keyframes shatter {
    to {
      opacity: 0;
      scale: 1.7 0.35;
      rotate: 32deg;
    }
  }
  .treasure-seal {
    animation: seal-turn 3s linear infinite;
  }
  @keyframes seal-turn {
    to {
      rotate: 360deg;
    }
  }
  [data-beat="strike"] .answer {
    animation: reply var(--beat-time) linear both;
  }
  [data-beat="impact"] .flight {
    animation: land var(--beat-time) ease-out both;
  }
  [data-beat="impact"] .answer {
    animation: fade var(--beat-time) both;
  }
  [data-beat="return"] {
    animation: fade var(--beat-time) both;
  }
  [data-beat="return"] .flight,
  [data-beat="return"] .answer {
    opacity: 0;
  }
  [data-school="blade"] {
    --lift: 23%;
  }
  [data-school="spell"],
  [data-motion="tide"] {
    --lift: 65%;
  }
  [data-motion="mountain"],
  [data-motion="stone"],
  [data-motion="tablet"] {
    --lift: -6%;
  }
  [data-melee][data-school="body"] {
    --lift: 44%;
  }
  [data-school="array"] .wheel {
    animation: turn 1.3s linear infinite;
  }
  .pulse {
    animation: resonate 0.4s ease-out both;
  }
  [data-local][data-beat="strike"] .flight {
    animation-name: embrace;
  }
  @keyframes embrace {
    from {
      scale: 0.56;
    }
  }
  @keyframes form {
    from {
      scale: 0.1;
      opacity: 0;
      rotate: -36deg;
    }
  }
  @keyframes cross {
    from {
      left: 80%;
      scale: 0.56;
    }
    45% {
      top: var(--lift, 36%);
    }
  }
  @keyframes land {
    to {
      opacity: 0;
      scale: 1.36;
    }
  }
  @keyframes reply {
    from {
      clip-path: inset(-30% 100% -30% 0);
    }
    to {
      clip-path: inset(-30% 0 -30% 0);
    }
  }
  @keyframes fade {
    from {
      opacity: 1;
    }
    to {
      opacity: 0;
    }
  }
  @keyframes turn {
    to {
      transform: scaleY(0.39) rotate(360deg);
    }
  }
  @keyframes resonate {
    from {
      scale: 0.1;
      opacity: 0;
    }
    to {
      scale: 1;
    }
  }
}
</style>
