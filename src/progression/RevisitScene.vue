<script setup lang="ts">
import VeinScene from "./VeinScene.vue";
import { nextVein, vein } from "./renewal";
import { computed, ref } from "vue";
import type { State, Intent } from "../world";
import {
  returnName,
  returnSites,
  returnPuzzle,
  returnQuote,
  type ReturnCommand,
} from "./revisit";
import CommitmentTiming from "../correspondence/CommitmentTiming.vue";
const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const dialog = ref<HTMLDialogElement>();
const sites = computed(() => returnSites(props.game));
const selected = ref<ReturnCommand["site"]>();
const steps = ref<number[]>([]);
const practice = ref(0);
const site = computed(() =>
  selected.value && sites.value.includes(selected.value)
    ? selected.value
    : undefined,
);
const free = ref(false);
const ready = computed(() =>
  sites.value.find((k) => nextVein(props.game, k) === 0),
);
const current = computed(() =>
  site.value ? vein(props.game, site.value) : undefined,
);
function status(k: ReturnCommand["site"]) {
  const delay = nextVein(props.game, k);
  return delay === undefined
    ? ""
    : delay
      ? " · " + delay + "月后"
      : " · 已复苏";
}
function settle(c: Intent) {
  dialog.value?.close();
  emit("act", c);
}
const claimed = computed(
  () => site.value && props.game.revisited?.[site.value],
);
const puzzle = computed(
  () =>
    site.value &&
    returnPuzzle(props.game, site.value, steps.value, practice.value),
);
const q = computed(() => site.value && returnQuote(props.game, site.value));
const short = computed(
  () => q.value && props.game.limit - props.game.age <= q.value.months,
);
function choose(k: ReturnCommand["site"]) {
  free.value = false;
  selected.value = k;
  steps.value = [];
  practice.value = props.game.revisited?.[k] ? 1 : 0;
}
function open() {
  const k =
    sites.value.find((x) => !props.game.revisited?.[x]) ??
    ready.value ??
    sites.value[0];
  if (k) {
    choose(k);
    dialog.value?.showModal();
  }
}
function finish(choice: ReturnCommand["choice"]) {
  if (
    !site.value ||
    (choice === "imprint" && !q.value?.available) ||
    claimed.value ||
    !puzzle.value?.solved ||
    props.busy ||
    short.value
  )
    return;
  const intent = {
    type: "returnSite" as const,
    site: site.value,
    steps: [...steps.value],
    choice,
  };
  dialog.value?.close();
  emit("act", intent);
}
</script>
<template>
  <button v-if="sites.length" class="call" @click="open" :disabled="busy">
    重探旧境 · {{ sites.length }} 处　<small>{{
      sites.some((k) => !game.revisited?.[k])
        ? "尚有余韵"
        : ready
          ? "灵脉已复苏"
          : "可试演 · 等候复苏"
    }}</small>
  </button>
  <Teleport to="body">
    <dialog
      ref="dialog"
      class="return"
      aria-label="重探旧境"
      @close="selected = undefined"
      @click.stop
      @keydown.stop
    >
      <section
        v-if="site && puzzle && q"
        :style="{ backgroundImage: 'url(/art/' + puzzle.art + '.webp)' }"
      >
        <div class="landmarks">
          <button
            v-for="k in sites"
            :key="k"
            :aria-pressed="site === k"
            :data-site="k"
            @click="choose(k)"
          >
            {{ returnName(k) }}{{ status(k) }}
          </button>
          <button @click="dialog?.close()">收念</button>
        </div>
        <VeinScene
          v-if="current && !free"
          :key="site + current.visit"
          :game="game"
          :q="current"
          :busy="busy"
          :site="site"
          @finish="settle"
          @practice="free = true"
        />
        <template v-else>
          <div class="omens">
            <b>{{ puzzle.title }}</b>
            <p>{{ puzzle.scene }} {{ puzzle.clue }}</p>
          </div>
          <button
            v-for="(label, i) in puzzle.labels"
            :key="i"
            class="gesture"
            :style="{ left: [22, 50, 78][i] + '%', top: [50, 39, 50][i] + '%' }"
            :disabled="
              puzzle.solved ||
              !returnPuzzle(game, site, [...steps, i], practice)
            "
            @click="steps.push(i)"
          >
            {{ label }}
          </button>
          <div class="outcome">
            <div class="row">
              <b role="status"
                >{{ puzzle.status }}　{{
                  puzzle.solved
                    ? "已成"
                    : steps.length === 8
                      ? "已尽八步，退回重试"
                      : steps.length + " / 8 步"
                }}</b
              >
              <button :disabled="!steps.length" @click="steps.pop()">
                退一步</button
              ><button @click="steps = []">重来</button>
            </div>
            <div class="row" v-if="claimed">
              <span
                >已{{ claimed === "imprint" ? "留印" : "炼化" }} ·
                试演不耗年月，不再取物</span
              ><button v-if="current" @click="free = false">寻复苏灵脉</button
              ><button
                @click="
                  practice++;
                  steps = [];
                "
              >
                换一局
              </button>
            </div>
            <template v-else>
              <div class="row">
                <span
                  >{{ short ? "余寿不足" : "收功耗 " + q.months + " 月"
                  }}<small>余韵只能收取一次</small></span
                >
                <button
                  :disabled="busy || short || !puzzle.solved || !q.available"
                  class="imprint"
                  @click="finish('imprint')"
                >
                  留印 · {{ q.gift }}<small>{{ q.benefit }}</small>
                </button>
                <button
                  :disabled="busy || short || !puzzle.solved || !q.gain"
                  class="refine"
                  @click="finish('refine')"
                >
                  炼化余韵<small>{{
                    q.gain
                      ? (game.realm === 3
                          ? "婴元"
                          : game.realm === 2
                            ? "丹元"
                            : "修为") +
                        " +" +
                        q.gain
                      : "已至瓶颈"
                  }}</small>
                </button>
              </div>
              <CommitmentTiming :game="game" :months="q.months" />
            </template>
          </div>
        </template>
      </section>
    </dialog>
  </Teleport>
</template>
<style scoped>
.call,
.return button {
  padding: 0.52em 0.84em;
  color: #ffe6af;
  background: #112d2cf7;
  border: 1px solid #be9f64;
  border-radius: 4px;
  cursor: pointer;
  font: inherit;
}
.call {
  width: 100%;
  text-align: left;
  margin-bottom: 0.45em;
}
.return {
  padding: 0;
  width: min(92vw, 160vh);
  aspect-ratio: 16/9;
  background: #112428;
  color: #fff2d0;
  border: 1px solid #c1a36c;
  font-size: clamp(14px, 1.29vw, 24px);
}
.return::backdrop {
  background: #041b1bda;
}
section {
  position: absolute;
  inset: 0;
  background: center/cover;
}
.landmarks,
.row {
  display: flex;
  gap: 0.55em;
  align-items: center;
}
.landmarks {
  padding: 1.3% 2%;
  background: #081b1feb;
  font-size: 0.92em;
  overflow: auto;
  white-space: nowrap;
}
.landmarks button:last-child {
  margin-left: auto;
}
.omens {
  padding: 1% 3% 3%;
  text-shadow: 1px 2px 3px #000;
  background: linear-gradient(#081b1feb, #081b1fba, transparent);
}
.omens b {
  font-size: 1.2em;
}
p {
  margin: 0.45em 0;
}
.gesture {
  position: absolute;
  transform: translate(-50%, -50%);
}
.outcome {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 1% 3% 2%;
  background: #081f22f6;
  max-height: 34%;
  overflow: auto;
}
.row + .row {
  margin-top: 0.6em;
  border-top: 1px solid #b89d6077;
  padding-top: 0.6em;
}
.row > *:first-child {
  flex: 1;
}
.row small {
  display: block;
  margin-top: 0.3em;
  font-size: 0.88em;
}
.imprint {
  max-width: 53%;
}
.refine {
  min-width: 18%;
}
.return button:is(:focus-visible, :hover, [aria-pressed="true"]):enabled {
  background: #f7de99;
  color: #112221;
}
.return button:disabled {
  opacity: 0.7;
  cursor: default;
}
</style>
