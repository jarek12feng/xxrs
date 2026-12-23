<script setup lang="ts">
import { computed } from "vue";
import type { State, Intent } from "../core";
import { herbsForPair, springEscortStock } from "./practice-pair";
import { encounters } from "../expedition/content";
import { herbBundle } from "../economy/prices";
import { growthPreview } from "../growth-preview";
import { trainingError } from "../growth";
import { activityInterruption } from "../scene-activity";
import { loopDef } from "../short-loop/content";
import { techniques, techniqueCosts, techniqueStudyRequired } from "../techniques";
import CombatGrowth from "../feedback/CombatGrowth.vue";

const props = defineProps<{ game: State; busy: boolean }>();
const emit = defineEmits<{ work: [job: string]; act: [intent: Intent] }>();
const cost = techniqueCosts.train;
const fare = encounters[0]!.cost;
const plan = computed(() => {
  const s = props.game;
  const main = s.journey.main;
  if (s.realm || !main || !s.journey.learning.book || s.expedition.cleared || activityInterruption(s)) return;
  const name = techniques[main].name;
  if (s.growth.training[main]) return { name, trained: true as const };
  const needsStudy = s.study < techniqueStudyRequired;
  const needsFare = s.stones < cost.stones + fare;
  const canTrain = !trainingError(s, main);
  const spare = s.herbs - cost.herbs;
  const needsGrass = spare < (main === "spring" ? herbsForPair : 0);
  const job = s.shortLoops.work?.def ?? (needsStudy || needsFare ? "ledger" : needsGrass ? "sort" : "");
  return {
    name, main, trained: false as const, needsStudy, needsFare, canTrain, spare,
    stock: main === "spring" ? springEscortStock(spare) : "",
    buy: needsGrass && !needsStudy && s.stones >= cost.stones + fare + herbBundle.cost.stones,
    job: loopDef(job),
    sample: growthPreview(s, {kind: "training", id: main}).sample,
  };
});
</script>

<template>
  <span v-if="plan?.trained" role="status">{{ plan.name }}已熟练 · 可到关前护送药车</span>
  <details v-else-if="plan" class="first-training">
    <summary>行前研修 · {{ plan.name }}入门 → 熟练</summary>
    <CombatGrowth v-if="plan.sample" :sample="plan.sample" compact />
    <p>心得 {{ game.study }} / {{ techniqueStudyRequired }}（不扣） · 花灵石 {{ cost.stones }}、灵草 {{ cost.herbs }}</p>
    <p v-if="plan.needsStudy">还缺 {{ techniqueStudyRequired - game.study }} 点心得，代校药单交差可得 {{ loopDef("ledger")!.bonus!.study }} 点。</p>
    <p v-else-if="plan.needsFare">留出护车补给 {{ fare }} 枚，还差 {{ cost.stones + fare - game.stones }} 枚灵石。</p>
    <p v-else-if="plan.spare < 0">还差 {{ -plan.spare }} 株灵草，可去药铺分拣。</p>
    <p v-if="plan.stock">研修后{{ plan.stock }}</p>
    <div v-if="plan.buy || plan.job" class="restock">
      <button v-if="plan.buy" class="buy-herbs" :disabled="busy" @click="emit('act', {type:'supplies'})">购灵草 {{ herbBundle.reward.herbs }} · 灵石 −{{ herbBundle.cost.stones }}</button>
      <button v-if="plan.job" class="find-work" :disabled="busy" @click="emit('work', plan.job.id)">
        {{ game.shortLoops.work ? "续办" : "去看" }}{{ plan.job.title }}
      </button>
    </div>
    <button v-if="plan.canTrain" class="train" :disabled="busy" @click="emit('act', {type:'trainTechnique', technique:plan.main})">
      研修{{ plan.name }} · 余灵石 {{ game.stones - cost.stones }}、灵草 {{ plan.spare }}
    </button>
  </details>
</template>
<style scoped>
.first-training { padding: 5px 0; border-top: 1px solid #af98664d; }
.first-training summary { cursor: pointer; line-height: 1.8; color: #efcf91; }
.first-training p { margin: 4px 0; line-height: 1.5; color: #dedcc8; }
.first-training button { margin-top: 5px; }
.restock { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(165px, 100%), 1fr)); gap: 6px; }
</style>
