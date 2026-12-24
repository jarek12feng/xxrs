<script setup lang="ts">
import { chimes } from "../presentation/realm-effects";
import { computed, ref, onBeforeUnmount } from "vue";
import type { State, Intent } from "../world";
import {
  neighbors,
  veinResult,
  type Vein,
  type RenewalCommand,
} from "./renewal";
import { readRite, playRite } from "./vein-rites";
import {
  siteAudio,
  useExplorationSound,
} from "../presentation/exploration-sound";
import { useSceneScore } from "../presentation/scene-score";
import CommitmentTiming from "../correspondence/CommitmentTiming.vue";
const props = defineProps<{
  game: State;
  site: RenewalCommand["site"];
  q: Vein;
  busy: boolean;
}>();
const emit = defineEmits<{ finish: [c: Intent]; practice: [] }>();
const path = ref([props.q.start]);
const state = computed(() =>
  props.q.rite ? readRite(props.q.rite, path.value) : undefined,
);
const { accent, silence } = useExplorationSound();
useSceneScore(
  () => ({
    chapter: "practice",
    music: siteAudio[props.site][0],
    dialogue: false,
  }),
  "panel",
);
const audible = computed(
  () => props.q.rite?.kind === "echo" || props.q.rite?.kind === "reply",
);
let timer: ReturnType<typeof setTimeout> | undefined;
function cancelPhrase() {
  clearTimeout(timer);
  silence();
}
onBeforeUnmount(cancelPhrase);
function listen(sequence: string) {
  cancelPhrase();
  const r = props.q.rite;
  if (!r || !audible.value) return;
  function note(i: number) {
    if (document.hidden) return;
    accent(chimes[r!.signs.indexOf(sequence[i]!)]!);
    if (i + 1 < sequence.length) timer = setTimeout(() => note(i + 1), 470);
  }
  note(0);
}
function choose(i: number) {
  if (props.busy) return;
  path.value.push(i);
  clearTimeout(timer);
  accent(audible.value ? chimes[i]! : siteAudio[props.site][1]);
}
function undo(all = false) {
  cancelPhrase();
  if (all) path.value = [props.q.start];
  else path.value.pop();
}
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
      <b>{{ q.rite?.title ?? q.essence }} · 第{{ q.visit }}次复苏</b>
      <p>{{ q.scene }}</p>
      <p v-if="q.rite">{{ q.rite.hint }}</p>
      <p v-else>
        自「源」走四步，只走相邻的横竖脉点，不可重走。第四步落到印上时，沿途所得须恰好合数。
      </p>
      <div :class="{ met: outcome === 'focus' }">
        息印 · {{ q.rite ? [...q.rite.left].join(" ") : "合 " + q.focus.value }}
        <strong>{{ q.gain ? q.unit + " +" + q.gain : "已至瓶颈" }}</strong>
      </div>
      <div :class="{ met: outcome === 'pill' }">
        丹印 · {{ q.rite ? [...q.rite.right].join(" ") : "合 " + q.pill.value }}
        <strong>{{ q.error || q.medicine + " ×1" }}</strong>
      </div>
      <template v-if="audible && q.rite">
        <button @click="listen(q.rite.left)">听息印</button>
        <button @click="listen(q.rite.right)">听丹印</button>
      </template>
      <button @click="emit('practice')">试演原局 · 不耗时</button>
    </div>
    <div v-if="q.rite" class="altar" :class="q.rite.kind">
      <div class="seals" aria-live="polite">
        <span
          v-for="(v, i) in (state ?? '').padEnd(
            audible ? 4 : q.rite.signs.length,
            '·',
          )"
          :key="i"
        >
          <small v-if="/[0-9开闭]/.test(v)">{{ q.rite.signs[i] }}</small
          >{{ v }}
        </span>
      </div>
      <div class="hands">
        <button
          v-for="(label, i) in q.rite.keys"
          :key="i"
          :data-point="i"
          :disabled="
            busy ||
            path.length >= 5 ||
            playRite(q.rite, state ?? '', i) === undefined
          "
          @click="choose(i)"
        >
          {{ label }}
        </button>
      </div>
      <p>
        {{
          path
            .slice(1)
            .map((i) => q.rite?.keys[i])
            .join(" · ") || "任选一印，四手内合印"
        }}
      </p>
    </div>
    <div v-else class="grid">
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
        @click="choose(i)"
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
        >{{ path.length - 1 }} / 4 步　{{
          q.rite ? "" : "合 " + q.sum(path)
        }}　{{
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
      <button :disabled="path.length === 1" @click="undo()">退一步</button>
      <button @click="undo(true)">重来</button>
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
.altar {
  justify-self: center;
  align-self: center;
  width: 88%;
  text-align: center;
  background: radial-gradient(
    ellipse,
    #0b272bf5 15%,
    #0a2326d9 56%,
    transparent 74%
  );
  padding: 5% 0;
}
.seals,
.hands {
  display: flex;
  justify-content: center;
  gap: 4%;
  margin-bottom: 5%;
}
.seals span {
  display: grid;
  place-content: center;
  width: 16%;
  aspect-ratio: 1;
  border: 1px solid #d6be83;
  color: #f8dfa5;
  font-size: 1.8em;
  background: #102c2ded;
  box-shadow:
    inset 0 0 0.6em #b4ad6c44,
    0 0.16em 0.4em #091f22aa;
  border-radius: 50%;
}
.seals small {
  font-size: 0.52em;
  color: #97e0d7;
}
.reverse .seals span,
.wall .seals span,
.swap .seals span {
  border-radius: 4px;
}
.fire .seals span,
.cold .seals span + span,
.storm .seals span:first-child {
  background: #592619ee;
}
.hands button {
  min-width: 17%;
  padding: 0.65em 0.4em;
}
.altar.echo .hands,
.altar.reply .hands {
  gap: 2%;
}
.altar p {
  text-shadow: 0 2px 4px black;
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
