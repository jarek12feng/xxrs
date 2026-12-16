<script setup lang="ts">
import { computed } from "vue";
import { projectInteractions } from "../story-interactions";
import type { State, Intent } from "../core";
import { qiPeople, type PersonAction } from "./people";
import { qiQuote } from "./rules";
const props = defineProps<{ game: State; who: keyof typeof qiPeople; busy: boolean; inlineTools?: boolean }>();
const emit = defineEmits<{
  act: [intent: Intent];
  inventory: [];
  facilities: [];
}>();
const actions = {
  scout: [
    ["person:scout", "认识许照岚"],
    ["lesson:scout", "识兽练习 · 灵草 3"],
    ["reward:scales-money", "交付蟒蜕 · 灵石 24"],
    ["reward:scales-medicine", "交付蟒蜕 · 回春散 2、灵草 4"],
  ],
  smith: [
    ["person:smith", "认识裴铸"],
    ["lesson:smith", "试阵练习 · 灵石 10、心得 2"],
    ["reward:core-money", "交付阵枢 · 灵石 32"],
    ["reward:core-training", "保留至筑基后交付 · 护身诀通达"],
  ],
} as const;
const people = computed(() => props.game.qiJourney.people);
const trained = computed(() => props.who === "scout" ? people.value.beastLesson : people.value.constructLesson);
const reward = computed(() => props.who === "scout" ? people.value.scoutReward : people.value.smithReward);
const record = computed(() => [
  people.value[props.who] ? "已相识" : "尚未相识",
  trained.value && (props.who === "scout" ? "已学识兽护身" : "已学辨枢手法"),
  reward.value === "money" && (props.who === "scout" ? "蟒蜕已换灵石" : "阵枢已换灵石"),
  reward.value === "medicine" && "蟒蜕已换回春散和灵草",
  reward.value === "training" && "已交阵枢研修护身诀",
].filter(Boolean).join(" · "));
const options = computed(() => {
  const remaining = actions[props.who].filter(([action]) => {
    if (action.startsWith("person:")) return !people.value[props.who];
    if (action.startsWith("lesson:")) return !trained.value;
    return reward.value === "none";
  });
  return projectInteractions(props.game, remaining.map(([action, label]) => ({ action, label })), qiQuote);
});
</script>
<template>
  <section
    v-if="game.qi >= 120 || game.realm"
    class="qi-people"
    aria-label="山下故人与成长委托"
  >
      <p>{{ qiPeople[who].role }} · {{ record }}</p>
      <p v-if="who === 'scout' && game.qiJourney.people.scales">
        携带：完整蟒蜕 1。两种报酬只能选择一种，交付会消耗蟒蜕。
      </p>
      <p v-if="who === 'smith' && game.qiJourney.people.core">
        携带：失灵阵枢 1。可换眼前灵石，也可保留到筑基后研修；只能选一种。
      </p>
      <div v-if="options.length" class="person-actions">
        <button
          v-for="option in options"
          :key="option.id"
          :disabled="busy || !option.available"
          @click="
            emit('act', { type: 'qiJourney', action: option.action as PersonAction })
          "
        >
          {{ option.label
          }}<small>{{ option.error || "耗时一月" }}</small>
        </button>
      </div>
    <p v-if="who === 'scout' && game.qiJourney.people.scoutReward === 'medicine' && !inlineTools">
      <button :disabled="busy" @click="emit('inventory')">去储物袋服药</button>
    </p>
    <p v-if="who === 'smith' && game.qiJourney.people.smithReward === 'training' && !inlineTools">
      <button :disabled="busy" @click="emit('facilities')">
        往功法中装配护身诀
      </button>
    </p>
    <p v-if="inlineTools">随身工具仍可使用：储物袋查看报酬，功法比较并装配护身诀。</p>
  </section>
  <p v-else>在「洞府修行」贯通小周天，修至炼气中期后，再回来请教。</p>
</template>
<style scoped>
.qi-people {
  padding: 14px;
  margin: 14px 0;
  background: #14271f;
  color: #f4ead3;
  border: 1px solid #a9986d;
  border-radius: 8px;
}
.person-actions {
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr));
  margin-top: 10px;
}
.person-actions button {
  white-space: normal;
  text-align: left;
  padding: 10px;
}
.person-actions small {
  display: block;
  line-height: 1.5;
}
.person-actions button:disabled {
  opacity: 1;
  background: #38483c;
  color: #d9e1d4;
  border: 1px solid #778571;
  cursor: not-allowed;
}
</style>
