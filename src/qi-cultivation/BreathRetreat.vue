<script setup lang="ts">
import { computed } from "vue";
import { actionError, type State, type Intent } from "../world";
import { firstBreathPlan } from "./first-breath";
import { formatLifeMonths } from "../progression";
const props = defineProps<{game:State;busy:boolean}>();
defineEmits<{act:[intent:Intent]}>();
const plan = computed(() => firstBreathPlan(props.game));
</script>
<template>
  <button v-if="plan && !actionError(game,'cultivate')" class="breath-retreat" :disabled="busy"
    @click="$emit('act',{type:'advance',activity:'cultivate',months:plan.months})">
    顺息长修 {{ formatLifeMonths(plan.months) }} · 修为 {{ game.qi }} → {{ game.qi + plan.gain }}
    <small>出关余寿 {{ formatLifeMonths(plan.remaining) }} · {{ plan.due ? "逢约出关" : "遇事即停" }}</small>
  </button>
</template>
<style scoped>
.breath-retreat {display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;justify-content:space-between;width:100%;padding:8px 12px;margin-block:4px;color:#fce3a6;background:#21473b;border:1px solid #a49266;cursor:pointer}
.breath-retreat small {color:#efdfbd}
</style>
