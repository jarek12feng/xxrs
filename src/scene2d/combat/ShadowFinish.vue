<script setup lang="ts">
import type { Shadow } from "../../field-signs/shadow-record";
import CombatFinish from "./CombatFinish.vue";

defineProps<{ lead: number; turn: number; foe: Shadow }>();
</script>

<template>
  <div class="shadow-finish" :data-shadow="foe" aria-hidden="true">
    <CombatFinish :realm-lead="lead" :turn="turn" :shadow="foe" />
  </div>
</template>

<style scoped>
.shadow-finish {
  position: absolute;
  bottom: 14%;
  left: 59%;
  width: 26%;
  height: 63%;
  pointer-events: none;
  --impact-time: 680ms;
}
[data-shadow="badger"] { height: 43%; }
</style>

<style>
.shadow-practice .ground:has(> .shadow-finish) > strong { z-index: 1; }
@media (prefers-reduced-motion: no-preference) {
  .shadow-practice .ground:has(> .shadow-finish) > .enemy.moving {
    animation: release-shadow 680ms ease-out both;
  }
  @keyframes release-shadow {
    0%, 16% { opacity: .9; }
    38% { opacity: .85; translate: 11% -2%; filter: brightness(1.55); }
    to { opacity: .16; translate: 0 0; }
  }
}
</style>
