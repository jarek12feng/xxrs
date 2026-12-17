<script setup lang="ts">
import { computed } from "vue";
import type { Intent, State } from "../world";
import { actionError } from "../world";
import { monthlyGatherIncome, monthlyWorkIncome } from "../preparation-rates";
import { qiQuote, qiPower } from "./rules";
import { qiRoutes } from "./content";
import { lastSign, ledgeVigor } from "./vault-trail";

const props = defineProps<{ game: State; busy: boolean; compact?: boolean }>();
defineEmits<{ enter: []; inspect: []; act: [intent: Intent] }>();
const trail = computed(() => props.game.qiJourney.vaultTrail);
const plan = computed(() => qiQuote(props.game, "enter:ledge"));
const cost = computed(() => plan.value.settlement.cost);
const vigor = computed(() =>
  ledgeVigor(props.game, qiPower(props.game, trail.value?.route).hp),
);
const missing = computed(() => {
  const stones = (cost.value.stones ?? 0) - props.game.stones;
  const herbs = (cost.value.herbs ?? 0) - props.game.herbs;
  return [stones > 0 && "灵石 " + stones, herbs > 0 && "灵草 " + herbs]
    .filter(Boolean)
    .join("、");
});
const prep = computed(() => {
  const s = props.game;
  if (s.injury)
    return { activity: "rest", label: "静养一月 · 伤势 " + s.injury } as const;
  if (s.stones < (cost.value.stones ?? 0))
    return {
      activity: "work",
      label: "劳作一月 · 灵石 +" + monthlyWorkIncome(s),
    } as const;
  if (s.herbs < (cost.value.herbs ?? 0))
    return {
      activity: "gather",
      label: "采药一月 · 灵草 +" + monthlyGatherIncome(s),
    } as const;
});
</script>
<template>
  <section v-if="trail" class="vault-retry" aria-label="内府旧痕">
    <p>上回见过 · {{ lastSign(game) }}。</p>
    <div class="retry-actions">
      <button :disabled="busy || !!plan.error" @click="$emit('enter')">
        沿侧道回残钟旁 · 余势 {{ vigor }}
        <span class="entry-cost">
          {{ qiRoutes[trail.route].name }} · 一月 · 灵石 {{ cost.stones
          }}{{ cost.herbs ? " · 灵草 " + cost.herbs : "" }}
        </span>
      </button>
      <button
        v-if="prep && !actionError(game, prep.activity)"
        :disabled="busy"
        @click="
          $emit('act', { type: 'advance', activity: prep.activity, months: 1 })
        "
      >
        {{ prep.label }}
      </button>
      <button v-if="compact" :disabled="busy" @click="$emit('inspect')">
        换条路
      </button>
    </div>
    <small v-if="missing && prep?.activity !== 'rest'">还差{{ missing }}</small>
    <small v-else-if="plan.error">{{ plan.error }}</small>
    <small v-else-if="!compact"
      >绕过巡廊，沿用上次过廊余势。若想换行装或多留气势，可再闯正门。</small
    >
  </section>
</template>
<style scoped>
.vault-retry {
  font-size: 14px;
  line-height: 1.5;
}
.vault-retry p {
  margin: 0 0 5px;
}
.retry-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.retry-actions button {
  font-size: 14px;
  cursor: pointer;
  color: #ffeac0;
  background: #244637;
  border: 1px solid #ac9563;
  padding: 5px 9px;
  line-height: 1.45;
}
.retry-actions button:disabled {
  opacity: 0.74;
  cursor: default;
}
.retry-actions button:enabled:hover {
  background: #41654f;
}
.retry-actions .entry-cost {
  display: block;
  font-size: 13px;
  color: inherit;
}
.vault-retry small {
  display: block;
  font-size: 13px;
}
</style>
