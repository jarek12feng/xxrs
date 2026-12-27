<script setup lang="ts">
import { refinedTool } from "../../sect-return/reward";
import LineageImpact from "./LineageImpact.vue";
import { computed, shallowRef, watch } from "vue";
import type { CharacterId } from "../../presentation/art";
import type { CombatArt } from "../../combat";
import type { BattleLoadout } from "./cultivation-echo";
import type { CombatBeat } from "./sequence";
import { gestureForm, heroForm, heroSheets, type HeroForm } from "./hero-forms";
import { useCombatSheets } from "./use-combat-sheets";

const props = defineProps<{
  actor: CharacterId;
  beat: CombatBeat | null;
  art?: CombatArt;
  loadout?: BattleLoadout;
}>();
const sheets = computed(() => heroSheets(props.actor));
const ready = useCombatSheets(() => Object.values(sheets.value ?? {}));
const playing = shallowRef<{ form: HeroForm; src: string }>();

// Empty hands, weapon, and recovery remain locked to the accepted exchange.
// Ignore later UI selections and let an unfinished load wait for the next one.
watch(
  [sheets, () => props.beat],
  ([urls, beat], [previous]) => {
    if (!beat || previous !== urls) playing.value = undefined;
    if (!beat || beat.phase !== "approach" || !urls) return;
    const tool = refinedTool(beat.snapshot.technique);
    // Preserve an explicit manual's gesture. A thrown tool needs free hands.
    const gesture = tool === "tideSeal" ? "breath" : tool === "spiritPearl" ? "spring" :
      props.art === "bellWard" || props.art === "vialStream" ? "spring" :
      props.art === "tideCut" || props.art === "windSnare" || props.art === "mirrorRay" ? "breath" :
      beat.relic === "sky" ? "breath" : beat.relic === "jade" ? "spring" : undefined;
    const manual = gestureForm(beat.snapshot.playerCast) ?? heroForm(beat.snapshot.effect, props.art, props.loadout);
    const form = props.art && manual ? manual : gesture ?? manual;
    playing.value =
      form && ready.value.has(urls[form])
        ? { form, src: urls[form] }
        : undefined;
  },
  { immediate: true },
);
</script>

<template>
  <LineageImpact :loadout="loadout" :beat="beat" :art="art" />
  <span
    v-if="
      beat &&
      playing &&
      (beat.snapshot.player > 0 ||
        beat.phase === 'approach' ||
        beat.phase === 'strike')
    "
    :key="beat.snapshot.turn"
    aria-hidden="true"
    class="hero-frames"
    :data-release="beat.snapshot.playerCast?.effect"
    :data-hero-form="playing.form"
    :data-refined-form="refinedTool(beat.snapshot.technique)"
    :data-beat="beat.phase"
    :style="{ '--hero-beat': beat.phaseMs + 'ms' }"
  >
    <i :style="{ backgroundImage: 'url(' + playing.src + ')' }" />
  </span>
</template>

<style>
.hero-frames {
  display: none;
}
@media (prefers-reduced-motion: no-preference) {
  .character-sprite:has(> .hero-frames) {
    position: relative;
  }
  :is(.character-sprite, .lizhao-hero):has(> .hero-frames)
    > :is(img, .sprite-fallback) {
    opacity: 0;
  }
  .hero-frames {
    display: block;
    position: absolute;
    inset: 0;
    pointer-events: none;
    container-type: size;
  }
  .hero-frames > i {
    position: absolute;
    bottom: 0;
    left: 50%;
    translate: -50% 0;
    height: min(100cqh, 156cqw);
    aspect-ratio: 2;
    background-size: 200% 200%;
    background-repeat: no-repeat;
  }
  .hero-frames[data-beat="strike"] > i {
    animation: hero-release var(--hero-beat) step-end both;
  }
  .rival-frames[data-swing="strike"][data-release="needles"] > i,
  .hero-frames[data-beat="strike"][data-release="needles"] > i {
    animation-name: split-sword;
  }
  .rival-frames[data-swing="strike"][data-release="bloom"] > i,
  .hero-frames[data-beat="strike"][data-release="bloom"] > i {
    animation-name: lift-roots;
  }
  .rival-frames[data-swing="strike"][data-release="rebound"] > i,
  .hero-frames[data-beat="strike"][data-release="rebound"] > i {
    animation-name: close-palms;
  }
  .rival-frames[data-swing="strike"][data-release="shell"] > i,
  .hero-frames[data-beat="strike"][data-release="shell"] > i { animation-name: fold-ward; }
  .rival-frames[data-swing="strike"][data-release="lantern"] > i,
  .hero-frames[data-beat="strike"][data-release="lantern"] > i { animation-name: raise-light; }
  .rival-frames[data-swing="strike"][data-release="pollen"] > i,
  .hero-frames[data-beat="strike"][data-release="pollen"] > i { animation-name: flick-needle; }
  :is(.rival-frames[data-swing="strike"],.hero-frames[data-beat="strike"])[data-release="unite"] > i {animation-name: converge}
  :is(.rival-frames[data-swing="strike"],.hero-frames[data-beat="strike"])[data-release="twins"] > i {animation-name: close-palms}
  :is(.rival-frames[data-swing="strike"],.hero-frames[data-beat="strike"])[data-release="divide"] > i {animation-name: split-sword}
  :is(.rival-frames[data-swing="strike"],.hero-frames[data-beat="strike"])[data-release="vein"] > i {animation-name: fold-ward}
  :is(.rival-frames[data-swing="strike"],.hero-frames[data-beat="strike"])[data-release="axis"] > i {animation-name: raise-light}
  :is(.rival-frames[data-swing="strike"],.hero-frames[data-beat="strike"])[data-release="lotus"] > i {animation-name: lift-roots}
  :is(.rival-frames[data-swing="strike"],.hero-frames[data-beat="strike"])[data-release="frost"] > i {animation-name: command-blades}
  :is(.rival-frames[data-swing="strike"],.hero-frames[data-beat="strike"])[data-release="orbit"] > i {animation-name: orbit-palms}
  @keyframes converge {
    0% {background-position:0 0}
    15% {background-position:100% 0}
    66%,100% {background-position:0 100%}
  }
  @keyframes command-blades {
    0%,55% {background-position:100% 0}
    30% {background-position:0 0}
    74%,100% {background-position:0 100%}
  }
  @keyframes orbit-palms {
    0% {background-position:0 100%}
    27% {background-position:0 0}
    62%,100% {background-position:100% 0}
  }
  @keyframes fold-ward {
    0% {background-position:0 100%}
    18% {background-position:100% 0}
    42%,100% {background-position:0 0}
  }
  .hero-frames[data-beat="impact"][data-release="shell"] > i {
    background-position:0 0;
  }
  @keyframes raise-light {
    0% {background-position:0 0}
    18% {background-position:100% 0}
    64%,100% {background-position:0 100%}
  }
  @keyframes flick-needle {
    0% {background-position:100% 0}
    16% {background-position:0 100%}
    70%,100% {background-position:100% 100%}
  }
  @keyframes split-sword {
    0%,49% {background-position:100% 0}
    26%,70%,100% {background-position:0 100%}
  }
  @keyframes lift-roots {
    0% {background-position:0 0}
    28% {background-position:100% 0}
    78%,100% {background-position:0 100%}
  }
  @keyframes close-palms {
    0% {background-position:100% 0}
    65%,100% {background-position:0 0}
  }
  .hero-frames[data-beat="impact"] > i {
    background-position: 0 100%;
  }
  .hero-frames[data-beat="return"] > i {
    background-position: 100% 100%;
  }
  .hero-frames[data-refined-form][data-beat="strike"] > i {
    animation:none;
    background-position:100% 0;
  }
  .hero-frames:not([data-refined-form])[data-hero-form="spring"][data-beat="impact"]::after {
    content: "";
    position: absolute;
    left: 87%;
    bottom: -8%;
    width: 96%;
    height: 22%;
    border-radius: 50%;
    border: 2px solid #cfffa6;
    box-shadow:
      0 0 8px #84ea7d,
      inset 0 0 12px #84ea7d;
    translate: -50% 0;
    animation: root-pulse var(--hero-beat) ease-out both;
  }
}
@keyframes hero-release {
  0% {
    background-position: 100% 0;
  }
  67%,
  100% {
    background-position: 0 100%;
  }
}
@keyframes root-pulse {
  from {
    scale: 0.1;
  }
  to {
    scale: 1.5;
    opacity: 0;
  }
}
</style>
