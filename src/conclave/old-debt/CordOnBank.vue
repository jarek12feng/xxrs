<script setup lang="ts">
import { usePeerArt } from "../../presentation/use-peer-art";
const outfit = usePeerArt();
import { computed } from "vue";
import type { State } from "../../world";
import ReturnCord from "./ReturnCord.vue";
import { cordStage } from "./return-cord";

const props = defineProps<{ game: State }>();
const stage = computed(() => cordStage(props.game));
const cast = computed(() =>
  stage.value?.throwing ? "throw" : stage.value?.art,
);
</script>

<template>
  <div
    v-if="cast"
    :key="cast"
    class="rival"
    :class="cast === 'throw' ? 'bank' : cast"
  >
    <img
      :src="
        outfit('贺崇', cast === 'throw' ? 'talk' : 'ready') ?? (cast === 'throw'
          ? '/art/secret-pact/he-chong-field-v1.webp'
          : '/art/secret-pact/he-chong-combat.webp')
      "
      alt="贺崇"
    />
    <ReturnCord
      v-if="cast === 'throw'"
      class="cast"
      :taut="game.secretPact.preparation === 'anchor'"
    />
    <svg
      v-else
      viewBox="0 0 300 120"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <g
        v-if="cast === 'wind' && !stage?.caught"
        fill="none"
        stroke="#c0f8ee"
        stroke-width="2"
      >
        <path
          d="M133 5Q48 52 111 91 M158 4Q56 60 114 97 M131 13Q98 41 114 90"
        />
      </g>
      <g
        v-else-if="cast === 'wind'"
        fill="none"
        stroke="#c0f8ee"
        stroke-width="1.4"
      >
        <path d="M145 10Q-35 15 64 80T126 106 M142 16Q-16 23 81 83" />
        <path d="M154 10Q335 15 236 80T174 106 M160 16Q316 23 219 83" />
      </g>
      <g
        v-else
        :transform="
          stage?.caught
            ? 'translate(133 16) rotate(34)'
            : 'translate(133 27) rotate(-4)'
        "
      >
        <path
          d="M-4 -10L-3 51Q0 57 3 51L4 -10Z"
          fill="#482f2a"
          stroke="#edbe7f"
        />
        <path d="M-6 -9H6M-5 46H5" stroke="#f4c578" stroke-width="4" />
        <path
          d="M-69 111Q-23 51 2 19C12 6 -12 17 -2 25Q16 39 33 99"
          fill="none"
          stroke="#c84e37"
          stroke-width="3"
        />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.rival {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.rival img {
  position: absolute;
  height: 26%;
  width: auto;
  left: 50%;
  translate: -50%;
  bottom: 56%;
  filter: drop-shadow(0 3px 4px #081e29aa);
}
.bank .cast {
  width: 19%;
  top: 28%;
  right: 50%;
  height: 26%;
}
.bank .cast:not(.loose) {
  width: 10.5%;
  height: 32%;
}
.rival svg:not(.cast) {
  position: absolute;
  top: 31%;
  left: 29%;
  width: 38%;
  height: 28%;
  filter: drop-shadow(0 2px 2px #102528);
}
.rival:not(.bank) img {
  height: 34%;
  bottom: 46%;
  left: 48%;
}
@media (prefers-reduced-motion: no-preference) {
  .rival:not(.bank) img {
    animation: advance 0.4s ease-out;
    transform-origin: bottom;
  }
  @keyframes advance {
    from {
      transform: translate(12%, -15%) scale(0.78);
    }
  }
  .rival svg:not(.cast) {
    transform-origin: 50% 0;
    animation: cast 0.42s ease-out;
  }
  .cast {
    transform-origin: right top;
    animation: cast 0.48s ease-out;
  }
  @keyframes cast {
    from {
      transform: scale(0.12, 0.24) rotate(21deg);
    }
    70% {
      transform: scale(1.01, 0.82);
    }
  }
}
</style>
