<script setup lang="ts">
import { computed } from "vue";
import { thunderFork, trialBeat, trialCurrent } from "../combat";
const props = defineProps<{
  phase: string;
  battle?: { turn: number; roll: number } | null;
  actions: readonly { id: string; text: string; blocked: string }[];
  locked: boolean;
}>();
defineEmits<{ take: [id: string]; read: [] }>();
const beat = computed(
  () => props.battle && trialBeat(props.phase, props.battle.turn),
);
const flow = computed(
  () =>
    props.battle && trialCurrent(beat.value ?? undefined, props.battle.roll),
);
const hands = computed(() =>
  props.actions.filter((a) =>
    ["gatherFlow", "ventFlow", "thunderLeft", "thunderRight"].includes(a.id),
  ),
);
const fork = computed(() =>
  props.battle && hands.value.some((a) => a.id === "thunderLeft")
    ? thunderFork(props.phase, props.battle.roll)
    : undefined,
);
const caption = computed(() =>
  !props.battle
    ? "引雷"
    : beat.value
      ? beat.value.name + (beat.value.impact ? " · 落" : " · 蓄")
      : "雷隙 · 换气",
);
</script>
<template>
  <div class="sky" :class="[phase, { impact: beat?.impact }]">
    <div class="flash" :key="battle?.turn" aria-hidden="true">
      <img
        class="fork"
        src="/art/nascent-tribulation/lightning-strike-v1.webp"
        alt=""
      />
      <svg v-if="phase === 'storm1'" viewBox="0 0 220 220">
        <defs>
          <radialGradient id="elixir" cx=".36" cy=".25" r=".8">
            <stop stop-color="#fffddd" />
            <stop offset=".3" stop-color="#ffcd66" />
            <stop offset=".59" stop-color="#b65b2b" />
            <stop offset=".86" stop-color="#461a13" />
            <stop offset="1" stop-color="#ffbf4c" />
          </radialGradient>
        </defs>
        <circle cx="110" cy="110" r="72" fill="url(#elixir)" stroke="#fff4b9" />
        <g fill="none" stroke="#6c2115" stroke-width="6">
          <path
            id="fissure"
            d="M123 40l-21 31 18 17-31 32 22 18-9 43M119 88l21 6 21-16 14 4M92 121l-17 -17 -36 10"
          />
          <use href="#fissure" stroke="#fffddd" stroke-width="2" />
        </g>
        <ellipse
          cx="110"
          cy="110"
          rx="105"
          ry="38"
          fill="none"
          stroke="#ffdfa3"
          transform="rotate(-28 110 110)"
        />
      </svg>
      <div v-else-if="phase === 'storm2'" class="twins">
        <img
          v-for="n in 2"
          :key="n"
          src="/art/hero-life/nascent-attack.webp"
          alt=""
        />
      </div>
      <svg v-else viewBox="0 0 220 220" fill="none">
        <circle
          cx="110"
          cy="110"
          r="78"
          stroke="#f3d2ff"
          stroke-width="3"
          stroke-dasharray="2 8"
        />
        <circle cx="110" cy="110" r="69" stroke="#f5d4ff" />
        <path d="M110 40L170 145H50ZM110 180L50 75H170Z" stroke="#e4c0ff" />
        <g
          v-for="angle in fork
            ? [60, 120, 240, 300]
            : [15, 75, 135, 195, 255, 315]"
          :key="angle"
          :transform="'rotate(' + angle + ' 110 110)'"
        >
          <rect
            v-for="n in 5"
            :key="n"
            :x="120 + n * 14"
            y="104"
            width="22"
            height="12"
            rx="6"
            stroke="#fff0fd"
            stroke-width="3"
          />
        </g>
      </svg>
      <svg
        v-if="fork"
        viewBox="0 0 220 220"
        fill="none"
        stroke="currentColor"
        stroke-width="3"
      >
        <g :transform="fork.left ? undefined : 'translate(220 0) scale(-1 1)'">
          <g v-if="phase === 'storm1'" stroke="#fffacc">
            <path
              d="M85 117L8 137l10-15M8 137l18 6M210 87l-74 13 12-15M136 100l17 7"
            />
            <circle cx="20" cy="134" r="7" fill="#ffcb65" />
          </g>
          <g v-else-if="phase === 'storm2'">
            <ellipse cx="40" cy="182" rx="48" ry="8" />
            <ellipse cx="40" cy="182" rx="28" ry="4" />
            <path d="M140 182h70" opacity=".7" />
          </g>
          <g v-else stroke="#fff0ff" stroke-width="7" stroke-dasharray="11 3">
            <path d="M96 110Q42 182 0 110M124 110h96" />
          </g>
        </g>
      </svg>
      <svg v-if="flow" class="paths" viewBox="0 0 220 220" fill="none">
        <g
          v-for="angle in [0, 90, 180, 270]"
          :key="angle"
          :transform="'rotate(' + angle + ' 110 110)'"
        >
          <path
            :class="{ gathering: flow.answer === 'ventFlow' }"
            d="M170 110h46"
            stroke="currentColor"
            stroke-width="4"
            stroke-dasharray="10 5"
          />
          <path
            :d="
              flow.answer === 'ventFlow'
                ? 'M184 98l-14 12 14 12'
                : 'M202 98l14 12-14 12'
            "
            stroke="#fff"
            stroke-width="4"
          />
        </g>
      </svg>
    </div>
    <div class="hands">
      <button v-if="!battle" :disabled="locked" @click="$emit('take', phase)">
        {{ caption }}
      </button>
      <button
        v-else
        :disabled="locked"
        @click="$emit('read')"
        :aria-label="caption + '，看招解'"
      >
        {{ fork?.rule ?? caption }}
      </button>
      <div v-if="hands.length">
        <button
          v-for="a in hands"
          :key="a.id"
          :data-thunder="a.id"
          :disabled="locked || !!a.blocked"
          @click="$emit('take', a.id)"
        >
          {{
            fork
              ? "借雷 · " + a.text.split(" · ").at(-1)
              : a.text.split(" · ")[0]
          }}
        </button>
      </div>
    </div>
  </div>
</template>
<style scoped>
.sky {
  position: absolute;
  left: 54%;
  width: 43%;
  top: 29%;
  bottom: 20%;
  color: #ffb857;
  pointer-events: none;
  z-index: 1;
}
.storm2 {
  color: #55e9ff;
}
.storm3 {
  color: #c18eff;
}
.flash {
  position: absolute;
  inset: 0 0 25%;
  filter: drop-shadow(0 0 1vh currentColor);
}
.fork,
.twins,
svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  overflow: visible;
}
.fork {
  opacity: 0.9;
  transform: scale(1.32) translateY(-5%);
}
.twins {
  display: flex;
  justify-content: center;
  filter: sepia(1) hue-rotate(135deg) saturate(2) brightness(1.4);
}
.twins img {
  width: 48%;
  object-fit: contain;
  opacity: 0.87;
}
.twins img + img {
  transform: scaleX(-1);
  opacity: 0.55;
}
.impact .flash {
  filter: drop-shadow(0 0 1.7vh currentColor) brightness(1.3);
}
.hands {
  position: absolute;
  bottom: 0;
  width: 100%;
  text-align: center;
}
.hands button {
  pointer-events: auto;
  font: inherit;
  cursor: pointer;
  color: #ffedc2;
  padding: 0.18em 0.73em;
  margin: 2px;
  border: 1px solid currentColor;
  background: #081e25ed;
  border-radius: 4px;
}
.hands button:hover,
.hands button:focus-visible {
  background: #425550;
  outline: 2px solid #ffc76f;
}
@media (prefers-reduced-motion: no-preference) {
  .flash {
    animation: pulse 0.6s ease-out;
  }
  .paths path:first-child {
    animation: flowing 1.1s linear infinite;
  }
  .paths path.gathering {
    animation-direction: reverse;
  }
  .twins img {
    animation: drift 2.5s ease-in-out alternate infinite;
  }
  .twins img + img {
    animation-direction: alternate-reverse;
  }
}
@keyframes pulse {
  from {
    scale: 0.84;
    opacity: 0.45;
  }
}
@keyframes flowing {
  to {
    stroke-dashoffset: -45;
  }
}
@keyframes drift {
  to {
    translate: 8% -5%;
    opacity: 0.45;
  }
}
</style>
