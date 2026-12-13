<script setup lang="ts">
import { computed } from "vue";
import { inspectEquipment, type EquipmentContext, type EquipmentId } from "../../equipment";

const props = defineProps<{
  equipment: EquipmentContext;
  tool: EquipmentId;
  phase: "strike" | "impact";
  pursuit?: boolean;
}>();

const finish = computed(() => {
  const { equipment, tool } = props;
  const { active, rank } = inspectEquipment(equipment, tool);
  if (!active || !rank) return;
  const primary = tool === "sword" || tool === "vial";
  const temper = primary ? equipment.workshop.temper[tool] : "plain";
  const refined = rank === 2;
  if (!refined && temper === "plain") return;
  return { refined, temper, reforged: primary && refined && equipment.itemGrowth?.reforged[tool] };
});
</script>

<template>
  <g v-if="finish" class="cast-inlay" :data-phase="phase" :class="{ pursuit }">
    <!-- Keep the second-rank bevel against the existing edge, including the rising first pursuit. -->
    <g v-if="tool === 'sword'" class="steel">
      <path v-if="finish.refined" class="honed-edge" :d="pursuit
        ? 'M10 72Q44 27 86 42Q44 17 10 72Z'
        : 'M8 47Q54 27 86 41Q53 16 8 47Z'" />
      <path v-if="finish.reforged" class="tide-inlay" :d="pursuit
        ? 'M15 65Q36 36 58 36C69 36 69 29 61 32Q57 34 62 35M69 34Q77 35 86 42'
        : 'M12 44Q36 30 56 33C68 35 67 27 59 29Q55 31 61 32M67 31Q76 33 86 41'" />
      <path v-if="finish.temper === 'keen'" class="etching" :d="pursuit
        ? 'M25 50L51 30L37 43L42 36ZM42 32L55 29L46 33Z'
        : 'M22 36L51 26L34 35L40 30ZM42 26L56 26L46 28Z'" />
      <path v-else-if="finish.temper === 'array'" class="etching lattice"
        :transform="pursuit ? 'translate(0 18)' : undefined" d="M9 45L16 38L23 39L16 46ZM12 45L20 38M13 40L19 44" />
    </g>
    <!-- Water stays in front of the bottle. Actual recovery travels back to the caster separately. -->
    <g v-else-if="tool === 'vial'" class="guard">
      <path v-if="finish.refined" class="water-screen" d="M19 20C36 35 35 63 16 77C30 59 31 40 19 20Z" />
      <path v-if="finish.reforged" class="tide-inlay"
        d="M19 20C34 30 38 50 31 56C27 59 27 50 30 51Q32 52 30 54M32 57Q30 68 16 77" />
      <path v-if="finish.temper === 'shell'" class="etching lattice"
        d="M23 32L29 38L32 48L29 58L23 64L27 56L28 48L27 40ZM27 40L30 42M27 56L30 54" />
      <path v-else-if="finish.temper === 'flow'" class="etching lattice"
        d="M12 55C18 61 27 55 24 49C22 45 19 49 22 51M20 59Q25 58 26 54" />
    </g>
    <g v-else class="fret">
      <path v-if="tool === 'bell'" d="M24 29Q38 49 24 69M29 31L34 39L34 46L37 49L34 52L34 59L29 67" />
      <path v-else-if="tool === 'mirror'" d="M17 38L26 33L35 37L26 42ZM21 37L31 38M26 30V45" />
      <path v-else-if="tool === 'cord'" d="M12 51C24 67 33 50 26 49C21 48 23 57 31 56L36 52M16 53L14 57M19 55L17 59" />
    </g>
  </g>
</template>

<style scoped>
.cast-inlay {
  color: #ffeeb3;
  filter: drop-shadow(0 0 3px #e2a244a8);
}
path {
  vector-effect: non-scaling-stroke;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linejoin: round;
  stroke-linecap: round;
}
.honed-edge { fill: #ffab3c91; }
.water-screen { fill: #41e3cf82; stroke: #baffed; stroke-width: 2; }
.guard { transform-origin: 18% 48%; }
.tide-inlay { stroke: #83fff9; stroke-width: 2.2; }
.guard .tide-inlay { stroke: #ffe198; }
.etching { fill: #fff2ac; stroke: #ffbc4f; stroke-width: 1; }
.lattice { fill: #6ad8cf55; stroke: #fff7bc; stroke-width: 1.5; }
.fret { transform-origin: 17% 48%; }
@media (prefers-reduced-motion: no-preference) {
  [data-phase="strike"] .steel { animation: sharpen var(--beat-time) ease-out both; }
  [data-phase="strike"].pursuit .steel { animation-name: sweep; }
  [data-phase="strike"] :is(.guard, .fret) { animation: unfurl var(--beat-time) ease-out both; }
  [data-phase="impact"] { animation: ebb var(--beat-time) ease-out both; }
  @keyframes sharpen {
    from { clip-path: inset(0 92% 0 0); }
    to { clip-path: inset(0 12% 0 0); }
  }
  @keyframes sweep {
    from { clip-path: inset(0 100% 0 0); }
    30%, 55% { clip-path: inset(0); }
    to { clip-path: inset(0 0 0 95%); }
  }
  @keyframes unfurl {
    from { transform: scale(.5, .1); opacity: .15; }
    75% { transform: scale(1.05, .93); }
    to { transform: scale(1); opacity: 1; }
  }
  @keyframes ebb {
    from { opacity: 1; }
    to { opacity: 0; }
  }
}
</style>
