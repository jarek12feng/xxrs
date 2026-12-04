<script setup lang="ts">
import { characterArt, heroArt } from "./art";

withDefaults(defineProps<{ gender?: string | null; realm?: number; alt?: string }>(), {
  gender: "male",
  realm: 0,
  alt: "",
});
</script>

<template>
  <span class="hero-portrait">
    <img
      :src="characterArt(heroArt(gender, realm))"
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
.hero-portrait .female-portrait { transform: translateX(-46%); }
</style>
