<script setup lang="ts">
import { computed } from "vue";
import type { QiNarrative } from "./narrative-state";

const props = defineProps<{ phase: QiNarrative["phase"] }>();
const disturbed = computed(() => props.phase === "unknown" || props.phase === "prepared");
</script>

<template>
  <div class="cave-atmosphere" :data-phase="phase" aria-hidden="true">
    <div class="cave-atmosphere-art">
      <div v-if="disturbed || phase === 'won'" class="cave-grooves"></div>
      <div v-if="disturbed" class="cave-low-mist"></div>
      <div v-if="phase === 'processed'" class="cave-medicine-light"></div>
    </div>
  </div>
</template>

<style scoped>
.cave-atmosphere {
  position: absolute;
  inset: 0;
  overflow: clip;
  container-type: size;
  pointer-events: none;
}

/* Match NarrativeStage's center/cover crop of stone-ravine-vault.webp (1920 × 1080). */
.cave-atmosphere-art {
  position: absolute;
  top: 50%;
  left: 50%;
  width: max(100cqw, calc(100cqh * 16 / 9));
  height: max(100cqh, calc(100cqw * 9 / 16));
  transform: translate(-50%, -50%);
}

.cave-grooves,
.cave-low-mist,
.cave-medicine-light {
  position: absolute;
  inset: 0;
}

/* Green spill on the notched slabs at right and in the shadow under the herb bed. */
.cave-grooves {
  background:
    radial-gradient(ellipse 2.1% 7% at 65% 26%, #80be907d, #73aa8747 36%, transparent),
    radial-gradient(ellipse 4% 4% at 70% 31%, #98c69687, #6aaf8359 35%, transparent),
    radial-gradient(ellipse 4.3% 4.8% at 76% 34%, #99c8a066, #60977640 43%, transparent),
    radial-gradient(ellipse 9% 8.5% at 69% 36%, #39654d51, transparent),
    radial-gradient(ellipse 10.5% 7% at 31% 44%, #31594557, transparent),
    radial-gradient(ellipse 12% 3.5% at 35% 52%, #20392e65, transparent);
}

.cave-atmosphere[data-phase="won"] .cave-grooves {
  opacity: .24;
}

.cave-low-mist::before,
.cave-low-mist::after {
  content: "";
  position: absolute;
}

/* Mist catches on the bed rim, then spreads along the broken paving at its foot. */
.cave-low-mist::before {
  top: 34%;
  left: 8%;
  width: 37%;
  height: 19%;
  transform: rotate(-8deg);
  background:
    radial-gradient(ellipse 25% 13% at 31% 44%, #c2ddc1b5, #93bfa05e 45%, transparent),
    radial-gradient(ellipse 29% 14% at 54% 47%, #a8d2b1ad, #83af9052 54%, transparent),
    radial-gradient(ellipse 24% 14% at 69% 49%, #c7dfbdb0, #91b89450 50%, transparent),
    radial-gradient(ellipse 38% 30% at 52% 48%, #86b49760, #7da8892f 60%, transparent);
}

.cave-low-mist::after {
  top: 44%;
  left: 25%;
  width: 46%;
  height: 16%;
  transform: rotate(-7deg);
  background:
    radial-gradient(ellipse 23% 13% at 28% 60%, #bdd7bd9e, #93bea161 37%, transparent),
    radial-gradient(ellipse 23% 12% at 46% 56%, #b3d8b994, #82ad9251 38%, transparent),
    radial-gradient(ellipse 23% 9% at 70% 46%, #aacbaa78, #79a48840 39%, transparent),
    radial-gradient(ellipse 37% 26% at 47% 59%, #7faa8e57, #739a7e2b 52%, transparent);
}

/* A small pool on top of the stone worktable and a weaker reflection on its apron. */
.cave-medicine-light {
  background:
    radial-gradient(ellipse 2.7% 1.4% at 48.9% 31.3%, #d7edc6bd, #9fcd9885 32%, transparent),
    radial-gradient(ellipse 4.1% 3.7% at 48.9% 31.6%, #b7d6a679, #7bb08e3b 44%, transparent),
    radial-gradient(ellipse 4.2% 2.9% at 48.8% 36.5%, #9abb8f61, #779b7d38 49%, transparent);
}

@media (prefers-reduced-motion: no-preference) {
  .cave-low-mist::before,
  .cave-low-mist::after {
    animation: cave-mist-drifts 7s ease-in-out infinite alternate;
  }
  .cave-low-mist::after {
    animation-delay: -4s;
  }
  .scene-paused .cave-low-mist::before,
  .scene-paused .cave-low-mist::after {
    animation-play-state: paused;
  }
}

@keyframes cave-mist-drifts {
  from { opacity: .8; translate: -1% 0; }
  to { opacity: 1; translate: 1% -.8%; }
}
</style>
