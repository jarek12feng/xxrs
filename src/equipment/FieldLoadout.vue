<script setup lang="ts">
import { fieldHistory } from "./field-history";
import { accordRecipe } from "../combat";
import { techniqueCombatProfile } from "../techniques";
import { pearlPlan } from "./pearl-plan";
import { loadoutPreview } from "../feedback/loadout-preview";
import { formReading } from "../field-signs/reading";
import { computed } from 'vue';
import type { State, Intent } from '../core';
import { artifactSense, controlDescription, controlCosts, inspectEquipment, listEquipment, type EquipmentId } from './index';
import { treasureQuote } from '../treasures/rules';
const props = defineProps<{ game: State; busy: boolean; focus?: EquipmentId }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const plan = computed(() => props.focus === "spiritPearl" ? pearlPlan(props.game) : undefined);
const items = computed(() => {
  const {main,mainActive}=techniqueCombatProfile(props.game);
  const available = listEquipment().map(id => {
    const item = inspectEquipment(props.game, id);
    const action = { kind: item.active ? 'withdraw' as const : 'deploy' as const, item: id };
    const error = treasureQuote(props.game, action).error;
    const sense = id === "tideSeal" || id === "spiritPearl" || id === "tideBlade" ? artifactSense[id] : undefined;
    const link = mainActive && (id==="tideBlade" || id==="tideSeal" || id==="spiritPearl") ? accordRecipe(main,id) : undefined;
    const history = fieldHistory(props.game, id);
    return { id, link, history, sense, ...item, action, error, form: formReading(props.game, id), preview: error ? "" : loadoutPreview(props.game, { kind: action.kind, id }) };
  }).filter(item => item.rank);
  if (props.focus) {
    const priority = (item: typeof available[number]) => {
      if (item.id === props.focus) return 3;
      return item.active ? 2 : 0;
    };
    available.sort((a, b) => priority(b) - priority(a));
  }
  return available;
});
function showChoices(event: Event) {
  const box = event.currentTarget as HTMLDetailsElement;
  if (props.focus && box.open) box.querySelector(".pearl-plan, .field-item")?.scrollIntoView?.({block:"nearest"});
}
</script>
<template>
  <details class="field-loadout" @toggle="showChoices" :class="{ 'field-loadout--focused': focus }">
    <summary>整理随身器物 · {{ controlDescription(game) }}</summary>
    <p v-if="!focus">在此调整出战组合，不耗年月。温养完成的法宝仍需自行出战。</p>
    <p v-if="items.some(item=>item.link)">外海、会谷、离照阵中、渡劫及修行异象里，首合用基础招式破招，或连用两种不同的基础招式，下一合可借主修催动法宝。合招破招并取胜，可练成首个未掌握的合招。异象须收功。换回同一主修和法宝，首合便可用。本门招可紧接，也可先用一式基础招。</p>
    <section v-if="plan" :key="game.sense" class="pearl-plan" aria-label="定神珠出战安排">
      <p>只借珠护识海，留在行囊就能抵御深处阵压。</p>
      <template v-if="plan.months">
        <p>保留现装需神识 {{ game.sense }} → {{ plan.goal }}，尚需凝神 {{ plan.months }} 个月。每次至多一年，遇事停下。</p>
        <button v-if="plan.leg" :disabled="busy" @click="emit('act',{type:'advance',activity:'meditate',months:plan.leg})">
          凝神 {{ plan.leg }} 个月 · 至 {{ game.sense + plan.leg }}
        </button>
        <small v-if="plan.months >= game.limit - game.age">余寿不足以完成全部凝神。</small>
      </template>
      <p v-else>本境当前神识上限不足以同时驾驭这些器物。</p>
      <div v-for="o in plan.options" :key="o.id">
        <details><summary>改用定神珠 · 换下{{o.name}}</summary>
          <p>正确应对时，换装前后相比</p>
          <p v-for="turn in o.turns" :key="turn">{{turn}}</p>
          <button :disabled="busy" @click="emit('act',{type:'treasure',action:{kind:'withdraw',item:o.id}})">先收回{{o.name}}，再选定神珠出战</button>
        </details>
      </div>
    </section>
    <div v-for="item in items" :key="item.id" class="field-item">
      <span>{{ item.definition.name }}<template v-if="item.sense"> · 金丹起，神识 {{game.sense}}/{{item.sense}}</template> · 容量 {{ controlCosts[item.id] }} · {{ item.active ? '已出战' : '在行囊中' }}</span>
      <p v-if="item.link" class="form-info">{{item.link.name}} · {{item.link.hint}}</p>
      <p v-for="mark in item.history" :key="mark" class="form-info">{{mark}}</p>
      <p v-if="item.form" class="form-info">{{ item.form }}</p>
      <p v-if="item.preview && !focus">{{ item.preview }}</p>
      <button :disabled="busy || !!item.error" @click="emit('act', { type: 'treasure', action: item.action })">
        {{ item.active ? '收回' : '出战' }}{{ item.definition.name }}
      </button>
      <small v-if="item.error">{{ item.error }}</small>
      <details v-else-if="item.preview && focus" class="field-preview"><summary>比较器物效果</summary><p>{{ item.preview }}</p></details>
    </div>
    <p v-if="!items.length">行囊中还没有可出战的器物。</p>
    <p role="status" v-if="game.treasures.last">{{ game.treasures.last }}</p>
  </details>
</template>
<style scoped>
.pearl-plan { padding:6px 9px; border-left:2px solid #d2b67c; background:#142e2b; color:#f1e7cd }
@media(prefers-reduced-motion:no-preference){.pearl-plan{animation:attune .55s ease-out}}
@keyframes attune {from{box-shadow:inset 0 0 28px #b7eed678}}
.pearl-plan p { margin:3px 0; line-height:1.45 }
.pearl-plan summary { padding:7px 0; cursor:pointer; color:#ffd88f }
.field-loadout--focused .field-item > :is(span,.form-info) { grid-column:1/-1 }
.field-loadout--focused .field-item > button { grid-column:1/-1; justify-self:start }
.field-item { padding: 8px 0; border-bottom: 1px solid #bca26b44; }
.field-item span, .field-item small { display: block; }
.field-item small { color: #dfcfaa; }
.field-loadout--focused .field-item {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 4px 8px;
  padding-block: 4px;
}
.field-loadout--focused .field-item button { margin-block: 0; }
.field-loadout--focused .field-item > :is(small, .field-preview) { grid-column: 1 / -1; }
</style>
