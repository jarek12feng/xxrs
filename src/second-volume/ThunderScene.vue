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
        <image href="/art/scene-signs/elixir.webp" x="24" y="22" width="172" height="172"/>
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
        <image v-if="!fork" href="/art/nascent-tribulation/tribulation-ward-v1.webp"
          x="4" y="4" width="212" height="212" :opacity="beat?.impact ? .4 : .86"/>
        <image href="/art/hero-life/nascent-meditate.webp" x="38" y="25" width="144" height="157"/>
        <g v-if="!fork">
          <image v-for="angle in [0,180]" :key="angle" href="/art/scene-signs/chain.webp"
                 :transform="'rotate('+angle+' 110 110)'" x="0" y="101" width="104" height="18"/>
        </g>
        <image href="/art/realm-actions/seal.webp" x="87" y="88" width="46" height="46"/>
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
            <ellipse cx="54" cy="181" rx="44" ry="8" />
            <ellipse cx="54" cy="181" rx="28" ry="4" />
          </g>
          <g v-else>
            <image href="/art/scene-signs/chain.webp" transform="rotate(32 0 110)" x="0" y="103" width="62" height="14"/>
            <image href="/art/scene-signs/chain.webp" transform="rotate(-32 100 110)" x="38" y="103" width="62" height="14"/>
            <image href="/art/scene-signs/chain.webp" x="120" y="101" width="100" height="18"/>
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
  justify-content: space-evenly;
  margin-inline: auto;
  width: auto;
  aspect-ratio: 1;
  max-width: 100%;
  filter: sepia(1) hue-rotate(135deg) saturate(2) brightness(1.4);
}
.twins img {
  width: 46%;
  object-fit: contain;
  opacity: 0.87;
}
.twins img + img {
  transform: scaleX(-1);
  opacity: 0.87;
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
