<script setup lang="ts">
import TideStudy from "../conclave/TideStudy.vue";
import { computed } from 'vue';
import type { State, Intent } from '../world';
import { formatLifeMonths } from '../progression';
import { formatStones } from '../economy';
import { meetingObjective } from './meeting-objective';
import CommitmentTiming from '../correspondence/CommitmentTiming.vue';
import GoldenRetreatPlan from './GoldenRetreatPlan.vue';
const props = defineProps<{game:State;busy?:boolean}>();
defineEmits<{act:[intent:Intent]}>();
const plan = computed(()=>meetingObjective(props.game));
</script>
<template>
  <section v-if="plan" class="meeting-objective" aria-label="赴会与修行安排">
    <strong>争取归潮入境资格</strong>
    <template v-if="plan.remaining">
      <p>会谷第 {{ game.month + plan.remaining }} 月开场，距今 {{ formatLifeMonths(plan.remaining) }}。当前修为 {{ game.outerSea.cultivation }} / 599。</p>
      <TideStudy :game="game" :busy="busy" @act="$emit('act',$event)"/>
      <GoldenRetreatPlan :game="game" :busy="busy" goal="conclaveMeeting" nested @act="$emit('act', $event)" />
      <details>
        <summary>只候会</summary>
        <p>候会不增加修为、不恢复伤势，也不消耗灵石和灵草。候至来信时年龄 {{ formatLifeMonths(plan.ageAfter) }}，剩余寿元 {{ formatLifeMonths(plan.lifeAfter) }}。</p>
        <CommitmentTiming :game="game" :months="plan.quote.months" />
        <button :disabled="busy || !!plan.quote.error" @click="$emit('act',plan.intent)">{{ plan.title }} · {{ formatLifeMonths(plan.quote.months) }}</button>
      </details>
    </template>
    <template v-else>
      <p>会期已至。正会后仍可补试，旧胜绩保留。可先整备，再自行报名。</p>
      <p v-if="plan.quote.stones">灵石 {{ formatStones(plan.quote.stones) }}</p>
      <p v-if="plan.quote.herbs">灵草 {{ plan.quote.herbs }}</p>
      <button :disabled="busy || !!plan.quote.error" @click="$emit('act',plan.intent)">{{ plan.title }} · {{ formatLifeMonths(plan.quote.months) }}</button>
    </template>
    <p v-if="plan.quote.error" role="status">{{ plan.quote.error }}</p>
    <p>已具备登台所需境界，无须先修满 599。两胜可争取入境资格，第三场自愿争优。</p>
  </section>
</template>
<style scoped>
.meeting-objective { border-left:2px solid #b7aa7c;padding:8px 12px;margin:12px 0; }
p {font-size:13px;line-height:1.7;margin:6px 0;}
button {white-space:normal;padding:8px 12px;}
</style>
