<script setup lang="ts">
import { computed, ref } from "vue";
import { characterArt, heroArt, maleHeroOutfit } from "./art";

const props = withDefaults(
  defineProps<{
    gender?: string | null;
    realm?: number;
    age?: number;
    alt?: string;
  }>(),
  {
    gender: "male",
    realm: 0,
    age: 0,
    alt: "",
  },
);
const actor = computed(() => heroArt(props.gender, props.realm, props.age));
const missing = ref("");
const portrait = computed(() => {
  const outfit = maleHeroOutfit(actor.value);
  if (!outfit) return;
  const src = "/art/hero-life/" + outfit + "-portrait.webp";
  return missing.value === src ? undefined : src;
});
</script>

<template>
  <span class="hero-portrait">
    <img
      v-if="portrait"
      :key="portrait"
      class="face"
      :src="portrait"
      :alt="alt"
      @error="missing = portrait"
    />
    <img
      v-else
      :src="characterArt(actor)"
      :alt="alt"
      :class="{ 'female-portrait': gender === 'female' }"
    />
  </span>
</template>

<style scoped>
.hero-portrait {
  position: relative;
  display: block;
  flex: none;
  aspect-ratio: 1;
  overflow: hidden;
  border: 1px solid #c2a66f;
  background: radial-gradient(circle at 50% 30%, #52685b, #213b31 74%);
}
.hero-portrait img {
  position: absolute;
  top: 0;
  left: 50%;
  width: 300%;
  max-width: none;
  height: auto;
  transform: translateX(-42%);
}
.hero-portrait .female-portrait {
  transform: translateX(-46%);
}
.hero-portrait .face {
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: none;
}
</style>
