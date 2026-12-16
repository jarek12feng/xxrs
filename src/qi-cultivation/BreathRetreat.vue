<script setup lang="ts">
import { computed, ref } from "vue";
import { actionError, type State, type Intent } from "../world";
import { learnedCurrent } from "./road-insight";
import { atFirstGate, circulationStudy, firstBreathPlan } from "./first-breath";
import { formatLifeMonths } from "../progression";
const props = defineProps<{game:State;busy:boolean;active:boolean}>();
defineEmits<{act:[intent:Intent]}>();
const expanded = ref(false);
const plan = computed(() => props.active && !props.game.realm && !actionError(props.game, "cultivate") ? firstBreathPlan(props.game) : null);
const memory = computed(() => props.active ? learnedCurrent(props.game) : null);
const study = computed(() => {
  const reading = props.active && circulationStudy(props.game);
  return reading && !actionError(props.game, "study") ? reading : null;
});
</script>
<template>
  <p v-if="memory" class="current-note">{{ memory.hint }}</p>
  <button v-if="plan" class="breath-retreat" :disabled="busy"
    @click="$emit('act',{type:'advance',activity:'cultivate',months:plan.months})">
    顺息长修 {{ formatLifeMonths(plan.months) }} · 修为 {{ game.qi }} → {{ game.qi + plan.gain }}
    <small>出关余寿 {{ formatLifeMonths(plan.remaining) }} · {{ plan.due ? "逢约出关" : "遇事即停" }}</small>
  </button>
  <slot />
  <button v-if="study" class="study" type="button" :disabled="busy"
    @click="$emit('act', { type: 'advance', activity: 'study', months: study.months })">
    研读 {{ formatLifeMonths(study.months) }} · 心得 {{ game.study }} → {{ game.study + study.gain }}
    <small>{{ study.due ? "逢约停笔" : "遇事即停" }}</small>
  </button>
  <button v-if="plan" class="custom-duration" :aria-expanded="expanded" @click="expanded = !expanded">
    <span aria-hidden="true">{{ expanded ? "▾" : "▸" }}</span> 自定闭关时长 · 逐月成效
  </button>
  <div v-if="!atFirstGate(game)" v-show="!plan || expanded"><slot name="planner" /></div>
</template>
<style scoped>
.custom-duration { margin: .25rem 0; padding: 5px 0; cursor: pointer; color: #f5dfac; background: transparent; border: none; }
.current-note { margin: 4px 0 8px; color: #c1e0d7; line-height: 1.5; }
.study { margin: 0 8px 4px 0; padding: 6px 12px; }
.study small { margin-left: 8px; color: #efdfbd; }
.breath-retreat {display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;justify-content:space-between;width:100%;padding:8px 12px;margin-block:4px;color:#fce3a6;background:#21473b;border:1px solid #a49266;cursor:pointer}
.breath-retreat small {color:#efdfbd}
</style>
