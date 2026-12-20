<script setup lang="ts">
defineProps<{
  player: number;
  playerMax: number;
  enemy: number;
  enemyMax: number;
  enemyName: string;
  objective?: string;
  projected?: { hp: number; enemy: number };
}>();
</script>

<template>
  <div class="combat-vitals">
    <span>你的气势 {{ player }} / {{ playerMax }}
      <b v-if="projected" :class="{empty: projected.hp <= 0}">→ {{ projected.hp }}</b>
      <meter aria-hidden="true" min="0" :max="playerMax" :value="projected?.hp ?? player" />
    </span>
    <span v-if="objective" class="objective">{{ objective }}</span>
    <span><meter aria-hidden="true" min="0" :max="enemyMax" :value="projected?.enemy ?? enemy" />{{ enemyName }} {{ enemy }} / {{ enemyMax }}
      <b v-if="projected">→ {{ projected.enemy }}</b>
    </span>
  </div>
</template>

<style scoped>
.combat-vitals {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 4px 12px;
  font-size: var(--scene-panel-detail, 14px);
  font-variant-numeric: tabular-nums;
  color: #f4ead3;
}
span:not(.objective) {
  display: flex;
  flex: 1 0 auto;
  align-items: center;
  gap: 10px;
}
span:last-child { justify-content: end; }
.objective { color: #e0d2ab; }
.combat-vitals b { color:#ffe39a; white-space:nowrap; }
.combat-vitals b.empty { color:#ffb39a; }
meter { flex: 1 0 0; width: 0; height: 12px; }
meter::-webkit-meter-bar { background: #385149; border: 0; }
meter::-webkit-meter-optimum-value { background: #8bc3ad; }
span:last-child meter { transform: rotate(180deg); }
span:last-child meter::-webkit-meter-optimum-value { background: #db9663; }
@media (max-width: 600px) {
  .objective { order: 1; flex-basis: 100%; }
}
</style>
