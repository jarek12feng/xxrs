<script setup lang="ts">
import { computed } from "vue";
import type { Move } from "../expedition/content";
import type { practiceComparison } from "./practice-comparison";
const props = defineProps<{ comparison: ReturnType<typeof practiceComparison>; move: Move; technique: string; borrowedHerb: boolean; busy: boolean }>();
const emit = defineEmits<{ compareHerb: [borrow: boolean] }>();
const trial = computed(() => props.borrowedHerb && props.move === "guard" ? props.comparison.supplied : null);
const baseline = computed(() => trial.value ? props.comparison.actual : props.comparison.basic);
const result = computed(() => trial.value ?? props.comparison.actual);
const changes = computed(() => {
  const before = baseline.value, after = result.value;
  if (!before || !after) return "";
  const differences = [];
  for (const [key, label] of [["damage", "伤敌"], ["incoming", "承伤"], ["healing", "回气"]] as const) {
    const delta = after[key] - before[key];
    if (delta) differences.push(label + (delta > 0 ? " +" : " −") + Math.abs(delta));
  }
  return differences.join(" · ") || (trial.value ? "与空手守势相同" : "与未运主修时相同");
});
</script>
<template>
  <div v-if="baseline && result" class="exchange-reading" role="status">
    <details>
      <summary>{{ trial ? "带草守势" : technique }} · {{ changes }}</summary>
    <table>
      <caption class="sr-reading">{{ trial ? "比较带草前后的守势" : "以同一招迎这道横扫，比较主修功法的作用" }}</caption>
      <thead>
        <tr><th scope="col">这一合</th><th scope="col">{{ trial ? '空手守势' : '未运主修' }}</th><th scope="col"><span aria-hidden="true">→ </span>{{ trial ? '带草守势' : technique }}</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row">伤敌</th><td>{{ baseline.damage }}</td><td :class="{ changed: result.damage !== baseline.damage }">{{ result.damage }}</td></tr>
        <tr><th scope="row">承伤</th><td>{{ baseline.incoming }}</td><td :class="{ changed: result.incoming !== baseline.incoming }">{{ result.incoming }}</td></tr>
        <tr v-if="result.healing || baseline.healing"><th scope="row">回气</th><td>{{ baseline.healing }}</td><td :class="{ changed: result.healing !== baseline.healing }">{{ result.healing }}</td></tr>
      </tbody>
    </table>
    <p v-if="result.note">{{ result.note }}</p>
    </details>
    <p v-if="comparison.withoutSword">同一招反击，卸剑伤敌 {{ comparison.withoutSword.damage }}，佩剑伤敌 {{ result.damage }}。</p>
    <template v-if="move === 'guard' && comparison.needsHerb && comparison.supplied && comparison.supplied.healing > (comparison.actual?.healing ?? 0)">
      <p v-if="trial">借来的灵草只供药坪试演。</p>
      <p v-else>袖中没有灵草，这一守未能借药回气。</p>
      <button class="herb-trial" type="button" :disabled="busy" @click="emit('compareHerb', !trial)">
        {{ trial ? '收起灵草，空手再守' : '借一株草再守' }}
      </button>
    </template>
  </div>
</template>
<style scoped>
.exchange-reading { margin:8px 0 0; }
.exchange-reading details { margin:0; }
.exchange-reading summary { cursor:pointer; font-weight:600; color:#f2d99e; line-height:1.6; font-variant-numeric:tabular-nums; }
.exchange-reading table { width:100%; border-collapse:collapse; font-variant-numeric:tabular-nums; text-align:right; color:#efe6cc; }
.exchange-reading th, .exchange-reading td { padding:4px 8px; font-size:14px; line-height:1.45; }
.exchange-reading th { font-weight:normal; }
.exchange-reading tr > :first-child { text-align:left; padding-left:0; }
.exchange-reading thead { border-bottom:1px solid #a392644f; color:#d0c09a; }
.exchange-reading tbody tr + tr { border-top:1px solid #e1c68a16; }
.exchange-reading td.changed { color:#f6dc9d; font-weight:700; }
.exchange-reading .herb-trial { min-height:36px; padding:5px 10px; }
.exchange-reading p { line-height:1.55; margin:8px 0; }
.sr-reading { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
</style>
