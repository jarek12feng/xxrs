<script setup lang="ts">
import { computed, ref } from "vue";
import type { State } from "../world";
import { characterArt, characterFlip, heroArt, sceneSpeakerArt } from "../presentation/art";
import OccasionScene from "../presentation/OccasionScene.vue";
import { returnVisit } from "./return-visit";

const props = defineProps<{ game: State; months: number; busy: boolean }>();
const visit = computed(() => returnVisit(props.game, props.months));
const open = ref(false);
</script>
<template>
  <template v-if="visit">
    <button :disabled="busy" @click="open = true">去院里见苏婉宁</button>
    <OccasionScene
      v-if="open"
      title="出关 · 檐下旧图"
      speaker="苏婉宁"
      background="/art/foundation-journey/reunion-courtyard.webp"
      :hero="characterArt(heroArt(game))"
      :hero-facing="characterFlip(heroArt(game), 'idle', 1)"
      actor-top="20%"
      :partner-facing="-1"
      :partner="sceneSpeakerArt.苏婉宁"
      :opening="visit.opening"
      :choices="visit.choices"
      @close="open = false"
    />
  </template>
</template>
