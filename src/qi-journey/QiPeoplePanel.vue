<script setup lang="ts">
import { canKeepSeal } from "../turning-point/borrow";
import { computed } from "vue";
import { projectInteractions } from "../story-interactions";
import type { State, Intent } from "../core";
import { qiPeople, shopKeeper, shopPassedOn, type PersonAction } from "./people";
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
    ["lesson:scout", "识兽练习"],
    ["reward:scales-money", "交付蟒蜕"],
    ["reward:scales-medicine", "交付蟒蜕"],
  ],
  smith: [
    ["person:smith", "认识裴铸"],
    ["lesson:smith", "试阵练习"],
    ["reward:core-money", "交付阵枢"],
    ["reward:core-training", "交付阵枢 · 护身诀通达"],
  ],
} as const;
const people = computed(() => props.game.qiJourney.people);
const keeper = computed(() => shopKeeper(props.game, props.who));
const trained = computed(() => props.who === "scout" ? people.value.beastLesson : people.value.constructLesson);
const reward = computed(() => props.who === "scout" ? people.value.scoutReward : people.value.smithReward);
const record = computed(() => [
  shopPassedOn(props.game) ? (people.value[props.who] ? "旧簿有名" : "尚未留名")
    : people.value[props.who] ? "已相识" : "尚未相识",
  trained.value && (props.who === "scout" ? "已学识兽护身" : "已学辨枢手法"),
  reward.value === "money" && (props.who === "scout" ? "蟒蜕已换灵石" : "阵枢已换灵石"),
  reward.value === "medicine" && "蟒蜕已换回春散和灵草",
  reward.value === "training" && "已交阵枢研修护身诀",
].filter(Boolean).join(" · "));
const options = computed(() => {
  const remaining = actions[props.who].filter(([action]) => {
    if (action.startsWith("person:")) return !people.value[props.who];
    if (action.startsWith("lesson:")) return !trained.value;
    if (action === "reward:core-training" && props.game.realm > 1) return false;
    return reward.value === "none" && !(props.who === "smith" && props.game.qiJourney.sealUse === "seal:stones");
  });
  return projectInteractions(props.game, remaining.map(([action, label]) => ({
    action, label: action.startsWith("person:") ? "认识" + keeper.value
      : action === "reward:core-training" && !props.game.realm ? "保留至筑基后交付 · 护身诀通达" : label,
  })), qiQuote)
    .map(option => {
      const { cost, reward } = option;
      const terms = [
        cost.herbs && `灵草 −${cost.herbs}`,
        cost.stones && `灵石 −${cost.stones}`,
        reward.healing && `回春散 +${reward.healing}`,
        reward.herbs && `灵草 +${reward.herbs}`,
        reward.stones && `灵石 +${reward.stones}`,
      ].filter(Boolean);
      return { ...option, label: [option.label, ...terms].join(" · ") };
    });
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
        携带：失灵阵枢 1。<template v-if="!game.realm">可换灵石，也可保留到筑基后研修。</template>
        <template v-else-if="game.realm === 1 && game.growth.training.guard < 2">{{ people.smith ? "" : "先与" + keeper + "交谈。" }}可换灵石，也可与{{ keeper }}同拆，研修护身诀。</template>
        <template v-else>可换灵石。</template>
        <strong v-if="canKeepSeal(game)">交出后，借岁阵只能用寿元发动。</strong>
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
          {{ option.label }}
          <small v-if="option.action === 'lesson:smith'">需心得 2，不消耗</small>
          <small>{{ option.error || (option.months === 1 ? "耗时一月" : `耗时 ${option.months} 月`) }}</small>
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
.conversation-dock .qi-people {
  padding: 0;
  margin: 0;
  background: transparent;
  border: 0;
}
@media (min-width: 901px) {
  .conversation-dock .person-actions { grid-template-columns: repeat(auto-fit,minmax(175px,1fr)); }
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
