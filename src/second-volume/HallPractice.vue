<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { heroPoseArt } from "../presentation/art";
import { headName } from "../household/head";
import { sceneFigure } from "./attire";
import type { State } from "../world";
import { relicArt, type Art } from "../high-realms/hall-practice";
import { schools, example, imitate, type Hands } from "../high-realms/teaching";
import { useRoadSound } from "./road-sound";

type Action = { id: string; text: string; hint: string; blocked: string };
const props = defineProps<{
  game: State;
  actions: readonly Action[];
  locked: boolean;
}>();
const emit = defineEmits<{ take: [id: string] }>();
const sound = useRoadSound();
const main = computed(() => props.game.journey.main as Art);
const school = computed(() => schools[main.value]);
const road = computed(() => props.game.high?.homeward);
const options = computed(() =>
  props.actions.filter((a) => a.id.startsWith("road-tutor")),
);
const node = computed(() => road.value?.path?.at(-1)?.split(":")[1] ?? "start");
const power = computed(() => options.value[0]?.id === "road-tutorHush");
const show = computed(() => options.value[0]?.id === "road-tutorShowRight");
const follow = computed(() => options.value[0]?.id === "road-tutorFreeRight");
const editing = computed(() => show.value || follow.value);
const mirror = computed(
  () => !!road.value?.path?.includes("tutorMirror:release"),
);
const tool = computed(
  () => road.value?.relic as keyof typeof relicArt | undefined,
);
const recipient = computed(() =>
  tool.value ? sceneFigure(props.game, headName(props.game)) : undefined,
);
const solo = computed(() => node.value === "solo");
const result = computed(() =>
  node.value === "cast"
    ? { tideSeal: "water", tideBlade: "slash", spiritPearl: "glow" }[
        tool.value!
      ]
    : "",
);
const schoolEffect = computed(
  () => ({ blade: "slash", spring: "vine", breath: "scaleDew" })[main.value],
);
const cue = computed(() =>
  main.value === "blade"
    ? "sword-passing"
    : main.value === "spring"
      ? "water-drop"
      : "routine-cultivate",
);
const hall = ref<HTMLElement>();
const pressure = ref(7);
const hand = ref(0);
const reply = ref("");
const teaching = ref(false);
const playback = ref(false);
const misstep = ref(false);
const taught = ref<Hands[]>(example(main.value));
const draft = ref<Hands[]>([]);
const rehearsed = ref<boolean[]>([]);
const move = computed(() => school.value.moves[hand.value]!);
const strength = computed(() => draft.value[hand.value]!);
const stand = computed(() => !show.value && !(follow.value && !playback.value));
const master = computed(() =>
  heroPoseArt(props.game, stand.value ? "idle" : main.value),
);
const pose = computed(() => hand.value + 1);
const breath = computed(() =>
  pressure.value > 2
    ? "我抬不起手……"
    : pressure.value
      ? "我看清您的手了！"
      : "怎么连气息也没了？",
);
const pupilPlaying = computed(
  () => follow.value || solo.value || (power.value && pressure.value <= 2),
);
const line = computed(() => {
  if (power.value) return reply.value || breath.value;
  if (teaching.value) return school.value.teach;
  if (editing.value) return reply.value || move.value.task;
  return "";
});
const reduced = globalThis.matchMedia?.(
  "(prefers-reduced-motion: reduce)",
)?.matches;
let timer: ReturnType<typeof setTimeout> | undefined;
function stop() {
  if (timer !== undefined) clearTimeout(timer);
  timer = undefined;
  playback.value = false;
}
function take(a = options.value[0]) {
  if (props.locked || !a || a.blocked) return;
  stop();
  emit("take", a.id);
}
function hush() {
  if (pressure.value === 0 || pressure.value > 2) {
    reply.value = pressure.value
      ? "再收些威压，我的手还在颤。"
      : "给我留一点可循的气息。";
    sound("stone-echo");
    return;
  }
  take();
}
function reset() {
  stop();
  misstep.value = false;
  reply.value = "";
  teaching.value = false;
  pressure.value = node.value === "powerEarly" ? 0 : 7;
  rehearsed.value = [];
  draft.value = follow.value
    ? imitate(main.value, taught.value, mirror.value ? "mirror" : "half")
    : school.value.moves.map((m) => [...m.novice] as Hands);
  hand.value = follow.value ? 1 : 0;
}
watch(node, reset, { immediate: true });
watch(
  () => props.locked,
  (locked) => {
    if (locked) {
      stop();
      drag = undefined;
    }
  },
);
onBeforeUnmount(stop);

function focusFirst() {
  void nextTick(() =>
    hall.value
      ?.querySelector<HTMLElement>("[data-tutor-first]:enabled")
      ?.focus({ preventScroll: true }),
  );
}
function select(n: number) {
  if (props.locked) return;
  stop();
  misstep.value = false;
  reply.value = "";
  hand.value = n;
}
function tune(side: 0 | 1, value: number) {
  if (props.locked) return;
  stop();
  misstep.value = false;
  reply.value = "";
  const amount = Math.max(0, Math.min(5, value));
  if (strength.value[side] !== amount) rehearsed.value[hand.value] = false;
  strength.value[side] = amount;
}
function fault(n: number) {
  return school.value.moves[n]!.fault(...draft.value[n]!);
}
function fail(n: number) {
  select(n);
  misstep.value = true;
  reply.value = fault(n);
  sound("stone-echo");
}
function rehearse() {
  if (props.locked) return;
  const current = hand.value;
  if (fault(current)) return fail(current);
  rehearsed.value[current] = true;
  sound(cue.value);
  const next = draft.value.findIndex((_, n) => !!fault(n));
  if (next !== -1) {
    select(next);
    reply.value =
      "“" + school.value.moves[current]!.learned + "” " + move.value.task;
  } else {
    reply.value = follow.value
      ? "“您把手放开，三手我自己来！”"
      : "“能连起来再给我看一遍么？”";
  }
}
// Run the actual arrangement, stopping at the first unstable gesture. The
// player can interrupt, correct one movement or finish the run immediately.
function run() {
  if (props.locked) return;
  const skip = reduced || playback.value;
  stop();
  misstep.value = false;
  const miss = draft.value.findIndex((_, n) => !!fault(n));
  const end = () => {
    if (miss !== -1) {
      for (let n = 0; n < miss; n++) rehearsed.value[n] = true;
      return fail(miss);
    }
    if (show.value)
      taught.value = draft.value.map((pair) => [...pair] as Hands);
    take();
  };
  if (skip) return end();
  playback.value = true;
  const play = (n: number) => {
    if (n === 3 || n === miss) return end();
    if (n > 0) rehearsed.value[n - 1] = true;
    hand.value = n;
    reply.value = move.value.learned;
    if (n < 2) sound(cue.value);
    timer = setTimeout(() => play(n + 1), 950);
  };
  play(0);
}
let drag:
  | { id: number; y: number; start: number; side: 0 | 1; unit: number }
  | undefined;
function startDrag(e: PointerEvent, side: 0 | 1) {
  if (props.locked || !e.isPrimary || e.button !== 0 || !hall.value) return;
  const target = e.currentTarget as HTMLElement;
  target.focus({ preventScroll: true });
  target.setPointerCapture(e.pointerId);
  drag = {
    id: e.pointerId,
    y: e.clientY,
    start: strength.value[side],
    side,
    unit: hall.value.clientHeight * 0.045,
  };
}
function pull(e: PointerEvent) {
  if (!drag || e.pointerId !== drag.id) return;
  const value = drag.start + Math.round((drag.y - e.clientY) / drag.unit);
  if (value !== strength.value[drag.side]) tune(drag.side, value);
}
function key(e: KeyboardEvent, side: 0 | 1) {
  const delta = e.key === "ArrowDown" ? -1 : e.key === "ArrowUp" ? 1 : 0;
  if (
    !delta &&
    !["ArrowLeft", "ArrowRight", "Home", "End", "Enter", " "].includes(e.key)
  )
    return;
  e.preventDefault();
  if (delta) tune(side, strength.value[side] + delta);
  else if (e.key === "Home" || e.key === "End")
    tune(side, e.key === "Home" ? 0 : 5);
  else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    const at = e.key === "ArrowLeft" ? 0 : 1;
    hall.value
      ?.querySelector<HTMLElement>('[data-stream="' + at + '"]')
      ?.focus();
  } else if (!e.repeat) {
    if (e.key === " ") run();
    else rehearse();
  }
}
function stepBack() {
  teaching.value = true;
  sound("cloth-lift", 0.1);
  focusFirst();
}
</script>

<template>
  <section
    ref="hall"
    class="lesson"
    aria-label="演法台传功"
    :data-school="main"
    :data-phase="node"
    :class="{ passing: teaching, playing: playback, misstep }"
    @keydown.space.stop
    @keydown.enter.stop
    @keyup.space.stop
  >
    <div class="actors" aria-hidden="true">
      <i class="shadow left"></i><i class="shadow right"></i>
      <img v-if="stand" :src="master" class="elder" alt="" />
      <div
        v-else
        class="teacher"
        :style="{
          backgroundImage: 'url(' + master + ')',
          backgroundPosition:
            (pose % 2) * 100 + '% ' + Math.floor(pose / 2) * 100 + '%',
        }"
      ></div>
      <img
        v-if="recipient"
        class="elder successor"
        :class="{ flip: recipient.mirror }"
        :src="recipient.src"
        alt=""
      />
      <div
        v-else
        class="pupil"
        :class="{
          bowed: power && pressure > 2,
          watching: !pupilPlaying,
          casting: pupilPlaying,
        }"
      ></div>
      <div v-if="teaching" class="pupil younger"></div>
      <template v-if="tool">
        <img
          class="relic"
          :class="{ cast: result, glowing: result === 'glow' }"
          :src="relicArt[tool]"
          alt=""
        />
        <img
          v-if="result && result !== 'glow'"
          :key="node"
          class="gift-effect"
          :src="'/art/scene-signs/' + result + '.webp'"
          alt=""
        />
      </template>
      <template v-else-if="!editing">
        <img
          :key="String(teaching)"
          class="sample"
          :class="{ complete: solo, failing: power }"
          :src="'/art/scene-signs/' + schoolEffect + '.webp'"
          alt=""
        />
        <img
          v-if="main === 'blade'"
          :key="'echo' + teaching"
          class="sample twin"
          :class="{ complete: solo, failing: power }"
          src="/art/scene-signs/slash.webp"
          alt=""
        />
        <img
          v-if="solo && main === 'spring'"
          class="dew"
          src="/art/scene-signs/stoneSeed.webp"
          alt=""
        />
        <img
          v-if="power"
          class="aura"
          src="/art/scene-signs/wind.webp"
          :style="{ opacity: pressure / 12 }"
          alt=""
        />
      </template>
    </div>
    <div
      v-if="line"
      :key="line"
      class="line"
      :class="{ speech: power || teaching || playback || misstep }"
      role="status"
    >
      {{ line }}
    </div>
    <template v-if="editing">
      <div
        v-for="side in [0, 1] as const"
        :key="side"
        class="hand"
        :class="{ second: side === 1 }"
      >
        <button
          type="button"
          role="slider"
          :data-stream="side"
          :data-tutor-first="side === 0 || undefined"
          :aria-label="school.parts[side]"
          aria-valuemin="0"
          aria-valuemax="5"
          :aria-valuenow="strength[side]"
          :aria-valuetext="strength[side] + '分'"
          class="stream"
          :disabled="locked"
          @keydown="key($event, side)"
          @pointerdown="startDrag($event, side)"
          @pointermove="pull"
          @lostpointercapture="drag = undefined"
          @pointerup="drag = undefined"
          @pointercancel="drag = undefined"
          @contextmenu.prevent
          :style="{ '--amount': strength[side] }"
        >
          <img
            :src="'/art/scene-signs/' + school.signs[side] + '.webp'"
            alt=""
          />
        </button>
        <div class="amount">
          <button
            type="button"
            :aria-label="'减弱' + school.parts[side]"
            @click="tune(side, strength[side] - 1)"
            :disabled="locked || !strength[side]"
          >
            −
          </button>
          <span>{{ school.parts[side] }} {{ strength[side] }}分</span>
          <button
            type="button"
            :aria-label="'增强' + school.parts[side]"
            @click="tune(side, strength[side] + 1)"
            :disabled="locked || strength[side] === 5"
          >
            ＋
          </button>
        </div>
      </div>
    </template>
    <div :key="node" class="controls">
      <template v-if="power">
        <label class="power">
          <span>敛去威压</span>
          <input
            data-tutor-first
            type="range"
            v-model.number="pressure"
            min="0"
            max="7"
            :disabled="locked"
            @input="reply = ''"
            @keydown.enter.prevent="hush"
            aria-label="保留的灵力"
          />
          <output>留 {{ pressure }} 缕</output>
        </label>
        <button type="button" :disabled="locked" @click="hush">
          给他演一遍
        </button>
        <small>拖动或按 ← → 收敛灵力，留意他的手</small>
      </template>
      <template v-else-if="editing">
        <button
          v-for="(m, n) in school.moves"
          type="button"
          class="pose"
          :key="m.name"
          :class="{ learned: rehearsed[n] }"
          :aria-pressed="hand === n"
          :disabled="locked"
          @click="select(n)"
        >
          {{ m.name }}{{ rehearsed[n] ? (show ? " · 成" : " · 会了") : "" }}
        </button>
        <button
          type="button"
          :disabled="locked"
          class="single"
          @click="rehearse"
        >
          {{ show ? "试这一手" : "扶他一手" }}
        </button>
        <button type="button" :disabled="locked" class="run" @click="run">
          {{ playback ? "看结果" : show ? "连演三式" : "撤手试演" }}
        </button>
        <small
          >上下拖动{{ school.parts.join("、") }}调劲　← → 换手　↑ ↓
          调劲　回车试一手　空格{{ show ? "连演" : "撤手" }}</small
        >
      </template>
      <button
        v-else-if="solo && !teaching"
        type="button"
        class="teach"
        data-tutor-first
        :disabled="locked"
        @click="stepBack"
      >
        退到台下，让他教同门
      </button>
      <template v-else>
        <button
          v-for="(a, i) in options"
          :key="a.id"
          type="button"
          :data-id="a.id"
          :data-tutor-first="i === 0 || undefined"
          :disabled="locked || !!a.blocked"
          @click="take(a)"
        >
          {{ a.text }}<span v-if="a.hint">{{ a.hint }}</span>
        </button>
      </template>
    </div>
  </section>
</template>
<style scoped>
.lesson {
  position: absolute;
  inset: 0;
  z-index: 6;
  container-type: size;
  pointer-events: none;
  user-select: none;
}
.actors {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}
.teacher,
.pupil,
.elder,
.shadow {
  position: absolute;
  bottom: 18%;
  transform: translateX(-50%);
  left: 17%;
}
.teacher,
.pupil,
.elder {
  z-index: 1;
}
.shadow {
  width: 15%;
  height: 2.8%;
  background: radial-gradient(ellipse, #23190785, transparent 70%);
}
.teacher {
  height: min(52%, 23cqw);
  aspect-ratio: 2;
  background-size: 200% 200%;
  filter: drop-shadow(2px 6px 5px #01141066);
}
.elder {
  height: 51%;
  max-width: 30%;
  object-fit: contain;
  object-position: bottom;
}
.pupil,
.right,
.successor {
  left: 83%;
}
.successor {
  height: 49%;
}
.pupil {
  height: min(44%, 21cqw);
  aspect-ratio: 1;
  background: url("/art/sect-return/disciples.webp") 50% 0 / 300% 200%;
  filter: drop-shadow(2px 6px 4px #01141066);
}
.pupil,
.successor.flip {
  transform: translateX(-50%) scaleX(-1);
}
.pupil.watching {
  background-position: 0 0;
}
.pupil.bowed {
  background-position: 100% 0;
}
.pupil.casting::after {
  content: "";
  position: absolute;
  top: 16%;
  left: 54%;
  width: 21%;
  aspect-ratio: 1;
  background: radial-gradient(
    #fffde7 1%,
    #ffe290ba 18%,
    #87ebdf55 40%,
    transparent 68%
  );
  animation: pulse 0.8s ease-in-out infinite alternate;
}
[data-phase="solo"] .pupil.casting::after {
  animation: cast-light 1.5s ease-out both;
}
[data-phase="solo"] .pupil {
  animation: practice 1.4s steps(1, end) both;
}
.sample,
.echo,
.relic,
.gift-effect,
.dew {
  position: absolute;
  object-fit: contain;
  left: 50%;
  top: 48%;
  width: 18%;
  height: 24%;
  pointer-events: none;
  filter: drop-shadow(0 0 10px #d9feec99);
  --stage: 2;
  --power: 1;
}
.sample {
  transform: translate(-50%, -45%) scale(calc(0.43 + var(--stage) * 0.19));
  transition:
    transform 0.28s,
    opacity 0.28s;
}
.sample.twin {
  margin-top: 3%;
  rotate: 12deg;
}
.sample.complete {
  left: 60%;
  top: 47%;
  transform: translate(-50%, -50%) scaleX(-1);
  animation: finish 1.3s ease-out both;
}
.sample.twin.complete {
  top: 40%;
  margin-top: 0;
  rotate: -20deg;
  animation-delay: 0.22s;
}
[data-school="spring"] .sample.complete {
  animation-name: bloom;
  transform-origin: bottom;
  height: 33%;
  top: 49%;
}
[data-school="breath"] .sample {
  width: 12%;
  margin-top: calc((2 - var(--stage)) * 3%);
}
[data-school="breath"] .sample.complete {
  animation: float 2.7s ease-in-out infinite;
}
.dew {
  left: 57%;
  top: 34%;
  width: 6%;
  height: 9%;
  animation: dew 1.95s ease-out both;
}
.relic {
  left: 44%;
  top: 48%;
  width: 12%;
  height: 19%;
  filter: drop-shadow(0 2px 7px #182223ba);
}
.relic.cast {
  transform: translate(88%, -54%);
  animation: offer 1.55s ease-in-out both;
}
.relic.glowing {
  filter: drop-shadow(0 0 1em #fffeb7);
  animation:
    offer 1.55s ease-in-out both,
    shine 1.4s ease-in-out infinite alternate;
}
.gift-effect {
  left: 33%;
  top: 41%;
  width: 21%;
  animation: gift 1.6s ease-out both;
}
.controls {
  position: absolute;
  bottom: 2%;
  left: 50%;
  transform: translateX(-50%);
  max-width: 96%;
  min-width: min(42em, 94%);
  padding: 0.55em 1em;
  display: flex;
  gap: 0.4em;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  border-radius: 8px;
  pointer-events: auto;
  background: linear-gradient(
    95deg,
    transparent,
    #082321ed 9%,
    #102925f7 91%,
    transparent
  );
  font-size: clamp(14px, min(1.45cqw, 2.75cqh), 22px);
  line-height: 1.45;
  color: #fff6d9;
}
.lesson .controls button {
  touch-action: manipulation;
  white-space: nowrap;
  min-height: 2.5em;
  padding: 0.28em 0.8em;
  background: #102e2d;
  border: 1px solid #e0be7d9e;
  border-radius: 5px;
  color: #ffebbb;
  font: inherit;
  cursor: pointer;
}
.lesson .controls button:hover:not(:disabled),
.lesson .controls button:focus-visible,
.power input:focus-visible {
  outline: 2px solid #f6dba0;
  outline-offset: 2px;
}
.lesson .controls button:disabled {
  opacity: 0.55;
  cursor: default;
}
.lesson .controls button span {
  display: block;
  font-size: 0.84em;
  color: #ffedd2;
}
.power {
  display: flex;
  gap: 0.35em;
  align-items: center;
  justify-content: center;
}
.power input {
  accent-color: #fbd687;
  min-height: 2em;
  width: clamp(6em, 16cqw, 17em);
  cursor: pointer;
}
.power output {
  color: #ffda88;
  min-width: 4em;
  text-align: center;
}
small {
  color: #f1e3bd;
  width: 100%;
  text-align: center;
  font-size: 0.86em;
}
@keyframes practice {
  0%,
  15% {
    background-position: 0 0;
  }
  22%,
  100% {
    background-position: 50% 0;
  }
}
@keyframes cast-light {
  0%,
  21% {
    opacity: 0;
  }
  34% {
    opacity: 1;
    transform: scale(1.25);
  }
  100% {
    opacity: 0;
    transform: translateX(60%) scale(0.75);
  }
}
@keyframes shine {
  from {
    filter: drop-shadow(0 0 0.3em #deffda);
  }
  to {
    filter: drop-shadow(0 0 1.5em #fffeb7) brightness(1.25);
  }
}
@keyframes pulse {
  from {
    opacity: 0.5;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1.03);
  }
}
@keyframes finish {
  0% {
    opacity: 0.1;
    transform: translate(0, 26%) scale(-0.23, 0.23);
  }
  68% {
    opacity: 1;
    transform: translate(-80%, -50%) scale(-1.22, 1.22);
  }
}
@keyframes bloom {
  0% {
    opacity: 0.2;
    transform: translate(-35%, -48%) scale(-0.25, 0.18);
  }
  75% {
    transform: translate(-50%, -50%) scale(-1.03, 1.07);
  }
}
@keyframes float {
  0%,
  100% {
    transform: translate(-50%, -50%) rotate(-16deg);
  }
  52% {
    transform: translate(-48%, -10%) rotate(8deg);
  }
}
@keyframes dew {
  0%,
  65% {
    opacity: 0;
    transform: scale(0.1);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}
@keyframes offer {
  0% {
    transform: none;
  }
  50% {
    transform: translate(85%, -30%);
  }
  82% {
    transform: translate(85%, -70%);
  }
}
@keyframes gift {
  0%,
  36% {
    opacity: 0;
    transform: translate(70%, 12%) scale(0.1);
  }
  78% {
    opacity: 1;
    transform: translate(-5%, 0) scale(1.18);
  }
}
@container (max-width: 720px) {
  .power,
  .forms {
    flex-basis: 100%;
  }
  .controls {
    width: 96%;
    padding: 0.3em;
    gap: 0.24em;
    font-size: 14px;
  }
  .teacher {
    height: min(40%, 25cqw);
  }
  .pupil {
    height: min(37%, 23cqw);
  }
  .actors {
    bottom: 9%;
  }
  .power input {
    width: 24cqw;
  }
  .lesson .controls button {
    min-height: 2em;
  }
}
@media (prefers-reduced-motion: reduce) {
  .lesson *,
  .lesson *::after {
    animation: none !important;
    transition: none !important;
  }
}

.lesson {
  font-size: clamp(14px, min(1.42cqw, 2.7cqh), 22px);
}
.hand {
  position: absolute;
  z-index: 3;
  top: 33%;
  bottom: 23%;
  left: 31%;
  width: 18%;
  pointer-events: auto;
}
.hand.second {
  left: 51%;
}
.hand .stream {
  border: 0;
  background: none;
  position: absolute;
  width: 100%;
  height: 63%;
  bottom: 21%;
  cursor: grab;
  touch-action: none;
  padding: 0;
}
.stream img {
  width: 100%;
  height: 95%;
  object-fit: contain;
  pointer-events: none;
  filter: drop-shadow(0 1px 5px #062929a4);
  opacity: calc(0.22 + var(--amount) * 0.16);
  transform: translateY(calc((2 - var(--amount)) * 13%))
    scale(calc(0.42 + var(--amount) * 0.12));
  transition:
    transform 0.19s,
    opacity 0.18s;
}
.second .stream img {
  scale: -1 1;
}
.hand .stream:active {
  cursor: grabbing;
}
.amount {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 0.28em;
  color: #ffefc5;
  background: #0a2626ed;
  white-space: nowrap;
  padding: 0.12em;
  border-radius: 0.33em;
}
.amount button {
  font-size: 1em;
  padding: 0;
  color: #eed5a4;
  background: #28433f;
  width: 2em;
  height: 2em;
  cursor: pointer;
  border: 1px solid #dfc18688;
  border-radius: 5px;
}
.amount button:disabled {
  opacity: 0.54;
  cursor: default;
}
.stream:focus-visible {
  outline: none;
}
.stream:focus-visible + .amount,
.amount button:focus-visible,
.amount button:enabled:hover {
  outline: 2px solid #ffe7ba;
  outline-offset: 1px;
}
.misstep .stream img {
  animation: stumble 0.6s ease-out;
}
.misstep .pupil {
  animation: unsteady 0.64s steps(1, end) both;
}
.line {
  position: absolute;
  top: 24%;
  left: 50%;
  transform: translateX(-50%);
  max-width: 58%;
  background: #0a2626ed;
  color: #fff6e5;
  padding: 0.42em 0.95em;
  border-radius: 6px;
  text-align: center;
  animation: answer 0.2s ease-out both;
}
.line.speech {
  left: 72%;
  max-width: 42%;
  width: max-content;
  border-bottom-right-radius: 0;
}
.passing .line.speech {
  left: 35%;
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 6px;
}
.lesson .controls .pose {
  transition: none;
}
.lesson .controls .pose.learned {
  background: #1b4941;
  color: #c3f4db;
}
.lesson .controls .pose[aria-pressed="true"] {
  background: #c8e9d1;
  color: #133b31;
  text-shadow: none;
}
.lesson .controls .run {
  background: #785625;
}
.passing .elder {
  left: 8%;
  bottom: 22%;
  height: 40%;
  transition: all 0.55s;
}
.passing .left {
  left: 8%;
  bottom: 22%;
}
.passing .pupil:not(.younger) {
  left: 34%;
  transform: translateX(-50%);
  animation: none;
}
.passing .pupil.younger {
  height: min(42%, 20cqw);
  background-position: 50% 100%;
  animation: learn 1.9s steps(1, end) both;
}
.passing .sample.complete {
  animation-delay: 0.45s;
}
.aura {
  position: absolute;
  left: 13%;
  width: 16%;
  height: 24%;
  top: 44%;
  object-fit: contain;
  transition: opacity 0.24s;
}
.sample.failing {
  left: 64%;
  top: 48%;
  animation: lose 3.1s ease-in-out infinite;
}
[data-school="blade"] .sample.failing {
  animation-name: collide;
}
[data-school="blade"] .sample.failing.twin {
  animation-name: crash;
}
@keyframes lose {
  0%,
  100% {
    transform: translate(-20%, 25%) scale(0.4);
    opacity: 0.35;
  }
  44% {
    transform: translate(-55%, -45%) scale(1);
    opacity: 1;
  }
  72% {
    transform: translate(-65%, 20%) rotate(-21deg) scale(0.8);
    opacity: 0.35;
  }
}
@keyframes collide {
  0%,
  100% {
    transform: translate(-30%, -85%) scale(0.8);
  }
  50% {
    transform: translate(-65%, -40%) scale(1.1);
  }
  62% {
    opacity: 0.1;
  }
}
@keyframes crash {
  0%,
  100% {
    transform: translate(-30%, -10%) scale(0.75);
  }
  50% {
    transform: translate(-65%, -70%) scale(1.1);
  }
  62% {
    opacity: 0.1;
  }
}
@keyframes learn {
  0%,
  35% {
    background-position: 0 100%;
  }
  55%,
  100% {
    background-position: 50% 100%;
  }
}
@keyframes answer {
  from {
    opacity: 0.2;
  }
  to {
    opacity: 1;
  }
}
@keyframes stumble {
  30% {
    opacity: 0.22;
    translate: 0 12%;
  }
  70% {
    translate: 0 -4%;
  }
}
@keyframes unsteady {
  0%,
  45% {
    background-position: 100% 0;
  }
  46%,
  100% {
    background-position: 50% 0;
  }
}
@container (max-width:850px) {
  .hand {
    bottom: 29%;
  }
  .line {
    top: 25%;
    font-size: 13px;
  }
  .lesson .controls {
    width: 97%;
    padding: 0.25em;
  }
  .amount {
    font-size: 13px;
  }
  .controls small {
    font-size: 12px;
  }
}
</style>
