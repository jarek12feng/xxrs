<script setup lang="ts">
import { ref, computed } from "vue";
import type { State } from "../world";
import { heroArt } from "../presentation/art";
import CharacterSprite from "../presentation/CharacterSprite.vue";
import type { peiCrossing } from "./pei-crossing";

const props = defineProps<{
  scene: NonNullable<ReturnType<typeof peiCrossing>>;
  game: State;
  keeper: boolean;
  locked: boolean;
}>();
defineEmits<{ visit: [] }>();
const casting = ref(false);
const route = ref<number>();
const outcome = computed(() => route.value === undefined ? undefined :
  route.value === props.scene.correct ? "across" : "stuck");
</script>

<template>
  <div class="crossing" :class="{ ford: game.social.arena.races?.ford }" :data-result="outcome">
    <div class="account" role="status">
      <strong>{{ casting ? "放木舟试水 · 不耗月" : "断桥争拓 " + scene.years + " 年后" }}</strong>
      {{ !casting ? scene.line : !outcome ? scene.clue : outcome === "across" ? scene.success : scene.failure }}
    </div>
    <template v-if="!casting">
      <button class="launch" :class="{ together: keeper }" :disabled="locked" @click="casting = true">
        <img :src="'/art/' + scene.icon + '.webp'" alt="" />
        <span>{{ scene.title }} · 放舟试水</span>
      </button>
      <button v-if="keeper" class="keeper" :disabled="locked" @click="$emit('visit')">
        <img src="/art/foundation-journey/frontier-boatman.webp" alt="" />
        <span>渡工招手 · 桥下的铜环</span>
      </button>
    </template>
    <template v-else>
      <CharacterSprite class="trial-hero" :character="heroArt(game)" :label="game.name" :facing="1" :pose="outcome ? 'attack' : 'idle'" />
      <img class="trial-boat" src="/art/nascent-journey/empty-skiff.webp" alt="试水木舟" />
      <div class="steps">
        <template v-if="!outcome">
          <button v-for="(label, i) in scene.routes" :key="label" :disabled="locked" @click="route = i">{{ label }}</button>
        </template>
        <button v-else :disabled="locked" @click="route = undefined">再试一回</button>
        <button @click="casting = false; route = undefined">回岸边</button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.crossing { position:absolute; inset:0; display:grid; grid-template-rows:auto minmax(0,1fr) auto; padding:3%; }
.account { background:#10251ff0; padding:9px 13px; line-height:1.6; text-wrap:balance; color:#ffefd8; border-radius:8px; }
.account strong { display:block; color:#f3ce88; }
.crossing button { margin:0; padding:0; }
.crossing .launch,.crossing .keeper { grid-area:2/1; display:flex; flex-direction:column; justify-content:flex-end; align-items:center; justify-self:center; width:47%; min-height:0; padding-bottom:3%; border:0; box-shadow:none; background:transparent; }
.crossing .together { justify-self:start; }
.crossing .keeper { justify-self:end; }
.launch img,.keeper img { height:65%; width:100%; object-fit:contain; object-position:bottom; filter:drop-shadow(0 3px 4px #0007); }
.keeper img { height:80%; }
.crossing button:is(.launch,.keeper):enabled:is(:hover,:focus-visible) { background:transparent; }
.crossing button:is(:hover,:focus-visible) img { filter:drop-shadow(0 1px 5px #ffe89c); }
.crossing span,.steps button { color:#ffefd8; border:1px solid #dfbb80; background:#10251ff2; padding:7px 12px; border-radius:6px; line-height:1.4; }
.steps { grid-area:3/1; display:flex; justify-content:center; gap:8px; }
.steps button:hover { background:#356653; }
.trial-hero,.trial-boat { grid-area:2/1; align-self:end; height:88%; width:35%; object-fit:contain; }
.trial-boat { position:relative; left:40%; width:25%; height:48%; margin-bottom:4%; }
[data-result="across"] .trial-boat { left:57%; transform:translateY(-17%) scale(.65); }
[data-result="stuck"] .trial-boat { left:48%; transform:rotate(-12deg); }
.ford .trial-boat { left:56%; width:19%; height:60%; margin-bottom:12%; }
.ford[data-result="across"] .trial-boat { left:49%; transform:translateY(-14%) scale(.66); }
@media(prefers-reduced-motion:no-preference) {
  .trial-boat { transition:left .65s ease-out, transform .65s ease-out; }
}
@media(max-width:700px) {
  .crossing { font-size:14px; }
  .crossing span,.steps button { font-size:14px; padding:6px; }
}
</style>
