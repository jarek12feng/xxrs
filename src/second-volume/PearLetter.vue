<script setup lang="ts">
import { computed, ref, watch, nextTick } from "vue";
import type { State } from "../world";
import {
  familyAnswer,
  letterLeaves,
  letterKey,
  letterIn,
} from "../high-realms/home-letter";
import { useRoadSound } from "./road-sound";
import { paintings } from "./letter-art";

const props = defineProps<{ game: State; mode: string; locked: boolean }>();
const emit = defineEmits<{ take: [id: string] }>();
const path = computed(() => props.game.high!.homeward!.path!);
const recipient = computed(() =>
  path.value.includes("orchBook:choose")
    ? "book"
    : path.value.includes("orchFamily:choose")
      ? "father"
      : "hand",
);
const sent = computed(() => props.mode === "road-orchFold");
const opened = computed(() => props.mode.startsWith("road-orchInk_"));
const key = computed(() => letterKey(path.value));
const pairs = computed(() => letterLeaves(props.game));
const motive = props.game.qiJourney.narrative?.motive;
const initial =
  motive === "peak"
    ? 0
    : motive === "kin"
      ? Math.max(0, pairs.value.length - 2)
      : pairs.value.length - 1;
const index = ref(initial);
const pair = computed(() => pairs.value[index.value]!);
const held = ref<number>();
const x = ref(50);
const chosen = computed(() =>
  x.value < 41 ? 0 : x.value > 59 ? 1 : undefined,
);
const stage = ref<HTMLDivElement>();
const voice = useRoadSound();
const answer = computed(
  () => key.value && familyAnswer(props.game, key.value, recipient.value),
);
const letter = computed(() => letterIn(props.game, key.value));
const who = computed(() =>
  recipient.value === "book"
    ? "谱堂的孩子"
    : recipient.value === "father"
      ? "父亲和阿禾"
      : "阿禾",
);
const opening = computed(
  () =>
    ({
      peak: "“说好了，头一回赢了谁，要写信告诉我。”",
      life: "“等你白了头，咱们再来比谁跑得快。”",
      kin: "“那你也得护好自己。”",
      world: "“百年以后，替我量量它有多粗。”",
      quiet: "“路上慢慢想。船要走了。”",
      unspoken: "“药囊收好，别落在船上。”",
    })[motive ?? "unspoken"],
);
function take(id: string) {
  if (!props.locked) emit("take", "road-orch" + id);
}
function seal() {
  if (chosen.value === undefined) return;
  take(
    "Ink_" +
      pair.value[chosen.value]!.id +
      "_" +
      pair.value[1 - chosen.value]!.id,
  );
}
function choose(side?: number) {
  if (props.locked) return;
  x.value = side === 0 ? 26 : side === 1 ? 74 : 50;
}
function change(i: number) {
  if (props.locked) return;
  index.value = (i + pairs.value.length) % pairs.value.length;
  x.value = 50;
  voice("cloth-lift", 0.08);
}
function drag(e: PointerEvent) {
  if (props.locked || held.value !== e.pointerId || !stage.value) return;
  const box = stage.value.getBoundingClientRect();
  x.value = Math.max(
    23,
    Math.min(77, (100 * (e.clientX - box.left)) / box.width),
  );
}
function start(e: PointerEvent) {
  if (props.locked || e.button !== 0) return;
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  held.value = e.pointerId;
}
function release(e: PointerEvent) {
  if (held.value !== e.pointerId) return;
  held.value = undefined;
  choose(chosen.value);
}
function keys(e: KeyboardEvent) {
  if (!opened.value || props.locked || e.altKey || e.ctrlKey) return;
  if (e.key === "ArrowLeft" || e.key === "ArrowRight")
    choose(e.key === "ArrowLeft" ? 0 : 1);
  else if (e.key === "ArrowUp" || e.key === "ArrowDown")
    change(index.value + (e.key === "ArrowUp" ? -1 : 1));
  else if (e.key === "Escape" && chosen.value !== undefined) choose();
  else if (
    e.key === "Enter" &&
    (e.target as HTMLElement)?.closest(".paper,.half") &&
    chosen.value !== undefined
  )
    seal();
  else return;
  e.stopPropagation();
  e.preventDefault();
}
watch(
  () => props.locked,
  (locked) => {
    if (locked) held.value = undefined;
  },
);
watch(
  () => props.mode,
  async () => {
    await nextTick();
    stage.value
      ?.querySelector<HTMLElement>(".paper:enabled")
      ?.focus({ preventScroll: true });
  },
);
</script>

<template>
  <div ref="stage" class="fold" @keydown="keys">
    <template v-if="opened">
      <div class="message">{{ opening }}</div>
      <div class="scenes" :class="{ dragging: held !== undefined }">
        <button
          v-for="(scene, i) in pair"
          :key="index + '-' + scene.id"
          class="half"
          :disabled="locked"
          :data-leaf="scene.id"
          :aria-pressed="chosen === i"
          @click="choose(i)"
        >
          <span
            v-if="paintings[scene.id]"
            class="painting"
            :style="{ backgroundPosition: paintings[scene.id] }"
          ></span>
          <template v-else>
            <img class="place" :src="'/art/' + scene.place + '.webp'" alt="" />
            <img
              class="actor"
              :class="{
                person: scene.subject.startsWith('characters/'),
                air: scene.id === 'flight',
              }"
              :src="'/art/' + scene.subject + '.webp'"
              alt=""
            />
          </template>
          <span class="story"
            ><strong
              >{{
                chosen === undefined
                  ? scene.name
                  : chosen === i
                    ? "寄给" + who
                    : "收回袖中"
              }} </strong
            >{{ scene.line }}</span
          >
        </button>
      </div>
      <button
        class="paper"
        :disabled="locked"
        aria-label="左右移动信纸，选择要寄的一幕"
        @pointerdown="start"
        @pointermove="drag"
        @pointerup="release"
        @pointercancel="
          held = undefined;
          choose();
        "
        :style="{ left: x + '%' }"
      >
        <img draggable="false" src="/art/items/family-letter.webp" alt="" />
      </button>
      <div class="controls">
        <div class="sheets" v-if="pairs.length > 1">
          <button
            v-for="(leaves, i) in pairs"
            :key="leaves[0].id"
            :disabled="locked"
            :aria-pressed="index === i"
            @click="change(i)"
          >
            {{ leaves[0].name }} · {{ leaves[1].name }}
          </button>
        </div>
        <button
          v-if="chosen !== undefined"
          class="send"
          data-send-letter
          :disabled="locked"
          @click="seal"
        >
          将「{{ pair[chosen]!.name }}」折入信中，寄给{{ who }}
        </button>
        <span v-else
          >把信移到一幕往事上，另一幕留给自己　<small
            >左右择景 · 上下翻页</small
          ></span
        >
      </div>
    </template>
    <template v-else>
      <div class="reading" :class="[recipient, { sent }]"></div>
      <div class="action" :class="{ center: recipient === 'father' }">
        <template v-if="sent">
          <span v-if="letter?.turned">“{{ letter.keep.line }}”</span>
          <span>{{ answer }}</span>
          <button
            v-if="letter?.turned"
            :disabled="locked"
            @click="take('Fold')"
          >
            将信留在那一年
          </button>
          <template v-else>
            <button :disabled="locked" @click="take('Fold')">
              将「{{ letter?.keep.name }}」收回袖里
            </button>
            <button
              v-if="recipient === 'hand'"
              data-turn-letter
              :disabled="locked"
              @click="take('Turn')"
            >
              翻过信纸，也给她看「{{ letter?.keep.name }}」
            </button>
          </template>
        </template>
        <button v-else class="unwrap" :disabled="locked" @click="take('Paper')">
          <img src="/art/items/family-letter.webp" alt="" />
          <span>解开药囊，取纸回信</span>
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.fold,
.reading,
.scenes,
.place,
.half::after {
  position: absolute;
  inset: 0;
}
.fold {
  isolation: isolate;
  overflow: hidden;
  user-select: none;
  background: #102121;
  z-index: 6;
  color: #fff5d7;
}
.fold button {
  cursor: pointer;
  font: inherit;
  background: #132f2af5;
  color: #ffebba;
  border: 1px solid #ddc38d9c;
  border-radius: 0.35em;
  padding: 0.5em 1em;
}
.fold button:focus-visible,
.fold button:hover {
  outline: 2px solid #ffda85;
  color: white;
}
.fold img {
  pointer-events: none;
  user-select: none;
}
.reading {
  background: url(/art/memory-cinema/orchard-years.webp) 0 100% / 200% 200%;
  inset: -0.5%;
}
.reading.sent {
  background-image: url(/art/memory-cinema/pear-reply.webp);
}
.reading:not(.sent)::before,
.reading::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    #06191bc9,
    transparent 34%,
    transparent 70%,
    #031611ab
  );
}
.reading.father {
  background-position: 100% 0;
}
.reading.book {
  background-position: 100% 100%;
}
.action {
  position: absolute;
  right: 5%;
  top: 40%;
  display: grid;
  gap: 0.7em;
  justify-items: center;
  max-width: 33%;
  line-height: 1.7;
}
.action.center {
  right: auto;
  top: auto;
  bottom: 3%;
  left: 50%;
  transform: translateX(-50%);
  max-width: 65%;
  width: max-content;
}
.action span,
.message {
  display: block;
  background: #0c2625ee;
  padding: 0.7em 1em;
  border-radius: 0.3em;
}
.fold button.unwrap {
  display: grid;
  place-items: center;
  background: transparent;
  border: 0;
  padding: 0;
}
.unwrap img {
  height: 16vh;
  filter: drop-shadow(0 3px 8px #1a1814);
}
.message {
  position: absolute;
  top: 9%;
  left: 50%;
  transform: translateX(-50%);
  width: max-content;
  z-index: 3;
  max-width: 95%;
}
.scenes {
  display: flex;
  bottom: 17%;
}
.fold .half {
  width: 50%;
  position: relative;
  padding: 0;
  overflow: hidden;
  border: none;
  border-radius: 0;
  isolation: isolate;
}
.fold .half:hover:not(:focus-visible) {
  outline: none;
  filter: brightness(1.08);
}
.fold .half:focus-visible {
  outline-offset: -4px;
}
.painting {
  position: absolute;
  z-index: -3;
  inset: -1%;
  background: url(/art/memory-cinema/home-scenes.webp) no-repeat;
  background-size: 200% 200%;
}
.half::after {
  content: "";
  background: linear-gradient(
    #041c22db,
    transparent 37%,
    transparent 62%,
    #071817ee 92%,
    #071817
  );
  z-index: -1;
}
.place {
  object-fit: cover;
  width: 100%;
  height: 100%;
  z-index: -3;
}
.actor {
  position: absolute;
  top: 26%;
  left: 24%;
  width: 52%;
  height: 44%;
  object-fit: contain;
  filter: drop-shadow(0 0.45em 1em #122021ba);
  z-index: -2;
}
.actor.person {
  top: 22%;
  height: 54%;
}
.actor.air {
  width: 72%;
  left: 14%;
}
.scenes:has([aria-pressed="true"]) .half[aria-pressed="false"] {
  filter: sepia(0.6) brightness(0.72);
}
.story {
  position: absolute;
  bottom: 1%;
  left: 7%;
  width: 86%;
  line-height: 1.6;
  text-wrap: balance;
  text-shadow: 0 1px 4px #031313;
}
.story strong {
  display: block;
  color: #ffe29d;
}
.fold .paper {
  padding: 0;
  border: 0;
  background: transparent;
  position: absolute;
  top: 52%;
  width: 11%;
  transform: translate(-50%, -50%);
  filter: drop-shadow(0 0.3em 1em #322118);
  touch-action: none;
  cursor: grab;
}
.paper img {
  display: block;
  width: 100%;
}
.scenes:not(.dragging) + .paper:not(:active) {
  top: 46%;
}
.scenes:not(.dragging):has([aria-pressed="true"]) + .paper {
  top: 61%;
  width: 8%;
}
.controls {
  position: absolute;
  bottom: 1%;
  width: 100%;
  display: grid;
  justify-items: center;
  gap: 0.5em;
}
.controls small {
  color: #e9c780;
}
.sheets {
  display: flex;
  gap: 0.6em;
}
.sheets button {
  padding: 0.4em 0.8em;
}
.sheets button[aria-pressed="true"],
.controls .send {
  background: #fae0aa;
  color: #1b312c;
}
@media (prefers-reduced-motion: no-preference) {
  .scenes:not(.dragging) + .paper {
    transition:
      left 0.23s,
      top 0.24s,
      width 0.24s;
  }
  .half,
  .reading {
    animation: unfold 0.36s ease-out;
  }
  .actor {
    animation: breathe 5s ease-in-out infinite alternate;
  }
  @keyframes unfold {
    from {
      opacity: 0.55;
    }
  }
  @keyframes breathe {
    to {
      translate: 0 -0.45em;
    }
  }
  .actor.person {
    animation: none;
  }
}
@media (max-height: 640px), (max-width: 1000px) {
  .fold {
    font-size: 14px;
  }
  .sheets button,
  .controls .send {
    padding: 0.28em 0.55em;
  }
  .action {
    max-width: 38%;
  }
  .story {
    line-height: 1.3;
  }
  .message {
    top: 11%;
    padding: 0.36em 0.6em;
  }
  .controls {
    gap: 0.28em;
  }
  .action.center {
    max-width: 91%;
  }
}
</style>
