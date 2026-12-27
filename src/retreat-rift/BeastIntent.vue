<script setup lang="ts">
import { computed } from "vue";
import { duelMana, type BattleState } from "../combat";
import { rivalIntent } from "../combat/rivals";

const props = defineProps<{ battle: BattleState; foe: string }>();
const plan = computed(() => rivalIntent(props.battle, props.foe, props.battle.maxEnemy ?? props.battle.enemy));
</script>

<template>
  <small v-if="plan" class="beast-intent">
    <b>{{ plan.skill.name }}{{ plan.invoke ? " · " + plan.style.artifact.name : "" }}</b>
    · 体力 {{ plan.pools.mana }}/{{ plan.style.mana }} · 凶性 {{ plan.pools.focus }}/{{ plan.style.focus }}
    · 灵力 {{ plan.pools.playerMana }}/{{ duelMana.max }}（基础招回 {{ duelMana.recover }}）
    {{ plan.skill.sign }}
  </small>
</template>

<style scoped>
.beast-intent { display: block; color: #d5f5e2; font-size: 14px; line-height: 1.4; }
b { color: #ffdb98; }
</style>
