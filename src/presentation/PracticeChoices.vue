<script setup lang="ts">
import { arrayWork, realmHarvest, activityName } from "../realm-work";
import { computed } from "vue";
import { actionError, type Activity, type State } from "../core";
import { formatStones } from "../economy";
import { materialNames } from "../economy/realm";
import { monthlyStudy, monthlyWorkIncome, monthlyGatherIncome } from "../preparation-rates";
import { breathWorkRate, incidentalPractice, formatLifeMonths } from "../progression";
import { qiCap } from "../qi-journey/rules";
import { techniqueActivityEffect } from "../techniques";
import { practiceOutcomeNames } from "./practice-outcome";

const props = defineProps<{
  game: State;
  disabled: boolean;
  plan: { batchMonths: number; batchGain: number } | null;
}>();
const selected = defineModel<Activity>({ required: true });
const order: Activity[] = ["cultivate", "meditate", "study", "gather", "work", "train", "rest"];

const options = computed(() => {
  const { game, plan } = props;
  const gather = monthlyGatherIncome(game);
  const study = Math.min(4 - game.study, monthlyStudy(game.wisdom));
  const lantern = game.study < 4 && techniqueActivityEffect(game, "meditate").study;
  const guard = techniqueActivityEffect(game, "train").preventInjury;
  const rate = game.qi < qiCap(game) && game.age + 1 < game.limit ? breathWorkRate(game) : 0;
  const gains: Record<Activity, string> = {
    cultivate: plan ? `常规闭关 ${formatLifeMonths(plan.batchMonths)} · 修为 +${plan.batchGain}` : "",
    meditate: "神识 +1" + (lantern ? " · 心得 +1" : ""),
    study: `心得 +${study}`,
    gather: `灵草 +${gather}` + (game.realm ? ` · ${materialNames[game.realm]} +${gather}` : ""),
    work: `灵石 +${formatStones(monthlyWorkIncome(game))}` + (rate ? " · 归元息" : ""),
    train: "剑意 +1",
    rest: `伤势 ${game.injury} → ${Math.max(0, game.injury - 1)}`,
  };
  const notes: Partial<Record<Activity, string>> = {
    gather: realmHarvest(game.realm)?.task ?? (game.path === "wood" && game.journey.learning.book ? "少时所长 · 识草。即便未学长春诀，也能独自上山采药。" : undefined),
    work: arrayWork(game.realm)?.task ?? (rate ? `归元息随劳作运转，领工钱时仍有清修的 ${rate * 10}% 进境。未满一点的修为留至下月。` : undefined),
    meditate: game.realm ? ["","神识探入阵眼，辨清藏在石下的回流。","收拢丹光，听潮声里极细的第二声回响。","凝神内照，让散入山川的杂音一一沉寂。"][game.realm] : "神识达 8 可识阵，炼丹省灵石。",
    study: "悟性达 8 且心得达 2 可解阵，炼丹省灵草。",
    train: guard ? "护身诀免除历练伤势。" : `剑意再涨 ${4 - game.mastery % 4} 重，伤势将加一层。`,
    rest: "静养每月减一层伤势，服药不耗年月。",
  };
  const remaining = game.realm ? 0 : qiCap(game) - game.qi;
  return order.map(id => {
    const error = actionError(game, id);
    const qi = remaining > 0 ? Math.min(remaining, incidentalPractice({ ...game, age: game.age + 1 }, id).gain) : 0;
    return {
      id, error, name: id === "cultivate" ? "吐纳" : activityName(game.realm,id,practiceOutcomeNames[id]),
      summary: error || gains[id] + (qi > 0 ? ` · 修为 +${qi}` : ""),
      note: notes[id],
    };
  });
});
const note = computed(() => options.value.find(a => a.id === selected.value && !a.error)?.note);
</script>

<template>
  <div class="activity-grid" role="group" aria-label="选择修行">
    <button v-for="a in options" :key="a.id" :aria-pressed="selected === a.id"
      :class="{ selected: selected === a.id }" :disabled="!!a.error || disabled"
      :title="a.error || a.note" @click="selected = a.id">
      <strong>{{ a.name }}</strong><small>{{ a.summary }}</small>
    </button>
    <p v-if="note" role="status">{{ note }}</p>
  </div>
</template>

<style scoped>
.activity-grid { margin: 2px 4px 12px 2px; gap: 7px; }
.activity-grid > button:first-child, .activity-grid > p { grid-column: 1/-1; }
.activity-grid > button:first-child { display: flex; align-items: center; gap: 14px; }
.activity-grid > button:first-child strong { flex: none; }
.activity-grid > button:first-child small { margin: 0; }
.activity-grid > p { margin: 2px 0; font-size: var(--scene-panel-detail); color: #ecd39e; }
.cultivation-panel .activity-grid > button {
  min-height: 42px; padding: 7px 12px; line-height: 1.3;
  border: 1px solid #b9aa766b; border-radius: 4px; background: #0e241f99; color: #f6ecd0;
}
.cultivation-panel .activity-grid > button small { margin-top: 3px; line-height: 1.35; color: #c5d6c7; }
.cultivation-panel .activity-grid > button.selected {
  border-color: #edc881; box-shadow: inset 3px 0 #edc881; background: linear-gradient(105deg,#4f6346,#334737);
}
.cultivation-panel .activity-grid > button.selected strong { color: #ffe1a3; }
.cultivation-panel .activity-grid > button:hover:enabled { border-color: #edd19a; background-color: #38574b; }
.activity-grid > button:focus-visible { outline: 2px solid #ffe1a3; }
@media (min-width:1100px) and (max-height:800px) {
  .activity-grid { margin-bottom:6px; gap:5px; }
  .cultivation-panel .activity-grid > button {
    display:flex; align-items:center; gap:9px; min-height:44px; padding:6px 10px;
  }
  .cultivation-panel .activity-grid > button strong { flex:none; }
  .cultivation-panel .activity-grid > button small { margin:0; }
}
</style>
