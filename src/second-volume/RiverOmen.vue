<script setup lang="ts">
import { computed, watch } from "vue";
import { useTravelAudio } from "../wayfaring/travel-audio";
import { ease } from "../horizon-cinema/layers";
const props = defineProps<{ progress: number }>();
const audio = useTravelAudio();
watch(
  () => props.progress,
  (p, before) => {
    if (p >= 1) return;
    if (before < 0.07 && p >= 0.07) audio?.cue("sword-lift");
    if (before < 0.56 && p >= 0.56) audio?.cue("water-drop");
    if (before < 0.95 && p >= 0.95) audio?.cue("sword-touchdown");
  },
);
const river = computed(
  () => ease(props.progress, 0.35, 0.49) - ease(props.progress, 0.68, 0.82),
);
const stars = computed(
  () => ease(props.progress, 0.53, 0.59) - ease(props.progress, 0.68, 0.77),
);
const lights = [0, 1, 2].map((i) => ({
  x: 895 + 96 * i,
  y: 190 - 40 * i,
  delay: 0.015 * i,
}));
const dive = (delay: number) =>
  ease(props.progress, 0.39 + delay, 0.58 + delay);
</script>
<template>
  <div
    class="slope"
    :style="{
      opacity: ease(progress, 0.12, 0.22) - ease(progress, 0.27, 0.4),
      transform:
        'translate(' +
        (20 - 76 * progress) +
        '%, ' +
        (progress * 65 - 4) +
        '%) scale(' +
        (1.38 - progress) +
        ')',
    }"
  />
  <div class="water" :style="{ opacity: river }" />
  <div class="palace" :style="{ opacity: stars * 0.9 }" />
  <div class="moon sky" :style="{ opacity: river }" />
  <svg class="ripples" viewBox="0 0 1600 900" preserveAspectRatio="none">
    <g :opacity="stars">
      <g class="moon" fill="#efffff">
        <ellipse cx="1210" cy="744" rx="54" ry="44" opacity=".7" />
        <path
          d="M1140 731h143m-124 36h114m-103 8h79"
          stroke="#175672"
          stroke-width="3"
          opacity=".6"
        />
      </g>
      <circle
        v-for="i in 85"
        :key="i"
        :cx="80 + ((i * 401) % 1439)"
        :cy="612 + ((i * i * 197) % 247)"
        :r="i % 4 === 0 ? 3 : 1.4"
        fill="#deffff"
        :opacity="0.7 + 0.28 * Math.sin(i + progress * 48)"
      />
      <ellipse
        v-for="i in 4"
        :key="i"
        cx="982"
        cy="617"
        :rx="85 + i * 28 + progress * 42"
        :ry="7 + i * 5"
        fill="none"
        stroke="#c4faff"
        stroke-width="2"
        :opacity="1 - i * 0.18"
      />
    </g>
    <g
      v-for="l in lights"
      :key="l.x"
      class="ray"
      :opacity="
        ease(progress, 0.22, 0.3) -
        ease(progress, 0.55 + l.delay, 0.59 + l.delay)
      "
      :transform="
        'translate(' +
        (l.x + progress * 520 - dive(l.delay) * 260) +
        ' ' +
        (l.y + dive(l.delay) * (633 - l.y)) +
        ') rotate(' +
        (6 + 110 * dive(l.delay)) +
        ')'
      "
    >
      <image href="/art/scene-signs/jian.webp" transform="rotate(90)" x="-16" y="-5" width="32" height="113"/>
    </g>
  </svg>
</template>
<style scoped>
.slope,
.water,
.ripples {
  position: absolute;
  width: 100%;
  height: 100%;
  inset: 0;
  pointer-events: none;
}
.slope {
  background: url(/art/scene2d/qingzhang-pass-v1.webp) center/cover;
  mask-image: linear-gradient(transparent 5%, black 45%);
}
.water {
  background:
    linear-gradient(transparent 32%, #11455733 49%, #07263980 77%, #4ab8af55),
    url(/art/cloud-prologue/river.webp) center bottom/cover;
}
.palace {
  position: absolute;
  top: 58%;
  left: 23%;
  width: 77%;
  height: 44%;
  background: url(/art/secret-realms/sunken-palace.webp) center/cover;
  transform: scaleY(-1);
  mask-image: radial-gradient(ellipse, black 15%, transparent 70%);
  mix-blend-mode: screen;
}
.sky {
  position: absolute;
  top: 20.67%;
  left: 75.625%;
  width: min(6.5vw, 11.5vh);
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: radial-gradient(circle at 40% 37%, #cfecfa, #e8fcff 66%);
}
.moon {
  filter: drop-shadow(0 0 18px #efffff) drop-shadow(0 0 47px #aeedff);
}
.ray {
  filter: drop-shadow(0 0 6px #5ed7fa) drop-shadow(0 0 12px white);
}
</style>
