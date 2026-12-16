<script setup lang="ts">
import { computed, ref } from "vue";
import type { Intent, State } from "../world";
import CharacterSprite from "../presentation/CharacterSprite.vue";
import { heroArt } from "../presentation/art";
import { bridgeResult, type bridgeEddy, type Haul } from "./bridge-eddy";

const props = defineProps<{
  game: State;
  water: NonNullable<ReturnType<typeof bridgeEddy>>;
  locked: boolean;
  ford: boolean;
}>();
const emit = defineEmits<{ act: [intent: Intent]; leave: [] }>();
const checked = ref(false);
const slipped = ref(false);
const done = computed(() => props.game.social.arena.bridgeLesson);
const report = computed(() => bridgeResult(props.game));
function cast(haul: Haul) {
  if (props.locked || done.value) return;
  if (haul !== "lift" && haul !== props.water.side) {
    slipped.value = true;
    return;
  }
  emit("act", { type: "bridgeHaul", haul });
}
</script>

<template>
  <section
    class="race-stage eddy"
    aria-label="断桥下游"
    :data-haul="done?.haul"
    :data-side="water.side"
  >
    <div role="status" class="words">
      {{ report || (checked ? water.clue : water.call) }}
    </div>
    <div class="pool" :class="{ reading: checked && !done }" aria-hidden="true">
      <i></i><i></i><i></i>
    </div>
    <div class="freight" :class="{ sunken: water.old }">
      <span v-if="water.old" class="ring"></span>
      <img
        v-else
        src="/art/nascent-journey/empty-skiff.webp"
        alt="走锚的空船"
      />
    </div>
    <CharacterSprite
      class="heroside"
      :character="heroArt(game.social.gender, game.realm)"
      :facing="1"
      :label="game.name"
      :pose="done ? 'attack' : 'idle'"
    />
    <img
      class="keeper"
      src="/art/foundation-journey/frontier-boatman.webp"
      alt="执篙的渡工"
    />
    <button
      v-if="!done && !checked"
      :disabled="locked"
      class="watch"
      @click="checked = true"
    >
      细看墩下水纹
    </button>
    <span v-if="done" class="watch">悟得 · 断桥回缆</span>
  </section>
  <section class="scene-controls eddy-controls">
    <h3>{{ water.title }}</h3>
    <template v-if="done">
      <p>桥上的剑痕只留了半道。你收紧手里的缆绳，水底那半圈也合上了。</p>
      <strong>遇见浅滩，可借回水引舟。</strong>
    </template>
    <template v-else>
      <p v-if="slipped" role="status">
        绳子被压回石缝，渡工赶忙松了手。另一头的浮草又贴近了岸边。
      </p>
      <p v-else>
        {{
          water.old ? "绳股的断口沾着铜绿。" : "船边一根麻绳忽沉忽浮。"
        }}试绳不耗月。
      </p>
      <button v-if="water.lift" :disabled="locked" @click="cast('lift')">
        筑基 · 分水提缆
      </button>
      <template v-if="checked">
        <button :disabled="locked" @click="cast('left')">向左绕桩送缆</button>
        <button :disabled="locked" @click="cast('right')">向右绕桩送缆</button>
      </template>
    </template>
    <button :disabled="locked" @click="emit('leave')">
      {{ ford ? "去古渡争图" : "看争缘旧事" }}
    </button>
  </section>
</template>

<style scoped>
.eddy {
  isolation: isolate;
  position: relative;
  height: clamp(350px, 53dvh, 570px);
  overflow: hidden;
  background: url("/art/nascent-journey/ridge-ford.webp") center/cover;
}
.words,
.watch {
  position: absolute;
  z-index: 2;
  color: #ffefd8;
  background: #10251ff2;
  line-height: 1.6;
  padding: 9px 14px;
}
.words {
  inset: 4% 4% auto;
}
.watch {
  bottom: 3%;
  left: 50%;
  transform: translateX(-50%);
  border: 1px solid #e5c98b;
  margin: 0;
  white-space: nowrap;
}
button.watch:hover {
  background: #356653;
}
.heroside,
.keeper {
  position: absolute;
  bottom: 9%;
  height: 47%;
  width: 31%;
  object-fit: contain;
}
.heroside {
  left: 2%;
}
.keeper {
  right: 2%;
  height: 43%;
}
.freight {
  position: absolute;
  width: 22%;
  left: 39%;
  bottom: 33%;
  filter: drop-shadow(0 3px 2px #133d42aa);
}
.freight img {
  display: block;
  width: 100%;
}
.ring {
  display: block;
  margin: auto;
  width: 28%;
  aspect-ratio: 1.6;
  border: 5px ridge #d3a55d;
  border-radius: 50%;
  box-shadow: 0 0 6px #13352e;
  transform: rotate(-26deg);
}
.eddy:not([data-haul]) .sunken {
  opacity: 0.68;
  clip-path: inset(0 0 30%);
}
.eddy[data-haul] .freight {
  bottom: 19%;
  left: 32%;
  transform: rotate(-5deg);
}
.pool {
  position: absolute;
  width: 42%;
  left: 29%;
  bottom: 28%;
  height: 12%;
}
.pool i {
  position: absolute;
  inset: 25% 8%;
  border-radius: 50%;
  border-bottom: 3px solid #b9f4e9;
  box-shadow: 0 5px 7px #39b8cf66;
}
.pool i:nth-child(2) {
  inset: 10% 18%;
}
.pool i:nth-child(3) {
  inset: 0 30%;
}
.eddy-controls {
  align-self: stretch;
}
.eddy-controls h3 {
  color: #ffe2a0;
  margin-top: 0;
}
.eddy-controls p {
  line-height: 1.55;
}
.eddy-controls button {
  display: block;
  margin: 10px 0;
  min-height: 40px;
}
@media (prefers-reduced-motion: no-preference) {
  .eddy[data-side="right"] .pool {
    transform: scaleX(-1);
  }
  .reading i {
    animation: ripple 1.7s ease-out infinite;
  }
  .reading i:nth-child(2) {
    animation-delay: 0.4s;
  }
  .reading i:nth-child(3) {
    animation-delay: 0.8s;
  }
  .eddy[data-haul] .freight {
    transition:
      bottom 0.85s ease-out,
      left 0.85s ease-in-out,
      transform 0.65s;
  }
  .eddy[data-haul="lift"] .freight {
    animation: rise 1.1s ease-in-out;
  }
  .eddy[data-haul="lift"] .pool {
    animation: surge 1.15s ease-out;
  }
}
@keyframes ripple {
  from {
    opacity: 0;
    transform: translate(0, -15%) scale(0.35);
  }
  36% {
    opacity: 1;
  }
  to {
    opacity: 0;
    transform: translate(-27%, 70%) scale(0.85);
  }
}
@keyframes rise {
  from {
    bottom: 33%;
    left: 39%;
  }
  45% {
    bottom: 47%;
  }
  to {
    bottom: 19%;
    left: 32%;
  }
}
@keyframes surge {
  45% {
    transform: translateY(-70%) scale(1.45, 3.5);
    filter: drop-shadow(0 7px 3px #c4ffff);
  }
  to {
    opacity: 0.2;
  }
}
</style>
