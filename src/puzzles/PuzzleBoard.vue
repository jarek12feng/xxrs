<script setup lang="ts">
import { ref, watch } from "vue";
import Device from "./Device.vue";
import type { Board } from "./model";
defineEmits<{ move: [id: string] }>();
const props = defineProps<{
  puzzle: Board & { help: string; failures: number };
}>();
const observe = ref(false);
const preview = ref(-1);
watch(
  () => props.puzzle,
  () => (preview.value = -1),
);
</script>
<template>
  <section class="puzzle" tabindex="0" aria-label="阵心推演">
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
      ><span v-if="!puzzle.tokens.length">{{
        puzzle.title.includes("五念")
          ? "选两道真念，先后皆可"
          : "依次点选，先现者在左"
      }}</span>
    </div>
    <div class="marks" v-if="puzzle.choices?.length">
      <button
        v-for="c in puzzle.choices"
        :key="c.id"
        :data-rune="c.id"
        @click="$emit('move', 'set' + c.id)"
      >
        {{ c.label }}
      </button>
    </div>
    <div v-if="puzzle.scale" class="scale-control">
      <div class="marks">
        <button
          v-for="(side, i) in puzzle.scale.trays"
          :key="i"
          :data-stone="i"
          :disabled="puzzle.scale.count === 3"
          :class="{ placed: side }"
          @click="$emit('move', 'tray' + i)"
        >
          {{ "甲乙丙丁戊己庚辛"[i]
          }}<small>{{ side === 1 ? "左" : side === -1 ? "右" : "·" }}</small>
        </button>
      </div>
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
    <div
      class="marks"
      v-if="
        puzzle.flames && puzzle.actions.some((a) => !a.name.startsWith('取'))
      "
    >
      <button
        v-for="a in puzzle.actions"
        :key="a.id"
        @click="$emit('move', 'set' + a.id)"
      >
        {{ a.name }}
      </button>
    </div>
    <div class="marks" v-if="puzzle.extra?.length">
      <button
        v-for="a in puzzle.extra"
        :key="a.id"
        :title="a.hint + '，占一拨，只限一次'"
        :data-alter="a.id"
        @click="$emit('move', 'alter' + a.id)"
      >
        {{ a.name }}
      </button>
    </div>
    <small v-if="puzzle.extra?.length"
      >{{ puzzle.extra.some((a) => a.id < 20) ? "断流只翻本闸 · " : ""
      }}{{
        puzzle.extra.some((a) => a.id >= 20)
          ? puzzle.diagram?.kind === "rings"
            ? "镇住下一轮 · "
            : "镇住前一闸，首闸镇第二闸 · "
          : ""
      }}占一拨，限一次</small
    >
    <div v-if="puzzle.preview?.length" class="marks">
      <span>归元推演</span>
      <button
        v-for="(a, i) in puzzle.actions"
        :key="a.id"
        :aria-pressed="preview === i"
        @click="preview = i"
      >
        {{ a.name }}
      </button>
    </div>
    <p v-if="preview >= 0" aria-live="polite">
      {{ puzzle.preview?.[preview] }}
    </p>
    <p v-if="puzzle.effect">{{ puzzle.effect }}</p>
    <button
      class="observe"
      v-if="puzzle.inspect"
      :aria-expanded="observe"
      @click="observe = !observe"
    >
      {{ observe ? "收起" : "察看阵眼" }}
    </button>
    <p v-if="puzzle.help || observe">{{ puzzle.help || puzzle.hint }}</p>
    <details v-if="puzzle.record">
      <summary>上回为何失手</summary>
      {{ puzzle.record }}
    </details>
    <small
      >试排可退，落印才算　{{
        puzzle.failures ? "已失手 " + puzzle.failures + " 回" : ""
      }}</small
    >
  </section>
</template>
<style scoped>
.marks {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.34em;
  margin: 0.32em auto;
}
.marks button,
.observe {
  border: 1px solid #9c845a;
  border-radius: 0.25em;
  background: #142e30;
  color: #f6dc99;
  font: inherit;
  padding: 0.2em 0.55em;
  cursor: pointer;
}
.marks button:is(:hover, :focus-visible, .placed, [aria-pressed="true"]),
.observe:hover {
  background: #35615c;
  border-color: #f9dfa1;
}
.marks small {
  margin-left: 0.24em;
}
.observe {
  margin-right: 0.8em;
}
.puzzle:focus-visible {
  outline: 2px solid #e8cc89;
}
.marks button:focus-visible,
.observe:focus-visible {
  outline: 2px solid #ffe9ae;
  outline-offset: 2px;
}
.puzzle > small {
  display: inline-block;
  margin-right: 0.55em;
}
details {
  color: #d9d4b6;
  cursor: pointer;
}
.puzzle:has(.marks) {
  padding: 1vh 2%;
  max-height: 52%;
}
.puzzle:has(.marks) .tokens b {
  padding: 0.15em 0.5em;
}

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
