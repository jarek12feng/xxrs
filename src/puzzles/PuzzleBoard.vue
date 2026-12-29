<script setup lang="ts">
import Device from "./Device.vue";
import type { Board } from "./model";
defineEmits<{ move: [id: string] }>();
defineProps<{ puzzle: Board & { help: string; failures: number } }>();
</script>
<template>
  <section class="puzzle" aria-label="阵心推演">
    <div
      v-if="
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
