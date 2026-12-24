<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { State } from "../world";
import { nascentJourneyQuote, type NascentJourneyAction } from "./rules";
import { skyTrial } from "./sky-trial";
import { challenger, weave } from "./sky-weave";
import { nextSky, secretAt, skyGain, skyMaterial } from "./sky-road";

const props = defineProps<{ game: State; busy: boolean; room?: boolean }>();
const emit = defineEmits<{
  act: [intent: { type: "nascentJourney"; action: NascentJourneyAction }];
}>();
const j = computed(() => props.game.nascentJourney);
const site = computed(() => nextSky(j.value));
const scene = computed(() => site.value && secretAt(site.value));
const awaiting = ref(false);
const receipt = ref("");
watch(
  () => props.game.month,
  () => {
    receipt.value = awaiting.value ? j.value.note : "";
    awaiting.value = false;
  },
);
const trace = ref<number[]>([]);
const hidden = ref(false);
const contest = ref<number>();
const rival = computed(() =>
  hidden.value && site.value === "lastStep" && world.value?.solved
    ? challenger(props.game)
    : undefined,
);
const trial = computed(
  () =>
    site.value &&
    skyTrial(props.game, site.value, hidden.value ? trace.value : []),
);
function unavailable(i: number) {
  return !!(
    hidden.value &&
    trial.value &&
    site.value &&
    (trial.value.solved ||
      !skyTrial(props.game, site.value, [...trace.value, i]))
  );
}
const world = computed(
  () =>
    trial.value ?? (site.value && weave(props.game, site.value, trace.value)),
);
const months = computed(
  () => site.value && nascentJourneyQuote(props.game, site.value).months,
);
const ready = computed(() =>
  hidden.value
    ? !!world.value?.solved
    : trace.value.length === scene.value?.path.length,
);
function switchPath() {
  contest.value = undefined;
  hidden.value = !hidden.value;
  trace.value = [];
}
const dialog = ref<HTMLDialogElement>();
const visible = computed(
  () => site.value && !nascentJourneyQuote(props.game, site.value).error,
);
function show() {
  if (!visible.value || props.busy) return;
  receipt.value = "";
  trace.value = [];
  contest.value = undefined;
  hidden.value = false;
  dialog.value?.showModal();
}
defineExpose({ show });
function mark(i: number) {
  contest.value = undefined;
  if (hidden.value && trial.value) {
    if (!unavailable(i)) trace.value.push(i);
    return;
  }
  const at = trace.value.indexOf(i);
  if (at >= 0) trace.value.splice(at, hidden.value ? 1 : trace.value.length);
  else if (
    hidden.value ||
    (scene.value && trace.value.length < scene.value.path.length)
  )
    trace.value.push(i);
}
const steps = computed(() => trace.value.map((i) => scene.value!.signs[i]!));
const last = computed(() => steps.value.at(-1));
function enter() {
  if (
    !site.value ||
    !visible.value ||
    props.busy ||
    (rival.value && contest.value === undefined) ||
    !ready.value
  )
    return;
  awaiting.value = !!props.room;
  dialog.value?.close();
  emit("act", {
    type: "nascentJourney",
    action: {
      kind: site.value,
      trace: [...trace.value],
      ...(hidden.value
        ? {
            weave: true as const,
            ...(trial.value ? { trial: true as const } : {}),
            ...(rival.value ? { contest: contest.value } : {}),
          }
        : {}),
    },
  });
}
</script>
<template>
  <button
    v-if="room && visible"
    class="wander"
    :disabled="busy"
    @click.stop="show"
  >
    元婴出窍 · {{ scene?.name }}
  </button>
  <button
    v-if="room && receipt"
    class="wander receipt"
    aria-label="收起神游见闻"
    @click.stop="receipt = ''"
  >
    {{ receipt }}　×
  </button>
  <Teleport to="body">
    <dialog
      ref="dialog"
      aria-label="元婴出窍"
      class="sky-road"
      @keydown.stop
      @click.stop
    >
      <section
        v-if="site && scene"
        :style="{ backgroundImage: 'url(/art/' + scene.art + '.webp)' }"
      >
        <div class="omen">
          <b>神游界外　·　{{ scene.name }}</b>
          <button @click="dialog?.close()">收念归窍</button>
          <button v-if="world" class="branch" @click="switchPath">
            {{ hidden ? "循原路" : world.name + " · " + world.verb }}
          </button>
          <p>{{ hidden ? world?.clue : scene.clue }}</p>
        </div>
        <svg
          v-if="!hidden"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polyline
            :points="'50,77 ' + steps.map((s) => s[2] + ',' + s[3]).join(' ')"
            fill="none"
            stroke="#ffe39d"
            stroke-width=".25"
            stroke-dasharray=".7 .45"
          />
        </svg>
        <i
          v-if="!rival"
          :style="{
            left: (last?.[2] ?? 50) + '%',
            top: (last?.[3] ?? 77) + '%',
          }"
        ></i>
        <button
          v-for="([name, reading, x, y], i) in scene.signs"
          :key="name"
          class="sign"
          :inert="!!rival"
          :disabled="unavailable(i)"
          :class="{ lit: hidden && world?.lit(i) }"
          :style="{ left: x + '%', top: y + '%' }"
          :aria-pressed="trace.includes(i)"
          @click="mark(i)"
        >
          <b v-if="hidden && trial">{{ trial.labels[i] }}</b>
          <b v-else
            >{{
              hidden
                ? i + 1 + " · " + (world?.lit(i) ? "明" : "暗") + " · "
                : trace.includes(i)
                  ? trace.indexOf(i) + 1 + " · "
                  : ""
            }}{{ name }}</b
          >
          <span>{{ hidden && trial ? trial.notes[i] : reading }}</span>
        </button>
        <div class="duel" v-if="rival">
          <b>人界尽头 · 最后一合</b>
          <p>{{ rival.tell }}</p>
          <button
            v-for="(answer, i) in rival.answers"
            :key="answer"
            :aria-pressed="contest === i"
            @click="contest = i"
          >
            {{ answer }}
          </button>
          <p>失手耗去本次年月，可再来。也可收手，循原路过门。</p>
        </div>
        <div class="seal">
          <div>
            <b v-if="hidden">{{
              rival
                ? "胜过青衣人可得归乡锚"
                : ready
                  ? "已成 · 可得" + world?.prize
                  : world?.hint
            }}</b>
            <b v-else>{{
              steps.map((s) => s[0]).join(" → ") ||
              "循异象点选" + scene.path.length + "处落脚点"
            }}</b>
            <span
              >{{
                skyGain(j, site)
                  ? "走通可得婴元 +" + skyGain(j, site)
                  : "婴元已满"
              }}　{{ skyMaterial(j, site) }}　{{
                hidden
                  ? site === "lastStep" || (j.skyFinds?.length ?? 0) >= 3
                    ? "助力叩门"
                    : "后续神游省一月"
                  : "迷途亦耗 " + months + " 月"
              }}
            </span>
          </div>
          <button
            :disabled="!steps.length"
            @click="
              contest = undefined;
              trace.pop();
            "
          >
            退一步
          </button>
          <button
            :disabled="busy || (!!rival && contest === undefined) || !ready"
            @click="enter"
          >
            循迹破界 · {{ months }} 月
          </button>
        </div>
      </section>
    </dialog>
  </Teleport>
</template>
<style scoped>
.wander,
.sky-road button {
  background: #102826ed;
  border: 1px solid #b89b61;
  color: #ffe9b1;
  cursor: pointer;
  padding: 0.5em 0.9em;
  font: inherit;
  border-radius: 4px;
}
.wander {
  position: absolute;
  top: 32%;
  left: 14%;
  z-index: 4;
  pointer-events: auto;
}
.wander.receipt {
  left: 32%;
  top: auto;
  bottom: 21%;
  max-width: 40%;
  line-height: 1.6;
  text-align: left;
}
.sky-road {
  padding: 0;
  color: #fff6da;
  background: #0e2326;
  width: min(96vw, 166vh);
  height: min(54vw, 93.375vh);
  margin: auto;
  border: 1px solid #bb9d5d;
  font: clamp(13px, min(1.28vw, 2.25vh), 22px)/1.5 serif;
}
.sky-road::backdrop {
  background: #031518eb;
}
section,
svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
}
.omen,
.seal {
  position: absolute;
  left: 0;
  right: 0;
  padding: 1.5% 3%;
  background: linear-gradient(#081a22fa, #081a22b0, transparent);
  text-shadow: 0 2px 3px #000;
}
.omen {
  padding-bottom: 5%;
}
.omen b {
  font-size: 1.4em;
  color: #ffdfa1;
}
.omen button {
  float: right;
}
p {
  margin: 0.4em 14% 0 0;
}
svg,
i {
  pointer-events: none;
}
i {
  position: absolute;
  width: 9%;
  aspect-ratio: 1;
  transform: translate(-50%, -98%);
  background: url(/art/horizon-cinema/soul.webp) left center/200% auto no-repeat;
  filter: drop-shadow(0 0 10px #ffcf61);
  transition:
    left 0.5s,
    top 0.5s;
}
.sky-road .sign {
  position: absolute;
  transform: translate(-50%, -10%);
  width: 24%;
  text-align: center;
  box-shadow: 0 5px 20px #0006;
}
span {
  display: block;
  color: #f1e7d3;
  font-size: 0.92em;
}
.sky-road button:is(:hover, :focus-visible, [aria-pressed="true"]):enabled,
.sky-road .seal button:last-child:enabled {
  background: #674020f5;
  border-color: #ffdf97;
  box-shadow: 0 0 18px #f9ce785a;
}
.sky-road button:disabled {
  opacity: 0.65;
  cursor: default;
}
.seal {
  bottom: 0;
  display: flex;
  gap: 1%;
  align-items: center;
  background: #0a211ff5;
  border-top: 1px solid #978355;
}
.seal div {
  flex: 1;
}
.seal b {
  color: #fadb94;
}
@media (prefers-reduced-motion: reduce) {
  i {
    transition: none;
  }
}
@media (max-width: 880px) {
  .sky-road {
    height: 95vh;
  }
  .sky-road .sign {
    width: 29%;
    padding: 0.25em;
  }
  .seal {
    padding: 1%;
  }
}
.sky-road .sign.lit {
  box-shadow: 0 0 25px #ffcb67;
  background: #634310e6;
  border: 2px solid #ffe49a;
}
.omen .branch {
  margin-right: 1em;
  color: #a9f6d2;
}
.duel {
  position: absolute;
  top: 46%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: min(80%, 34em);
  background: #0a2325f7;
  padding: 1.25em;
  border: 1px solid #cbaa68;
  line-height: 1.55;
}
.duel p {
  margin: 0.6em 0;
}
.duel button {
  margin-right: 0.5em;
}
.sky-road .duel button[aria-pressed="true"]:enabled {
  background: #f4d79c;
  color: #102524;
}
.sign[inert] {
  visibility: hidden;
}
</style>
