<script setup lang="ts">
import TrainAtMat from "./TrainAtMat.vue";
import { learnedCurrent } from "./road-insight";
import { atFirstGate, middleArt } from "./first-breath";
import { computed } from "vue";
import type { State, Intent } from "../core";
import { cultivationQuote, type CultivationAction } from "./rules";
import { foundationFiring } from "../workshop/breakthrough";
const props = defineProps<{
  game: State;
  busy: boolean;
  openSkills?: () => void;
  purpose?: "middle" | "pill";
}>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const action = computed<CultivationAction>(() =>
  props.purpose === "pill" ? "cultivation:herb" : "cultivation:begin",
);
const quote = computed(() => cultivationQuote(props.game, action.value));
const conditions = computed(() => {
  const s = props.game;
  return [
    { label: "修为", value: s.qi, target: 119 },
    { label: "心得", value: s.study, target: 2 },
    { skills: true, label: "主修研修", value: s.journey.main ? s.growth.training[s.journey.main] : 0, target: 1 },
  ];
});
</script>
<template>
  <section
    v-if="
      !game.realm && (purpose === 'pill' || !game.qiJourney.cultivation.middle)
    "
    class="cultivation-preparation"
  >
    <h3>{{ purpose === "pill" ? "玉髓芝 · 筑基主药" : "小周天 · 中期关隘" }}</h3>
    <p v-if="purpose === 'pill'">
      内府药图记着一处地下药脉。玉髓芝的主根可承载筑基药力，普通灵草只能作辅药。循图探采耗半年与灵石6，主根须亲自护住。
    </p>
    <div v-if="purpose !== 'pill'" class="conditions" role="group" aria-label="小周天条件">
      <template v-for="condition in conditions" :key="condition.label">
        <button v-if="condition.skills && !condition.value && openSkills" type="button"
          :disabled="busy" @click="openSkills()">主修未熟练 · 查看功法</button>
        <span v-else :class="{ met: condition.value >= condition.target }">
          {{ condition.value >= condition.target ? '✓' : '缺' }} {{ condition.label }} {{ condition.value }}/{{ condition.target }}
        </span>
      </template>
      <span v-if="game.injury">须先养伤 · 伤势 {{ game.injury }}</span>
    </div>
    <p v-else>
      玉髓芝
      {{
        game.qiJourney.cultivation.roots
      }}
      株。自炼须心得4、神识8，温养{{ foundationFiring.craft }}个月后掌火。携药委托丹师，{{ foundationFiring.commission }}个月可取丹。
    </p>
    <TrainAtMat v-if="purpose !== 'pill' && openSkills" :game="game" :busy="busy" @train="emit('act', $event)" />
    <p v-if="purpose !== 'pill'"><template v-if="!learnedCurrent(game)">平日吐纳，先在丹田蓄气。</template>贯通后{{ middleArt(game) }}强冲会伤及经脉。</p>
    <template v-if="purpose === 'pill' || atFirstGate(game)">
      <button
        :disabled="busy || !!quote.error"
        @click="emit('act', { type: 'qiJourney', action })"
      >
        {{ purpose === "pill" ? "循药图探采玉髓芝" : "闭关半年 · 贯通小周天" }}
      </button>
      <p>{{ quote.error || "中途来信会暂停筹备，实际年月照常计入年龄。" }}</p>
    </template>
  </section>
</template>
<style scoped>
.cultivation-preparation {
  border-left: 2px solid #bca26b;
  padding: 3px 10px;
  margin: 8px 0;
}
.cultivation-preparation h3 { margin: 0 0 4px; font-size: 1em; }
.conditions { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 8px; font-size: .88em; color: #f4c79a; }
.conditions .met { color: #a5dfc0; }
.cultivation-preparation p {
  margin: 4px 0;
  font-size: .88em;
  line-height: 1.45;
}
.cultivation-preparation button {
  padding: 6px 12px;
}
.conditions button { font-size: inherit; color: #ffdfa5; padding: 4px 8px; }
</style>
