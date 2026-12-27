<script setup lang="ts">
import { computed, ref } from "vue";
import type { State } from "../world";
import { heroArt } from "../presentation/art";
import CharacterSprite from "../presentation/CharacterSprite.vue";
import { realmStageLabel } from "../progression";
import NarrativeStage from "../scene2d/NarrativeStage.vue";
import { qiQuote } from "./rules";
import type { springSurvey } from "./spring-survey";
const props = defineProps<{
  game: State;
  visit: NonNullable<ReturnType<typeof springSurvey>>;
  busy: boolean;
}>();
const emit = defineEmits<{ leave: []; mark: [] }>();
const active = ref("");
const done = computed(() =>
  props.game.qiJourney.commissions.includes("survey"),
);
const quote = computed(() => qiQuote(props.game, "markSpring"));
const points = computed(() =>
  done.value
    ? []
    : [
        {
          id: "badger",
          label: "赤背岩獾",
          x: 55,
          y: 59,
          width: 20,
          height: 24,
          actorControl: true,
        },
      ],
);
</script>

<template>
  <NarrativeStage
    compact-inspector
    class="survey"
    stage-key="return-spring"
    image="/art/qi-progression/medicine-valley-spring.webp"
    title="淬脉泉下 · 旧药径"
    :goal="
      done ? '' : '郁青招手。「就差这段水线。瞧，连落脚的石头都叫它蹬裂了。」'
    "
    :hotspots="points"
    :active="active"
    @select="active = $event"
    @close="active = ''"
  >
    <template #heading-actions
      ><button :disabled="busy" @click="emit('leave')">回山下</button></template
    >
    <template #world>
      <div class="path" :class="{ clear: done }" :data-stage="visit.stage">
        <img class="guide" src="/art/characters/yuqing.webp" alt="郁青" />
        <CharacterSprite
          class="hero"
          :label="game.name"
          :character="heroArt(game)"
          :facing="1"
          :pose="done && visit.stage === 2 ? 'attack' : 'idle'"
        />
        <span class="wave"></span>
        <button
          v-if="!done"
          class="beast"
          :disabled="busy"
          aria-label="看岩獾起势"
          @click="active = 'badger'"
        >
          <img src="/art/scene2d/redback-badger-v1.png" alt="" />
        </button>
        <img
          v-else
          class="beast"
          src="/art/scene2d/redback-badger-v1.png"
          alt=""
        />
        <div v-if="done" class="aftermath" role="status">
          <strong>{{ realmStageLabel(game) }} · {{ visit.move }}</strong>
          <p>{{ game.qiJourney.last }}</p>
        </div>
      </div>
    </template>
    <template v-if="active && !done">
      <strong>{{ realmStageLabel(game) }}</strong>
      <p>
        {{
          visit.stage >= 2
            ? "它伏低身子，后爪又抵住了那块石头。你袖口轻轻一荡，身前的草已倒了一片。"
            : "岩獾鼻尖抽动，顺着药篓的气味转过头来。"
        }}
      </p>
      <button
        :disabled="busy || !!quote.error"
        @click="
          active = '';
          emit('mark');
        "
      >
        {{ visit.move }} · 当场补图
      </button>
      <p>
        {{
          quote.error ||
          (visit.herbs ? "灵草 1 株" : "不耗材") + " · 不耗月 · 图资 " + quote.settlement.reward.stones + " 灵石"
        }}
      </p>
      <small>与郁青的内府行路图是同一份委托。</small>
    </template>
  </NarrativeStage>
</template>

<style scoped>
.path {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.guide,
.hero,
.beast {
  position: absolute;
  object-fit: contain;
  object-position: bottom;
  filter: drop-shadow(0 5px 4px #101b19b8);
}
.guide {
  width: 19%;
  height: 36%;
  left: 6%;
  bottom: 7%;
}
.hero {
  width: 24%;
  height: 39%;
  left: 19%;
  bottom: 19%;
}
.path .beast {
  left: 40%;
  width: 20%;
  height: 22%;
  bottom: 32%;
  padding: 0;
  border: 0;
  background: none;
  box-shadow: none;
  margin: 0;
}
button.beast {
  pointer-events: auto;
  cursor: pointer;
}
.beast img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: bottom;
}
button.beast:is(:hover, :focus-visible) {
  filter: drop-shadow(0 0 6px #ffd895);
}
.clear .beast {
  opacity: 0;
}
.wave {
  position: absolute;
  width: 16%;
  height: 36%;
  left: 29%;
  bottom: 23%;
  border-radius: 50%;
  opacity: 0;
  border-right: 5px solid #fff2b8;
  box-shadow: 10px 0 14px #84dabb;
}
.aftermath {
  position: absolute;
  right: 5%;
  bottom: 8%;
  width: min(46%, 430px);
  padding: 15px 18px;
  background: #0b241ff2;
  color: #fff3dd;
  border: 1px solid #cab681;
  pointer-events: auto;
  line-height: 1.65;
}
.aftermath strong {
  color: #ffe29b;
}
.aftermath p {
  margin: 6px 0;
}
@media (prefers-reduced-motion: no-preference) {
  .clear .beast {
    animation: flee 1.28s ease-out;
  }
  .clear[data-stage="2"] .beast {
    animation-name: recoil;
  }
  .clear:not([data-stage="1"]) .wave {
    animation: push 0.82s ease-out;
  }
  .clear[data-stage="3"] .wave {
    width: 35%;
    height: 48%;
  }
  .aftermath {
    animation: appear 0.28s 0.85s both;
  }
}
@keyframes push {
  from {
    opacity: 0;
    transform: scale(0.35);
  }
  40% {
    opacity: 0.92;
  }
  to {
    opacity: 0;
    transform: translateX(35%) scale(1.4);
  }
}
@keyframes appear {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@keyframes recoil {
  0% {
    opacity: 1;
  }
  24% {
    transform: translate(-31%, -25%);
    opacity: 1;
  }
  42% {
    transform: translate(16%, 0);
    opacity: 1;
  }
  49% {
    transform: translate(16%, 0) scaleX(-1);
    opacity: 1;
  }
  100% {
    transform: translate(165%, -17%) scale(-0.55, 0.55);
    opacity: 0;
  }
}
@keyframes flee {
  0% {
    opacity: 1;
  }
  22% {
    transform: scale(-1, 0.85);
    opacity: 1;
  }
  100% {
    transform: translate(165%, -17%) scale(-0.55, 0.55);
    opacity: 0;
  }
}
</style>
