<script setup lang="ts">
import { computed, ref, watch } from "vue";
import Device from "./Device.vue";
import type { Board } from "./model";
defineEmits<{ move: [id: string] }>();
const props = defineProps<{
  puzzle: Board & { help: string; failures: number };
}>();
const observe = ref(false);
const preview = ref(-1);
// Only count what the player can see. Never infer whether a testimony,
// an order or a weighing is correct before it is submitted.
const progress = computed(() => {
  const { diagram: d, flames, tokens, title, verdict } = props.puzzle;
  if (d) {
    const lit = d.cells.filter((c) => c.lit).length;
    switch (d.kind) {
      case "rings":
        return ["归零", lit, d.cells.length] as const;
      case "valves":
        return ["止水", d.cells.length - lit, d.cells.length] as const;
      case "water":
        return [
          "合水线",
          d.cells.filter((c) => c.value === c.target).length,
          3,
        ] as const;
      case "ferry":
        return ["已渡", lit, d.cells.length] as const;
      case "grid":
        return d.jump
          ? (["收子", 7 - lit, 6] as const)
          : (["步罡", d.cells.filter((c) => c.value! > 0).length, 10] as const);
      case "scales":
        return ["辨石", verdict !== undefined ? 2 : tokens.length, 2] as const;
    }
  }
  if (flames) return ["合印", 4 - tokens.length, 3] as const;
  return title.includes("五念")
    ? (["择念", tokens.length, 2] as const)
    : (["排定", tokens.length, 5] as const);
});
watch(
  () => props.puzzle,
  () => (preview.value = -1),
);
</script>
<template>
  <section class="puzzle" tabindex="0" aria-label="阵心推演">
    <div class="advance" role="status">
      <span>{{ progress[0] }}　{{ progress[1] }} / {{ progress[2] }}</span>
      <div aria-hidden="true">
        <i
          v-for="n in progress[2]"
          :key="n"
          :class="{ lit: n <= progress[1] }"
        />
      </div>
      <span>{{
        puzzle.verdict !== undefined ? "可落印，亦可退手" : "试排不耗年月"
      }}</span>
    </div>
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
    <small v-if="puzzle.failures">已失手 {{ puzzle.failures }} 回</small>
  </section>
</template>
<style scoped>
.advance {
  display: flex;
  justify-content: center;
  gap: 1em;
  align-items: center;
  font-size: 0.93em;
  color: #f9d89d;
  line-height: 1.5;
  margin-bottom: 0.5em;
}
.advance div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: 1;
  max-width: 13em;
  background: linear-gradient(#9a8657, #9a8657) center / 100% 1px no-repeat;
}
.advance i {
  width: 0.56em;
  aspect-ratio: 1;
  border: 1px solid #ba9b64;
  background: #102b28;
  rotate: 45deg;
}
.advance .lit {
  background: #a5f7db;
  border-color: #d9ffe9;
  box-shadow: 0 0 0.7em #68f4cb;
}
.advance span:last-child {
  color: #bce2d7;
}
@media (prefers-reduced-motion: no-preference) {
  .advance .lit {
    animation: kindle 0.38s ease-out;
  }
  .fires .picked svg {
    animation: kindle 0.38s ease-out;
  }
}
@keyframes kindle {
  40% {
    scale: 1.32;
  }
}
@media (max-width: 760px) {
  .advance div {
    display: none;
  }
  .advance {
    flex-wrap: wrap;
    gap: 0.3em;
  }
}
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
