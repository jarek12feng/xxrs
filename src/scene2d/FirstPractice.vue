<script setup lang="ts">
import {useActorPlayback} from "../presentation/actor-action/use-actor-playback";
import { computed, ref, watch } from "vue";
import NarrativeStage from "./NarrativeStage.vue";
import type { State } from "../core";
import { techniques } from "../core";
import { combatStyle } from "../combat/game";
import { practiceComparison } from "./practice-comparison";
import PracticeComparison from "./PracticeComparison.vue";
import { actorAppearance, heroArt } from "../presentation/art";
import type { Move } from "../expedition/content";
const props = withDefaults(
  defineProps<{ game: State; busy: boolean; standalone?: boolean }>(),
  { standalone: false },
);
const emit = defineEmits<{ close: []; cultivate: [] }>();
const stroke = ref(0);
const playback=useActorPlayback<Move>();
const appearance=computed(()=>actorAppearance(heroArt(props.game.social.gender,props.game.realm),playback.frame.value==='strike'?'attack':playback.frame.value?'guard':'idle',1));
function practice(id: Move) {
  move.value = id;
  stroke.value++;
  // Reduced motion skips the lunge but still holds the chosen pose long enough to read.
  playback.play([{value:id,durationMs:650}],[{value:id,durationMs:1200}]);
}

const move = ref<Move | null>(null);
const open = ref(false);
watch(
  () => props.game.journey.main,
  () => {
    playback.stop();
    move.value = null;
    open.value = false;
  },
);
const main = computed(() => props.game.journey.main);
const style = computed(() => combatStyle(props.game));
const moves = [
  ["guard", "守势"],
  ["strike", "反击"],
  ["discern", "辨影"],
] as const;
const comparison = computed(() => move.value ? practiceComparison(props.game, move.value) : null);
</script>
<template>
  <NarrativeStage
    v-if="standalone && main && game.journey.learning.book"
    class="practice-stage"
    aria-label="第一册功法试招"
    stage-key="first-practice"
    image="/art/initiation/tingsong-admission-court.webp"
    :title="`${techniques[main].name} · 药坪试招`"
    goal="练习阵影横扫而来，试试用新学的功法应对。"
    :hotspots="[]"
    active="practice"
    @close="emit('close')"
  >
    <template #status
      ><span>自由试招 · 不耗年月与物资 · 不留伤势 · 无奖励</span></template
    >
    <template #world
      ><div class="practice-actors" :class="playback.frame.value" :key="stroke">
        <img
          :src="appearance.src" :style="{transform:`scaleX(${appearance.flipX ? -1 : 1})`}"
          alt="主角试演所学功法"
        />
        <div class="practice-target">
          <div class="target-shadow"></div>
          <div class="practice-ring" aria-hidden="true"></div>
          <span>练习阵影 · 横扫来势</span>
        </div>
      </div></template
    >
    <div class="practice-console">
      <div>
        <p class="practice-tell">阵影贴地扫来，直取你的脚踝。</p>
        <div class="practice-moves">
          <button
            v-for="[id, label] in moves"
            :key="id"
            :disabled="busy"
            :aria-pressed="move === id"
            @click="practice(id)"
          >
            {{ label }}
          </button>
        </div>
        <PracticeComparison v-if="comparison" :comparison="comparison" />
        <p v-else>试着守住这一合，也可以比较抢攻与辨影。</p>
        <small v-if="comparison">招式对照：未运功 → 运起主修。</small>
        <details><summary>{{ techniques[main].name }}的用法</summary><p>{{ style.description }}</p></details>
      </div>
      <div class="practice-departure">
        <button class="practice-exit" @click="emit('close')">
          结束试招，回访药工问路
        </button>
        <p class="practice-next">药工手里那张旧航图，画着出山的路。</p>
        <button class="practice-exit" :disabled="busy" @click="emit('cultivate')">先回山居修炼</button>
      </div>
    </div>
    <template #notes
      ><p>
        绳阵扫到身前便会收住。你可以换个招式再试，练熟了再下山。
      </p></template
    >
  </NarrativeStage>

  <section
    v-else-if="
      main && game.journey.learning.book && !game.adventure.road.thanked
    "
    class="first-practice"
    aria-label="第一册功法试招"
  >
    <h3>{{ techniques[main].name }} · 已设为主修</h3>
    <p>{{ style.description }}</p>
    <button :disabled="busy" @click="open = !open">
      {{ open ? "收起试招" : "在药庐外试一招 · 可选" }}
    </button>
    <div v-if="open" class="practice-area">
      <div class="practice-picture" :class="playback.frame.value" :key="stroke">
        <img
          :src="appearance.src" :style="{transform:`scaleX(${appearance.flipX ? -1 : 1})`}"
          alt="主角试演所学功法"
        />
        <div class="practice-ring" aria-hidden="true"></div>
        <span>练习阵影 · 横扫来势</span>
      </div>
      <p>试着守住这一合，也可以比较抢攻与辨影。</p>
      <div class="practice-moves">
        <button
          v-for="[id, label] in moves"
          :key="id"
          :disabled="busy"
          :aria-pressed="move === id"
          @click="practice(id)"
        >
          {{ label }}
        </button>
      </div>
      <PracticeComparison v-if="comparison" :comparison="comparison" />
      <small
        >招式对照：未运功 → 运起主修。此地试演不耗灵草和年月，也不会受伤。</small
      >
    </div>
  </section>
</template>
<style scoped>
.first-practice {
  padding: 18px;
  border: 1px solid #a59061;
  border-radius: 8px;
  background: #18352c;
  color: #eee4ce;
  margin: 12px 0;
}
.first-practice h3 {
  margin: 0;
  color: #e6cd91;
}
.first-practice p {
  line-height: 1.65;
}
.first-practice button {
  background: #345443;
  color: #fff0cc;
  border: 1px solid #ad996d;
  padding: 10px 15px;
  min-height: 44px;
}
.practice-moves {
  display: flex;
  gap: 8px;
}
.practice-moves button[aria-pressed="true"] {
  outline: 2px solid #edcf89;
}
.practice-picture {
  position: relative;
  height: 200px;
  overflow: hidden;
  margin-top: 12px;
  background:
    linear-gradient(0deg, #061d1abf, #061d1a44),
    url("/scenes/apothecary.jpg") center/cover;
}
.practice-picture img {
  position: absolute;
  bottom: 0;
  left: 15%;
  height: 180px;
  width: 120px;
  object-fit: contain;
}
.practice-picture.strike img {
  animation: lunge 0.5s ease-out;
}
.practice-ring {
  position: absolute;
  width: 75px;
  height: 100px;
  right: 20%;
  top: 40px;
  border: 3px solid #a7d6b2;
  border-radius: 50%;
  box-shadow: 0 0 35px #8dc7ac77;
}
.practice-picture span {
  position: absolute;
  bottom: 10px;
  right: 8%;
  font-size: 12px;
  color: #fff2d4;
}
.practice-area small {
  display: block;
  line-height: 1.6;
  color: #d6d1c1;
}
@keyframes lunge {
  50% {
    transform: translateX(30px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .practice-picture.strike img {
    animation: none;
  }
}
</style>

<style scoped>
.practice-actors {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.practice-actors > img {
  position: absolute;
  left: 25%;
  bottom: 43%;
  height: 32%;
  width: 19%;
  object-fit: contain;
  filter: drop-shadow(0 12px 8px #06130daa);
}
.practice-target {
  position: absolute;
  left: 57%;
  bottom: 43%;
  width: 19%;
  height: 28%;
}
.practice-target .practice-ring {
  top: 0;
  left: 0;
  right: auto;
  width: 72%;
  height: 82%;
  border-width: 5px;
  transform: rotate(-10deg);
}
.practice-target span {
  position: absolute;
  bottom: 0;
  left: 0;
  white-space: nowrap;
  color: #f3dfb7;
  background: #142b24bf;
  padding: 5px 10px;
}
.target-shadow {
  position: absolute;
  bottom: 0;
  left: -10%;
  width: 90%;
  height: 16%;
  border-radius: 50%;
  background: #041712aa;
  filter: blur(6px);
}
.practice-actors.strike > img {
  animation: lunge 0.5s ease-out;
}
.practice-actors.guard .practice-ring {
  border-color: #e9d292;
  box-shadow: 0 0 50px #e9d29288;
}
.practice-actors.discern .practice-ring {
  border-style: dashed;
}
.practice-stage :deep(.narrative-inspector) {
  left: 5%;
  right: 5%;
  bottom: 88px;
  top: auto;
  width: auto;
  max-height: 52%;
  padding: 20px 26px;
}
.practice-stage :deep(.narrative-inspector-heading) {
  display: none;
}
.practice-stage :deep(.narrative-notes .narrative-inspector-heading) {
  display: flex;
}
.practice-stage :deep(.inspector-goal) { display: none; }
.practice-stage :deep(.inspector-status) { padding: 6px 0; margin-bottom: 8px; }
.practice-console {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}
.practice-departure { grid-column: 1 / -1; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.practice-console .practice-departure button { width: auto; }
.practice-console p {
  margin: 8px 0;
}
.practice-console strong {
  color: #efd69e;
  font-size: 18px;
}
.practice-console small {
  color: #d6d1c1;
}
.practice-console button {
  background: #345443;
  color: #fff0cc;
  border: 1px solid #ad996d;
  padding: 10px 18px;
  min-height: 44px;
  cursor: pointer;
}
.practice-console .practice-exit {
  padding: 7px 12px;
  min-height: 36px;
  font-size: 13px;
  background: transparent;
}
.practice-console button:disabled {
  opacity: 0.55;
  cursor: default;
}
.practice-console button:focus-visible {
  outline: 2px solid #edcf89;
  outline-offset: 3px;
}
@media (max-width: 900px) {
  .practice-console {
    gap: 14px;
    grid-template-columns: 1fr;
  }

  .practice-stage :deep(.narrative-inspector) {
    max-height: 42%;
    padding: 14px;
  }
}
@media (min-width: 901px) {
  .practice-stage :deep(.narrative-inspector) {
    left: auto;
    right: 2%;
    bottom: 3%;
    width: min(440px, 41%);
    max-height: 84%;
    box-sizing: border-box;
    padding: 14px 18px;
  }
  .practice-actors > img { left: 12%; bottom: 25%; height: 47%; }
  .practice-target { left: 36%; bottom: 28%; width: 17%; height: 29%; }
}
@media (prefers-reduced-motion: reduce) {
  .practice-actors.strike > img {
    animation: none;
  }
}
</style>
