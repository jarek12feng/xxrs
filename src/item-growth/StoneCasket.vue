<script setup lang="ts">
defineProps<{ open: boolean }>();
</script>

<template>
  <span class="stone-casket prop-art" :class="{ open }" aria-hidden="true">
    <i class="stone-base"></i><i class="stone-lid"></i>
  </span>
</template>

<style scoped>
.stone-casket {
  display: block;
  position: relative;
  width: clamp(85px, 12vw, 166px);
  aspect-ratio: 1.9;
  filter: drop-shadow(2px 5px 3px #101712ba);
}
.stone-base, .stone-lid { position: absolute; }
.stone-base {
  inset: 17% 0 2%;
  clip-path: polygon(0 28%, 76% 5%, 100% 21%, 95% 77%, 24% 100%, 3% 82%);
  background: conic-gradient(from 83deg at 23% 53%, #38403870 0 91deg, #c0c1aa38 92deg 186deg, #14201899 187deg),
    url("/art/item-growth/sealed-cache.webp") 60% 97% / 330% auto;
}
.stone-lid {
  inset: 4% 0 43%;
  clip-path: polygon(0 49%, 74% 4%, 100% 28%, 98% 51%, 24% 96%, 0 73%);
  background: linear-gradient(164deg, #b8b8a347 18%, #d2d4b65c 51%, #8d99844a 65%, #303a34b8 68%),
    url("/art/item-growth/sealed-cache.webp") 64% 11% / 280% auto;
}
.stone-lid::after {
  content: "沉井";
  position: absolute;
  inset: 22% 24% auto 30%;
  font: bold clamp(9px, 1.25vw, 17px)/1 serif;
  color: #405146;
  transform: rotate(-13deg) skewX(22deg);
  text-shadow: 0 1px #d3d0b0;
}
.open .stone-lid { transform: translate(-6%, -17%); }
</style>
