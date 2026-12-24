<script setup lang="ts">
import { computed, ref } from "vue";
import type { State, Intent } from "../world";
import {
  neighbors,
  veinResult,
  type Vein,
  type RenewalCommand,
} from "./renewal";
import CommitmentTiming from "../correspondence/CommitmentTiming.vue";
const props = defineProps<{
  game: State;
  site: RenewalCommand["site"];
  q: Vein;
  busy: boolean;
}>();
const emit = defineEmits<{ finish: [c: Intent]; practice: [] }>();
const path = ref([props.q.start]);
const outcome = computed(() => veinResult(props.q, path.value));
const short = computed(
  () => props.game.limit - props.game.age <= props.q.months,
);
function finish() {
  if (!outcome.value || short.value || props.busy) return;
  emit("finish", {
    type: "followVein",
    site: props.site,
    visit: props.q.visit,
    path: [...path.value],
  });
}
</script>
<template>
  <div class="veins">
    <div class="lore">
      <b>{{ q.essence }} · 第{{ q.visit }}次复苏</b>
      <p>{{ q.scene }}</p>
      <p>
        自「源」走四步，只走相邻的横竖脉点，不可重走。第四步落到印上时，沿途所得须恰好合数。
      </p>
      <div :class="{ met: outcome === 'focus' }">
        息印 · 合 {{ q.focus.value }}
        <strong>{{ q.gain ? q.unit + " +" + q.gain : "已至瓶颈" }}</strong>
      </div>
      <div :class="{ met: outcome === 'pill' }">
        丹印 · 合 {{ q.pill.value }}
        <strong>{{ q.error || q.medicine + " ×1" }}</strong>
      </div>
      <button @click="emit('practice')">试演原局 · 不耗时</button>
    </div>
    <div class="grid">
      <svg viewBox="0 0 6 6" aria-hidden="true">
        <path
          d="M1 3H5M3 1V5M1 1H5V5H1Z"
          fill="none"
          stroke="#ece1bdbb"
          stroke-width=".035"
        />
        <polyline
          :points="
            path
              .map((i) =>
                [(i % 3) * 2 + 1, Math.floor(i / 3) * 2 + 1].join(','),
              )
              .join(' ')
          "
          fill="none"
          stroke="#fdd86c"
          stroke-width=".086"
        />
      </svg>
      <button
        v-for="(n, i) in q.values"
        :key="i"
        :data-point="i"
        :class="{
          visited: path.includes(i),
          here: path.at(-1) === i,
          seal: [q.focus.end, q.pill.end].includes(i),
        }"
        :disabled="
          path.length >= 5 || path.includes(i) || !neighbors(path.at(-1)!, i)
        "
        @click="path.push(i)"
      >
        {{
          i === q.start
            ? "源"
            : (i === q.focus.end ? "息 " : i === q.pill.end ? "丹 " : "") +
              "+" +
              n
        }}
      </button>
    </div>
    <div class="controls">
      <b role="status"
        >{{ path.length - 1 }} / 4 步　合 {{ q.sum(path) }}　{{
          short
            ? "余寿不足"
            : outcome === "focus"
              ? "灵息归体"
              : outcome === "pill"
                ? "可凝丹药"
                : path.length === 5
                  ? "未合印，退步再试"
                  : "未收功不耗时"
        }}</b
      >
      <button :disabled="path.length === 1" @click="path.pop()">退一步</button>
      <button @click="path = [q.start]">重来</button>
      <button
        class="harvest"
        :disabled="busy || !outcome || short"
        @click="finish"
      >
        {{
          outcome === "pill" ? "开炉" : outcome === "focus" ? "纳息" : "收功"
        }}
        · {{ q.months }} 月
      </button>
    </div>
    <CommitmentTiming :game="game" :months="q.months" />
  </div>
</template>
<style scoped>
.veins {
  position: absolute;
  inset: 14% 0 0;
  text-align: left;
  display: grid;
  grid-template-columns: 44% 56%;
  grid-template-rows: 1fr auto auto;
}
.lore {
  background: linear-gradient(to right, #061e22ef 90%, transparent);
  padding: 3% 10% 2% 7%;
  line-height: 1.5;
  align-self: center;
}
.lore b {
  color: #ffe295;
  font-size: 1.15em;
}
p {
  font: inherit;
  margin: 0.55em 0;
}
.lore div {
  padding: 0.35em 0;
  border-top: 1px solid #ae966c80;
}
strong {
  float: right;
}
.met {
  color: #ffe06c;
}
button {
  font: inherit;
  background: #133733;
  color: #fff0c6;
  border: 1px solid #c3a973;
  padding: 0.36em 0.8em;
  cursor: pointer;
}
button:disabled {
  opacity: 0.65;
  cursor: default;
}
.grid {
  position: relative;
  align-self: center;
  justify-self: center;
  display: grid;
  grid-template: repeat(3, 1fr) / repeat(3, 1fr);
  place-items: center;
  aspect-ratio: 1;
  height: min(49vh, 29vw);
  isolation: isolate;
}
.grid svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
}
.grid button {
  padding: 0;
  background: #092423e8;
  font-size: 1.08em;
  border-radius: 50%;
  width: 64%;
  aspect-ratio: 1;
  box-shadow: 0 0 1em #062025;
}
.grid button.seal {
  border: 2px solid #fed075;
  color: #ffdc85;
}
.grid button:disabled {
  opacity: 1;
  color: #c1c8ba;
  background: #081918df;
}
.grid button:enabled {
  outline: 2px solid #9befcd;
  outline-offset: 3px;
}
.grid button.visited,
.grid button.here,
button:hover:enabled,
button.harvest:enabled {
  background: #f3d490;
  color: #122e29;
}
.veins > .commitment-timing {
  grid-column: 1 / -1;
  max-height: 12vh;
  overflow: auto;
}
.controls {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: 1%;
  background: #0b2425fa;
  border-top: 1px solid #be9c5e;
  padding: 1.1% 2.2%;
}
.controls b {
  margin-right: auto;
}
@media (max-width: 970px), (max-height: 560px) {
  .veins {
    font-size: 12px;
  }
  .lore {
    max-height: 56vh;
    overflow: auto;
  }
}
</style>
