<script setup lang="ts">
import { refinedTool } from "../../sect-return/reward";
import LineageImpact from "./LineageImpact.vue";
import { computed, shallowRef, watch } from "vue";
import type { CharacterId } from "../../presentation/art";
import type { CombatArt } from "../../combat";
import type { BattleLoadout } from "./cultivation-echo";
import type { CombatBeat } from "./sequence";
import { heroForm, heroSheets, type HeroForm } from "./hero-forms";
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
    const form = (props.art && heroForm(beat.snapshot.effect, props.art, props.loadout)) ??
      gesture ?? heroForm(beat.snapshot.effect, props.art, props.loadout);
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
