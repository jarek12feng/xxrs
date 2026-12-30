<script setup lang="ts">
import { usePeerArt } from "../presentation/use-peer-art";
const outfit = usePeerArt();
import { computed, ref } from "vue";
import type { State } from "../world";
import {
  characterArt,
  characterFlip,
  heroArt,
  sceneSpeakerArt,
} from "../presentation/art";
import OccasionScene from "../presentation/OccasionScene.vue";
import { returnVisit } from "./return-visit";

const props = defineProps<{ game: State; months: number; busy: boolean }>();
const visit = computed(() => returnVisit(props.game, props.months));
const open = ref(false);
const answer = ref("");
function greet() {
  answer.value = "";
  open.value = true;
}
const tea = computed(() => answer.value === "tea" || answer.value === "refill");
const partner = computed(() =>
  answer.value === "map"
    ? "/art/companionship/shentinglan-work.webp"
    : sceneSpeakerArt.苏婉宁,
);
</script>
<template>
  <template v-if="visit">
    <button
      type="button"
      class="visitor"
      :disabled="busy"
      @click="greet"
      aria-label="与苏婉宁说话"
    >
      <img :src="outfit('苏婉宁', 'tea') ?? sceneSpeakerArt.苏婉宁" alt="" />
    </button>
    <button type="button" class="welcome" :disabled="busy" @click="greet">
      <img :src="outfit('苏婉宁', 'tea') ?? sceneSpeakerArt.苏婉宁" alt="" />
      <span
        >苏婉宁在檐下等你 · 去院里见她<span class="greeting">{{
          visit.opening
        }}</span></span
      >
    </button>
    <OccasionScene
      v-if="open"
      :scene-class="tea ? 'courtyard tea' : 'courtyard ' + answer"
      title="出关 · 檐下旧图"
      speaker="苏婉宁"
      background="/art/foundation-journey/reunion-courtyard.webp"
      :hero="characterArt(heroArt(game))"
      :hero-facing="characterFlip(heroArt(game), 'idle', 1)"
      actor-top="20%"
      :partner-facing="-1"
      :partner="partner"
      @choose="answer = $event"
      :opening="visit.opening"
      :choices="tea ? [visit.choices[0]!, visit.refill] : visit.choices"
      @close="open = false"
    >
      <template #objects="{ choose }">
        <button
          type="button"
          class="teapot"
          :aria-label="tea ? '案边续茶' : '案边斟茶'"
          @click="choose(tea ? visit.refill : visit.choices[1]!)"
        >
          <i v-if="tea" aria-hidden="true"></i>
          {{ tea ? "续茶" : "斟茶" }}
        </button>
      </template>
    </OccasionScene>
  </template>
</template>

<style scoped>
.visitor {
  display: none;
}
.welcome {
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  background: #27483e;
  color: #f6dfa8;
  padding: 6px 12px;
}
.welcome img {
  width: 46px;
  height: 55px;
  object-fit: cover;
  object-position: 50% top;
}
.welcome .greeting {
  display: block;
  color: #f3efdc;
  font-size: 14px;
  line-height: 1.5;
}
.teapot {
  position: absolute;
  top: 73%;
  left: 16%;
  transform: translateX(-50%);
  color: #ffe4a0;
  background: #172923ed;
  border: 1px solid #ba9862;
  padding: 6px 16px;
}
.teapot i,
.teapot i:after {
  position: absolute;
  bottom: 135%;
  left: 35%;
  width: 10px;
  height: 8vh;
  border-left: 3px solid #fdeedc;
  border-radius: 55%;
  filter: blur(2px);
  pointer-events: none;
}
.teapot i:after {
  content: "";
  left: 24px;
  bottom: 0;
}
@media (min-width: 1000px) and (min-height: 600px) and (min-aspect-ratio: 3/2) {
  .welcome img {
    display: none;
  }
  button.visitor,
  button.visitor:hover {
    display: block;
    background: transparent;
    border: 0;
    padding: 0;
    box-shadow: none;
    cursor: pointer;
    position: fixed;
    height: 47vh;
    width: 18vw;
    left: 13vw;
    bottom: 16%;
  }
  .visitor img {
    height: 47vh;
    width: 100%;
    object-fit: contain;
    object-position: center bottom;
    filter: drop-shadow(2px 5px 6px #15282070);
  }
  .visitor:hover img {
    filter: drop-shadow(0 0 7px #ffdf9c99);
  }
}
@media (min-width: 801px) {
  :global(.occasion-scene.courtyard.map .occasion-partner) {
    left: 43%;
  }
  :global(.occasion-scene.courtyard.tea .occasion-partner) {
    left: 38%;
  }
  :global(.occasion-scene.courtyard.tea .occasion-hero) {
    left: 21%;
  }
}
@media (prefers-reduced-motion: no-preference) {
  :global(.occasion-scene.courtyard .occasion-partner),
  :global(.occasion-scene.courtyard .occasion-hero) {
    transition: left 0.65s ease-in-out;
  }
  .visitor img {
    animation: arrive 0.65s ease-out;
  }
  .teapot i {
    animation: steam 2.6s ease-out infinite;
  }
}
@keyframes arrive {
  from {
    opacity: 0;
    transform: translateX(-18px);
  }
}
@keyframes steam {
  to {
    transform: translate(-6px, -4vh);
    opacity: 0;
  }
}
</style>
