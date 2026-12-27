<script setup lang="ts">
import { computed, ref } from "vue";
import type { State, Intent } from "../world";
import { tideStudy } from "./tide-study";
import { formatLifeMonths as time } from "../progression/cultivation";
import { studyScore } from "./road-omens";
import { useExplorationSound } from "../presentation/exploration-sound";
import { useSceneScore } from "../presentation/scene-score";
import CommitmentTiming from "../correspondence/CommitmentTiming.vue";
const props = defineProps<{ game: State; busy?: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const q = computed(() => tideStudy(props.game));
const dialog = ref<HTMLDialogElement>();
const mark = ref<number>();
const recall = ref(false);
const found = computed(() => q.value && mark.value === q.value.chapter.answer);
const visible = ref(false),
  join = ref(false);
const { accent, silence } = useExplorationSound();
useSceneScore(
  () =>
    visible.value && q.value
      ? {
          chapter: "practice",
          music: studyScore(q.value.chapter.art)[0],
          dialogue: false,
        }
      : undefined,
  "panel",
);
// A seed rotates the offered answers. Keep named flames over their painted vents.
function tracePosition(label: string, i: number) {
  if (q.value?.chapter.art === "secret-realms/fire-bell") {
    const x = label === "青焰" ? 40 : label === "赤焰" ? 65 : 52;
    return { left: x + "%", top: label === "白焰" ? "40%" : "55%" };
  }
  return { left: [22, 50, 78][i] + "%", top: [44, 33, 48][i] + "%" };
}
function readMark(i: number) {
  mark.value = i;
  if (q.value)
    accent(found.value ? studyScore(q.value.chapter.art)[1] : "false-pivot");
}
function stop() {
  visible.value = false;
  join.value = false;
  silence();
}
function price(take: "core" | "insight") {
  const v = q.value;
  return v
    ? Math.max(0, v.gain(take) - (join.value ? (v.omen?.cost ?? 0) : 0))
    : 0;
}
function take(take: "core" | "insight") {
  const v = q.value;
  if (!v || !found.value || props.busy) return;
  if (join.value && !price(take)) return;
  dialog.value?.close();
  emit("act", {
    type: "tideStudy",
    index: v.index,
    form: v.form,
    mark: v.chapter.answer,
    ...(join.value && v.omen ? { omen: v.omen.id } : {}),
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
      recall = false;
      visible = true;
      join = false;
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
      @close="stop"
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
          <button v-if="q.memory && !found" class="recall" :aria-pressed="recall" @click="recall=!recall">{{recall?q.memory:"凝神回想上一程"}}</button>
        </header>
        <div class="encounter" v-if="found && q.omen">
          <b>{{ q.omen.name }}</b>
          <p>{{ q.omen.sight }}</p>
          <button
            class="accept"
            :aria-pressed="join"
            :disabled="
              !!q.omen.error ||
              Math.max(q.gain('insight'), q.gain('core')) <= q.omen.cost
            "
            @click="
              join = !join;
              if (join) accent(q.omen.cue);
              else silence();
            "
          >
            <strong>{{ join ? "已选 · " : "" }}{{ q.omen.act }}</strong>
            <span>{{ q.omen.benefit }}</span>
            <span class="cost">{{
              q.omen.error ||
              (q.gain("core") <= q.omen.cost
                ? "本程丹元不足"
                : "此行少得丹元 " + q.omen.cost)
            }}</span>
          </button>
          <button
            :aria-pressed="!join"
            @click="
              join = false;
              silence();
            "
          >
            径自赶路
          </button>
        </div>
        <template v-else>
          <button
            v-for="(label, i) in q.chapter.marks"
            :key="label"
            class="trace"
            :style="tracePosition(label, i)"
            :aria-pressed="mark === i"
            @click="readMark(i)"
          >
            {{ label }}
          </button>
        </template>
        <footer>
          <div class="outlook">
            <p role="status">
              {{
                found
                  ? q.chapter.end
                  : mark === undefined
                    ? "循眼前异象探查。选定修行后才会动身。"
                    : q.chapter.wrong
              }}
            </p>
            <small
              >{{
                q.room
                  ? "距瓶颈还差 " + q.room + " 丹元"
                  : "已至瓶颈 · 丹元不再增长"
              }}<template v-if="q.room && q.vaultGain">
                · 过归潮秘境还可得至多
                {{ Math.min(q.room, q.vaultGain) }} 丹元</template
              ></small
            >
          </div>
          <div class="choices">
            <span
              ><b v-if="q.chapter.favored">{{
                q.chapter.favored === "core"
                  ? "丹火旺 · 利纳丹"
                  : "灵台清 · 利悟招"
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
              :disabled="
                busy || !found || !q.canLearn || (join && !price('insight'))
              "
              @click="take('insight')"
            >
              {{ q.style[2] }} · 第{{ q.rank + 1 }}重<template
                v-if="price('insight')"
                >　丹元 +{{ price("insight") }}</template
              ><small>{{
                q.canLearn
                  ? join && !price("insight")
                    ? "本程丹元不足，须先选径自赶路"
                    : q.hint
                  : q.studyError
              }}<template v-if="q.canLearn"> · 神识 {{q.requiredSense}} 起，{{q.lasting}}</template><template v-if="q.next('insight')"> · 接往{{q.next('insight')}}</template></small>
            </button>
            <button
              :disabled="busy || !found || (join && !price('core'))"
              @click="take('core')"
            >
              纳潮入丹<template v-if="price('core')">
                · 丹元 +{{ price("core") }}</template
              >
              <small v-if="join && !price('core')">余力不足</small>
              <small v-else
                >后期闭关 {{ q.fusion.months }} →
                {{ q.fusion.next }} 个月<template v-if="q.next('core')"> · 接往{{q.next('core')}}</template></small
              >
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
  transition: none;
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
header button.recall {float:none;padding:.3em .6em;font-size:.9em}
header b {
  font-size: 1.25em;
}
.encounter {
  position: absolute;
  inset: 41% auto auto 50%;
  transform: translate(-50%, -50%);
  width: 70%;
  max-height: 40%;
  overflow: auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: .5em .9em;
  background: #081f22ed;
  border-block: 1px solid #c7ae76;
  padding: 1.2% 2%;
  text-align: center;
}
.encounter b {
  color: #fad78c;
  font-size: 1.15em;
}
.encounter > :is(b, p) { grid-column: 1 / -1; margin: 0; }
.tide-study .encounter .accept {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: .2em .9em;
  text-align: left;
}
.encounter .accept > * { color: inherit; text-wrap: balance; }
.encounter .cost {
  grid-area: 1 / 2 / 3;
  border-inline-start: 1px solid currentColor;
  padding-inline-start: .9em;
}
@media (max-width: 800px) {
  .tide-study .encounter .accept { grid-template-columns: 1fr; }
  .encounter .cost { grid-area: auto; border: 0; padding: 0; }
}
.encounter button {
  margin: 0;
  line-height: 1.65;
  padding: 0.45em 0.7em;
}
@media (max-width: 1024px), (max-height: 600px) {
  .encounter {
    width: 88%;
    font-size: 12px;
  }
  .encounter p {
    margin: 0.35em 0;
  }
  .tide-study {
    font-size: 12px;
  }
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
  line-height: 1.75;
}
.outlook {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1em;
  margin-bottom: 0.65em;
}
.outlook small {
  margin: 0;
  color: #f2d79d;
}
.outlook p {
  margin: 0;
}
.choices {
  display: grid;
  align-items: center;
  gap: 1em;
  grid-template-columns: 1fr 2fr 1.25fr;
  line-height: 1.55;
}
small {
  display: block;
  font-size: 0.88em;
  margin-top: 0.35em;
}
</style>
