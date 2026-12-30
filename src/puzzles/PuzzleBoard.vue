<script setup lang="ts">
import Device from "./Device.vue";
import type { Board } from "./model";
defineEmits<{ move: [id: string] }>();
defineProps<{ puzzle: Board & { help: string; failures: number } }>();
</script>
<template>
  <section class="puzzle" aria-label="阵心推演">
    <div v-if="puzzle.flames" class="fires">
      <button
        v-for="(value, index) in puzzle.tokens"
        :key="index"
        :data-fire="index"
        :disabled="
          value.includes('·') ||
          !puzzle.actions.some((a) => a.id === index && a.name.startsWith('取'))
        "
        :class="{ picked: value.includes('·') }"
        @click="$emit('move', 'set' + index)"
      >
        <svg viewBox="-30 0 60 76" aria-hidden="true">
          <path
            d="M-2 2 Q-24 28 -15 34 L-22 24 Q-43 64 0 72 Q34 68 22 34 L16 40 Q20 17 -2 2"
            fill="#c65d37"
          />
          <path d="M0 24 Q-35 64 0 66 Q20 65 0 24" fill="#ffc868" />
        </svg>
        <span>{{ value }}</span>
      </button>
    </div>
    <div
      v-else-if="
        !puzzle.diagram ||
        (puzzle.tokens.length &&
          !['rings', 'water'].includes(puzzle.diagram.kind))
      "
      class="tokens"
    >
      <b v-for="(value, index) in puzzle.tokens" :key="index + value">{{
        value
      }}</b
      ><span v-if="!puzzle.tokens.length">依次点选，先现者在左</span>
    </div>
    <Device
      v-if="puzzle.diagram"
      :device="puzzle.diagram"
      :actions="puzzle.actions"
      @move="$emit('move', 'set' + $event)"
    />
    <ol
      v-if="puzzle.lines.length"
      :class="{ columns: puzzle.lines.length > 4 }"
    >
      <li v-for="(line, i) in puzzle.lines" :key="i">{{ line }}</li>
    </ol>
    <p v-if="puzzle.help">{{ puzzle.help }}</p>
    <small
      >落印前可退一手　{{
        puzzle.failures ? "已失手 " + puzzle.failures + " 回" : ""
      }}</small
    >
  </section>
</template>
<style scoped>
.puzzle {
  margin-top: 1.4vh;
  width: min(82%, 740px);
  max-height: 45%;
  overflow: auto;
  box-sizing: border-box;
  padding: clamp(12px, 2vh, 26px) 3%;
  border-block: 1px solid #b1975c;
  background: linear-gradient(110deg, #081e20f5, #0d3331ee);
  color: #f1ebd6;
  font-size: clamp(15px, 1.25vw, 22px);
  line-height: 1.65;
}
.fires {
  display: flex;
  justify-content: center;
  gap: 1vw;
}
.fires button {
  display: grid;
  place-items: center;
  color: #ffefbd;
  background: none;
  border: 0;
  cursor: pointer;
  font: inherit;
  padding: 0 0.5em;
}
.fires svg {
  height: 8vh;
  filter: drop-shadow(0 0 6px #f8963977);
}
.fires button.picked {
  opacity: 1;
  color: #bbf9fa;
}
.fires button.picked svg,
.fires button:hover:not(:disabled) svg {
  filter: hue-rotate(150deg) drop-shadow(0 0 8px #88e0ff);
}
.fires button:disabled {
  cursor: default;
}
.tokens {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 1em;
  color: #eac785;
}
@keyframes place {
  from {
    transform: translateY(-6px) scale(1.1);
    opacity: 0.3;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .tokens b {
    animation: place 0.27s ease-out;
  }
}
.puzzle:has(.device) {
  max-height: 51%;
  padding-block: 1vh;
  font-size: clamp(14px, 1.18vw, 20px);
}
.tokens b {
  padding: 0.3em 1em;
  background: #061918ac;
  border: 1px solid #b39354;
  border-radius: 5px;
}
.puzzle ol {
  margin: 0.6em auto;
  padding-left: 2em;
}
.columns {
  columns: 2;
}
.puzzle li::marker,
.puzzle small {
  color: #dbc894;
}
.puzzle p {
  color: #b7e9dc;
  margin: 0.3em 0;
}
@media (max-width: 900px) {
  .puzzle {
    max-height: 40%;
  }
  .columns {
    columns: 1;
  }
  .tokens {
    gap: 0.4em;
  }
}
</style>
