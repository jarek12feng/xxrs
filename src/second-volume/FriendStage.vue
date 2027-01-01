<script setup lang="ts">
import { computed } from "vue";
import type { State } from "../world";
import { wenStory } from "../sect-return/mentor";
const props = defineProps<{
  game: State;
  background: string;
  actor: string;
  tending: boolean;
  actions: { id: string; blocked: string }[];
  locked: boolean;
}>();
const emit = defineEmits<{ take: [action: string] }>();
const v = computed(() => props.game.second!);
const flags = computed(() => v.value.flags);
const h = computed(() => props.game.high);
const stage = computed(
  () =>
    v.value.family || h.value?.trip?.place || h.value?.scene || v.value.scene,
);
const shrine = computed(
  () =>
    props.background === "/scenes/apothecary.jpg" &&
    !props.actor &&
    (!!h.value?.marks.includes("lostWen") || wenStory(props.game).gone),
);
const scene = computed(() => {
  switch (stage.value) {
    case "westGate":
      return ["seeWen", "核对诊页"];
    case "oldForge":
      return ["compare", "察看退帖"];
    case "needle":
      return h.value ? ["unfold", "展开旧帖"] : undefined;
    case "sea":
      return ["compareWrit", "迎光叠印"];
    case "ash":
      return shrine.value ? ["incenseWen", "拈香"] : ["pourWen", "奉茶"];
    case "address":
    case "search":
      return props.game.journey.maps.sea === 2
        ? ["deliver", "送回家书"]
        : undefined;
    case "reply":
      return ["backInk", "照看副联"];
    case "home":
      return ["relight", "点亮归灯"];
    default:
      return;
  }
});
const action = computed(() =>
  props.actions.find((a) => a.id === scene.value?.[0]),
);
</script>
<template>
  <div
    v-if="stage === 'answer' || (stage === 'needle' && h && actor)"
    class="wick"
    aria-hidden="true"
  >
    <img src="/art/scene-signs/coldfire.webp" alt="" />
    <img class="stamp" src="/art/treasures/seal.webp" alt="" />
  </div>
  <div
    v-if="stage === 'chase' && h"
    class="remnant"
    :class="{ taken: h?.marks.includes('print') }"
    aria-hidden="true"
  >
    <img src="/art/treasures/seal.webp" alt="" />
    <img
      v-if="h?.marks.includes('wen')"
      src="/art/scene-signs/needle.webp"
      alt=""
    />
  </div>
  <img
    v-if="
      shrine ||
      (stage === 'ash' && flags.wenCup && actor === '温蘅' && !tending)
    "
    class="tea-table"
    src="/art/nascent-crossing/ceremony-tea-v1.webp"
    alt=""
  />
  <div v-if="shrine" class="shrine" aria-label="温蘅之位">
    温蘅之位<i v-if="flags.wenMourn"></i>
  </div>

  <div
    v-if="stage === 'sea' && h"
    class="writs"
    :class="{ aligned: flags.readWrit }"
    aria-label="原帖朱印在折内，七张署名帖的印记在折外"
  >
    <i v-for="n in 7" :key="n" :style="{ '--i': n - 4 }">薦</i>
    <b>薦</b>
  </div>
  <div
    v-if="stage === 'westGate'"
    class="writs orders"
    :class="{ aligned: flags.diagnosis }"
    aria-label="主门令、西门令和温蘅原诊页"
  >
    <i style="--i: -2">主门</i><i style="--i: 2">西门</i><b>诊页</b>
  </div>
  <button
    v-if="scene && action"
    class="story-prop"
    :class="{ doorstep: stage === 'address' }"
    :disabled="locked || !!action.blocked"
    @click="emit('take', action.id)"
  >
    <img v-if="stage === 'home'" src="/art/items/manual-lantern.webp" alt="" />
    <img
      v-else-if="!['sea', 'westGate', 'ash'].includes(stage)"
      src="/art/items/family-letter.webp"
      alt=""
    />
    <span>{{ scene[1] }}　›</span>
  </button>
</template>
<style scoped>
.wick,
.remnant,
.story-prop,
.shrine,
.writs {
  position: absolute;
  pointer-events: none;
  left: 37%;
  bottom: 32%;
  z-index: 3;
}
.story-prop {
  pointer-events: auto;
  left: 41%;
  bottom: 23%;
  translate: -50% 0;
  display: grid;
  justify-items: center;
  gap: 5px;
  background: none;
  border: none;
  box-shadow: none;
  padding: 0;
}
.story-prop.doorstep {
  left: 55%;
  bottom: 15%;
}
.story-prop span {
  color: #ffedbb;
  background: #102725ed;
  border: 1px solid #a9956d;
  padding: 0.35em 0.65em;
  border-radius: 3px;
}
.story-prop img {
  height: 10vh;
  max-width: 12vw;
  object-fit: contain;
  filter: drop-shadow(0 0 7px #ffdc82);
}
.wick {
  height: 24%;
  width: 10%;
  bottom: 36%;
  left: 40%;
}
.wick img,
.remnant img {
  height: 100%;
  width: 100%;
  object-fit: contain;
  filter: drop-shadow(0 0 9px #8de3db);
}
.wick .stamp {
  position: absolute;
  left: -7%;
  top: -18%;
  width: 55%;
  height: 55%;
}
.remnant {
  bottom: 38%;
  height: 12%;
  width: 8%;
  display: flex;
  left: 40%;
  opacity: 0;
}
.remnant.taken {
  opacity: 1;
}
.shrine {
  writing-mode: vertical-rl;
  left: 44%;
  bottom: 29%;
  letter-spacing: 0.28em;
  font: 600 clamp(17px, 2.6vh, 32px) serif;
  color: #f7dfaa;
  background: linear-gradient(90deg, #301c13, #160e0c, #361d0e);
  padding: 1.3em 0.62em;
  border: 4px ridge #906d42;
  box-shadow:
    0 8px 0 5px #24180e,
    0 10px 24px #040806;
}
.shrine i {
  position: absolute;
  bottom: 0;
  left: -4vw;
  width: 3px;
  height: 60%;
  background: #aa7646;
  box-shadow: 0 -4px 4px #ff9924;
}
.shrine i:after {
  content: "";
  position: absolute;
  left: 0;
  bottom: 100%;
  height: 14vh;
  width: 1vw;
  border-left: 2px solid #eee8;
  border-radius: 50%;
  filter: blur(2px);
}
.tea-table {
  position: absolute;
  left: 40%;
  bottom: 18%;
  width: 13%;
  filter: drop-shadow(0 5px 5px #171307aa);
  pointer-events: none;
}
.writs {
  height: 16vh;
  width: 5.3vw;
  left: 38.4%;
  bottom: 33%;
  font: 600 clamp(14px, 1.3vw, 22px) serif;
  color: #5a3b23;
}
.writs > * {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    #debd7e,
    #fae8b4 48%,
    #b7955b 50%,
    #f4ddaf 52%,
    #e4bf88
  );
  box-shadow: 0 3px 9px #130f08aa;
  writing-mode: vertical-rl;
  padding: 0.5em;
  border: 2px solid #916e42;
  outline: 1px solid #b68e57;
  outline-offset: -5px;
  transform-origin: 50% 100%;
  transform: rotate(calc(var(--i, 0) * 11deg));
}
.writs > *:after {
  content: "印";
  position: absolute;
  right: 8%;
  bottom: 12%;
  border: 2px solid currentColor;
  color: #9b3626;
  font-size: 0.85em;
  rotate: 9deg;
}
.writs b:after {
  right: 52%;
}
.writs.aligned {
  left: 43%;
}
.writs.aligned > * {
  transform: translateX(calc(var(--i, 0) * 0.46vw + 1.6vw));
  box-shadow: 0 0 10px #ffdb8d77;
}
.writs.aligned b {
  transform: translateX(-3vw);
}
.writs.orders {
  height: 12vh;
  width: 4.3vw;
  left: 40%;
}
.writs.orders > * {
  transform: translateX(calc(var(--i, 0) * 1.85vw))
    rotate(calc(var(--i, 0) * 4deg));
}
.writs.orders.aligned b {
  translate: 0 -2vh;
  box-shadow: 0 0 18px #ffeb99;
}
@media (prefers-reduced-motion: no-preference) {
  .remnant {
    animation: snatch 0.76s ease-out both;
  }
  .remnant:not(.taken) {
    animation-name: escaped;
  }
  .wick img:first-child {
    animation: waver 1s ease-in-out infinite alternate;
  }
  .writs.aligned i {
    animation: overlay 0.68s ease-out;
  }
  .shrine i:after {
    animation: smoke 2s ease-out infinite;
  }
}
@keyframes overlay {
  from {
    transform: rotate(calc(var(--i) * 15deg));
  }
}
@keyframes smoke {
  from {
    opacity: 0;
    transform: scaleY(0.5);
  }
  40% {
    opacity: 1;
  }
  to {
    opacity: 0.1;
    translate: -1vw -6vh;
  }
}
@keyframes snatch {
  from {
    opacity: 0.4;
    translate: 21vw -5vh;
  }
}
@keyframes escaped {
  from {
    opacity: 1;
    translate: 10vw 0;
  }
  to {
    opacity: 0;
    translate: 29vw -15vh;
  }
}
@keyframes waver {
  to {
    scale: 1.08 1.16;
    filter: drop-shadow(0 0 12px #64f8ce);
  }
}
</style>
