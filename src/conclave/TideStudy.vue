<script setup lang="ts">
import { computed, ref } from "vue";
import type { State, Intent } from "../world";
import { combatUnit } from "../combat";
import { tideStudy } from "./tide-study";
import { formatLifeMonths as time } from "../progression/cultivation";
import CommitmentTiming from "../correspondence/CommitmentTiming.vue";
const props = defineProps<{ game: State; busy?: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const q = computed(() => tideStudy(props.game));
const dialog = ref<HTMLDialogElement>();
const mark = ref<number>();
const found = computed(() => q.value && mark.value === q.value.chapter.answer);
function take(take: "core" | "insight") {
  const v = q.value;
  if (!v || !found.value || props.busy) return;
  dialog.value?.close();
  emit("act", {
    type: "tideStudy",
    index: v.index,
    form: v.form,
    mark: v.chapter.answer,
    take,
  });
}
</script>
<template>
  <button
    v-if="q"
    class="trip"
    :disabled="busy"
    @click="
      mark = undefined;
      dialog?.showModal();
    "
  >
    候会云游 · {{ q.chapter.name }}　{{ time(q.months) }} ›
  </button>
  <Teleport to="body">
    <dialog
      class="tide-study"
      ref="dialog"
      aria-label="候会云游"
      @click.stop
      @keydown.stop
    >
      <section
        v-if="q"
        :class="{ furnace: q.chapter.art === 'golden-core/herbal-furnace-v1' }"
        :style="{ '--place': 'url(/art/' + q.chapter.art + '.webp)' }"
      >
        <header>
          <button @click="dialog?.close()">收念 · 不耗时</button>
          <b
            >{{ q.index + 1 }} / 3　{{ q.chapter.name }}　·　{{ q.style[0] }}</b
          >
          <p>{{ q.chapter.clue }}</p>
        </header>
        <button
          v-for="(label, i) in q.chapter.marks"
          :key="label"
          class="trace"
          :style="{ left: [22, 50, 78][i] + '%', top: [44, 33, 48][i] + '%' }"
          :aria-pressed="mark === i"
          @click="mark = i"
        >
          {{ label }}
        </button>
        <footer>
          <p role="status">
            {{
              found
                ? q.chapter.end
                : mark === undefined
                  ? "循眼前异象探查。选定修行后才会动身。"
                  : q.chapter.wrong
            }}
          </p>
          <div class="choices">
            <span
              ><b v-if="q.chapter.favored">{{
                q.chapter.favored === "core"
                  ? "潮火旺 · 利纳丹"
                  : "潮音清 · 利悟招"
              }}</b>
              <small
                >此行 {{ time(q.months) }} ·
                {{
                  q.remaining === q.months
                    ? "归来恰逢会期"
                    : "归来距开场 " + time(q.remaining - q.months)
                }}</small
              ></span
            >
            <button
              :disabled="busy || !found || !q.canLearn"
              @click="take('insight')"
            >
              {{ q.style[2] }} · 第{{ q.rank + 1 }}重　丹元 +{{
                q.gain("insight")
              }}<small>{{
                q.canLearn
                  ? "会谷第 2 " +
                    (q.rank ? "至 " + (q.rank + 2) + " " : "") +
                    "合 · " +
                    q.style[3].replace(/\d+/g, (n) =>
                      String(Number(n) * combatUnit(game.realm)),
                    )
                  : "须换回初次悟招的功法"
              }}</small>
            </button>
            <button
              :disabled="busy || !found || !q.gain('core')"
              @click="take('core')"
            >
              纳潮入丹 · 丹元 +{{ q.gain("core")
              }}<small>{{
                q.gain("core") ? "舍去本次悟招" : "已至瓶颈"
              }}</small>
            </button>
          </div>
          <CommitmentTiming :game="game" :months="q.months" />
        </footer>
      </section>
    </dialog>
  </Teleport>
</template>
<style scoped>
.trip,
.tide-study button {
  color: #ffe5ac;
  background: #112d2cf5;
  border: 1px solid #b89d60;
  border-radius: 4px;
  padding: 0.55em 0.9em;
  font: inherit;
  cursor: pointer;
}
.trip {
  width: 100%;
  text-align: left;
}
.tide-study {
  padding: 0;
  width: min(92vw, 160vh);
  aspect-ratio: 16/9;
  border: 1px solid #ccae78;
  background: #122628;
  color: #fff2d0;
  font-size: clamp(14px, 1.3vw, 24px);
}
.tide-study::backdrop {
  background: #031519dd;
}
section {
  position: absolute;
  inset: 0;
  background: var(--place) center/cover;
}
section.furnace {
  background:
    var(--place) center 55% / auto 48% no-repeat,
    linear-gradient(#10212088, #10212077),
    url(/art/outer-sea/ferry.webp) center/cover;
}
header,
footer {
  display: block;
  font: inherit;
  height: auto;
  text-align: left;
  position: absolute;
  inset: 0 0 auto;
  padding: 2% 3%;
  background: linear-gradient(#081f22fa, #081f22bc, transparent);
  text-shadow: 1px 2px 3px #000;
}
header button {
  float: right;
}
header b {
  font-size: 1.25em;
}
.trace {
  position: absolute;
  transform: translate(-50%, -50%);
  white-space: nowrap;
}
.tide-study button:is(:hover, :focus-visible, [aria-pressed="true"]):enabled {
  color: #17211f;
  background: #f7de99;
}
.tide-study button:disabled {
  opacity: 0.64;
  cursor: default;
}
footer {
  inset: auto 0 0;
  background: #091f20f5;
  max-height: 38%;
  overflow: auto;
}
p {
  margin: 0.65em 0;
  line-height: 1.5;
}
.choices {
  display: grid;
  align-items: center;
  gap: 1em;
  grid-template-columns: 1fr 2fr 1.25fr;
}
small {
  display: block;
  font-size: 0.88em;
  margin-top: 0.35em;
}
</style>
