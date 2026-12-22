<script setup lang="ts">
import { computed } from "vue";
import type { Bout } from "./shadow-duel";
import {
  canCommit,
  goalResult,
  rushLimit,
  goalsFor,
  type ShadowGoal,
  type ShadowVow,
} from "./shadow-goal";

const props = defineProps<{
  bout: Bout;
  vows?: ShadowVow[];
  reward: string;
  armed: boolean;
  busy: boolean;
  replay: boolean;
}>();
defineEmits<{ choose: [goal: ShadowGoal]; arm: [] }>();
const challenge = computed(() => props.bout.challenge);
const goals = computed(() => goalsFor(props.bout.foe));
const goal = computed(() => challenge.value && goals.value[challenge.value.goal]);
const failure = computed(() => goalResult(props.bout));
const progress = computed(() => {
  const c = challenge.value;
  if (!c) return "";
  if (c.goal === "escort")
    return "已挡 " + c.count + "/2 · 留势 ≥ " + Math.ceil(props.bout.battle.maxHp! * 0.4);
  if (c.goal === "herbs") return "封存 " + c.count + "/2";
  return (
    (c.charged ? "此合放锋" : c.count ? "已放锋" : "未放锋") + " · " + rushLimit(props.bout.foe) + " 合内破影"
  );
});
</script>

<template>
  <section v-if="!goal" class="select">
    <span>另起一阵</span>
    <button
      v-for="(def, id) in goals"
      :key="id"
      :title="def.hint"
      :disabled="busy"
      @click="$emit('choose', id)"
    >
      {{ def.name }}{{ vows?.some((v) => v.goal === id) ? " ✓" : "" }}
    </button>
    <small>各限首胜 · {{ reward }}</small>
  </section>
  <section v-else class="trial" aria-live="polite">
    <div v-if="bout.outcome === 'ongoing'">
      <b>{{ goal.name }}</b
      >　{{ progress }}
      <button v-if="canCommit(bout)" :disabled="busy" :aria-pressed="armed" @click="$emit('arm')">
        {{ armed ? "已选 · 再按撤回" : goal.action }}
      </button>
      <span v-if="armed"> 随本合出招</span>
      <span v-else-if="challenge?.charged"> 下一击切莫失手</span>
      <small v-if="!bout.battle.turn">{{ replay ? "已成 · 重温无奖" : "首胜 " + reward }}</small>
    </div>
    <div v-else-if="failure">{{ goal.name }}未成 · {{ failure }}。本阵不计最快。</div>
    <div v-else>
      <b>{{ goal.name }}已成</b> · {{ goal.end
      }}{{
        replay
          ? "已领过此赏。"
          : vows?.some((v) => v.goal === challenge?.goal)
            ? reward
            : busy
              ? "正在记下…"
              : "尚未记下。"
      }}
    </div>
  </section>
</template>

<style scoped>
section {
  font-size: 14px;
  margin-top: 8px;
  color: #efd797;
}
.select {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.trial {
  padding: 5px 10px;
  border-left: 2px solid #86bca8;
  background: #1d3935;
}
button {
  padding: 5px 10px;
  color: #ffecca;
  cursor: pointer;
  border: 1px solid #a58d5b;
  background: #254942;
  margin-left: 6px;
}
button:is(:hover, :focus-visible),
[aria-pressed="true"] {
  background: #e4d2aa;
  color: #282111;
}
small {
  margin-left: 8px;
  color: #cbdfd4;
}
</style>
