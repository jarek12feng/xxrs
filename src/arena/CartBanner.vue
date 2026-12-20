<script setup lang="ts">
import SpecialConversation from "../presentation/dialogue/SpecialConversation.vue";
import { ref } from "vue";
import type { Intent, State } from "../world";
import CharacterSprite from "../presentation/CharacterSprite.vue";
import { heroArt } from "../presentation/art";
import { useSceneScore } from "../presentation/scene-score";
import PeerSprite from "./PeerSprite.vue";
import type { cartScene } from "./cart-banner";

const props = defineProps<{
  game: State;
  scene: NonNullable<ReturnType<typeof cartScene>>;
  locked: boolean;
}>();
defineEmits<{ act: [intent: Intent]; leave: [] }>();
const moving = ref(false);
useSceneScore(
  () => ({
    chapter: "arena",
    music: props.scene.old
      ? "empty-yard"
      : props.scene.passed || props.scene.way
        ? "homeward-cart"
        : "cart-bells",
    dialogue: true,
  }),
  "panel",
);
</script>
<template>
  <section
    class="race-stage caravan"
    aria-label="听松药队"
    :class="{ old: scene.old, moving }"
  >
    <div v-if="!scene.speaker" class="words" role="status">{{ scene.words }}</div>
    <div class="flag"><span>药</span></div>
    <CharacterSprite
      class="hero"
      :character="heroArt(game)"
      :facing="1"
      :label="game.name"
      :pose="moving ? 'attack' : 'idle'"
    />
    <img class="cart" src="/art/escort/cart.webp" alt="听松药车" />
    <div class="master" v-if="!scene.passed">
      <PeerSprite
        peer="gongyan"
        name="巩砚"
        :pose="scene.stepping ? 'step' : 'talk'"
      />
    </div>
    <div
      v-else-if="!scene.old"
      class="carrier"
      role="img"
      aria-label="赶车的老三"
    ></div>
    <SpecialConversation v-if="scene.speaker" :speaker-x="76" :speaker="scene.speaker" :speech="scene.words">
      <div v-if="!scene.passed && !scene.way" class="conversation-actions">
        <button
          :disabled="locked"
          @click="$emit('act', { type: 'teachCart', way: 'bell' })"
        >
          把铃系到末车<small>听铃再走，护住药篓</small>
        </button>
        <button
          :disabled="locked"
          @click="$emit('act', { type: 'teachCart', way: 'fork' })"
        >
          折旗指向窄道<small>两路分送，先送急药</small>
        </button>
        <small>只教一手，不耗年月。往后再来，药队也会自己换班。</small>
      </div>
      <button v-if="scene.passed" :disabled="locked" @click="moving = !moving">
        {{ moving ? "再看旗杆" : "看新车队下坡" }}
      </button>
    </SpecialConversation>
    <button
      v-else-if="scene.passed"
      class="watch"
      :disabled="locked"
      @click="moving = !moving"
    >
      {{ moving ? "再看旗杆" : "看新车队下坡" }}
    </button>
  </section>
  <section class="scene-controls cart-actions">
    <h3>{{ scene.title }} · 已过{{ scene.years }}年</h3>
    <p v-if="!scene.passed || moving">{{ scene.trace }}</p>
    <p v-else-if="scene.way">
      旗杆背面有你当年教的{{
        scene.way === "bell" ? "末车铃" : "分旗法"
      }}。凹下去的刻痕，叫一双双手磨得发亮。
    </p>
    <p v-else>巩砚的名字下头，有人拿小刀刻了一辆空车。车上只铺了草。</p>
    <strong v-if="scene.passed && scene.way"
      >山口护药 ·
      {{
        scene.way === "bell" ? "备药稳行少用一株灵草" : "凭本领护路多得两块灵石"
      }}</strong
    >
    <button class="back" @click="$emit('leave')">回到擂台</button>
  </section>
</template>
<style scoped>
.caravan {
  position: relative;
  isolation: isolate;
  height: clamp(340px, 53dvh, 570px);
  overflow: hidden;
  background:
    linear-gradient(#142c29aa, transparent 50%, #001e1c66),
    url("/art/foundation-journey/journey-fork.webp") center 75% / cover;
  border: 1px solid #967f57;
}
.caravan .conversation-dock { --conversation-bottom:2%; max-height:59%; padding:4px; }
.caravan:has(.conversation-dock) :is(.hero,.master,.carrier,.cart,.flag) { bottom:35%; }
.caravan .conversation-actions small { display:block; }
.caravan .conversation-actions > small { flex-basis:100%; }
.words {
  position: absolute;
  z-index: 2;
  inset: 5% 5% auto;
  color: #f4e4bd;
  background: #142522e8;
  border-left: 3px solid #c19d63;
  line-height: 1.75;
  padding: 10px 15px;
}
.hero,
.master,
.carrier,
.cart,
.flag {
  position: absolute;
  bottom: 14%;
  filter: drop-shadow(0 5px 4px #101a1bc2);
  object-fit: contain;
  object-position: center bottom;
}
.hero {
  width: 28%;
  height: 50%;
  left: 4%;
}
.master {
  width: 31%;
  height: 51%;
  right: 7%;
}
.carrier {
  width: 32%;
  aspect-ratio: 1;
  bottom: 10%;
  left: 57%;
  background: url("/art/escort/snow-porter.webp") left bottom / 200% 100%
    no-repeat;
  transition: translate 1.4s ease-in-out;
}
.moving .carrier {
  translate: 30% 9%;
  animation: pull 350ms steps(1, end) 4;
}
@keyframes pull {
  50% {
    background-position: right bottom;
  }
}
.cart {
  transform: scaleX(-1);
  height: 34%;
  width: 39%;
  left: 28%;
  bottom: 10%;
  transition: transform 1.4s ease-in-out;
}
.moving .cart {
  transform: translate(25%, 9%) scaleX(-1);
}
.flag {
  left: 48%;
  height: 54%;
  border-left: 5px solid #573c22;
  transform: rotate(-6deg);
}
.flag span {
  display: block;
  background: #883c28;
  color: #ffda93;
  font: 24px serif;
  padding: 8px 14px;
  border: 2px solid #caa66e;
  clip-path: polygon(0 0, 100% 0, 86% 50%, 100% 100%, 0 100%);
}
.old .flag {
  left: 78%;
  height: 37%;
  filter: saturate(0.5);
}
.old .flag span {
  clip-path: polygon(0 0, 82% 2%, 57% 40%, 81% 35%, 45% 76%, 50% 96%, 0 100%);
}
.watch {
  position: absolute;
  bottom: 3%;
  left: 4%;
  background: #122c27ed;
  color: #f9da9c;
  border: 1px solid #cca567;
  padding: 8px 15px;
}
.cart-actions {
  display: flex;
  flex-direction: column;
  align-self: center;
  justify-content: center;
  gap: 12px;
  line-height: 1.65;
}
.cart-actions :is(h3, p, button) {
  margin: 0;
}
.cart-actions small {
  display: block;
  font-size: 14px;
}
.cart-actions .back {
  align-self: flex-start;
}
@media (prefers-reduced-motion: reduce) {
  .cart,
  .carrier,
  .moving .carrier {
    transition: none;
    animation: none;
  }
}
</style>
