<script setup lang="ts">
import { computed } from "vue";
import type { State, Intent } from "../world";
import { returnToWatch } from "./after-retreat";
import { formatLifeMonths } from "../progression/cultivation";
import { formatStones } from "../economy";
import { maxFundraisingMonths } from "../progression/lineage-practice";
const props = defineProps<{game:State; busy:boolean}>();
defineEmits<{ act:[intent:Intent]; leave:[] }>();
const plan = computed(()=>returnToWatch(props.game));
const leg = computed(()=>Math.min(plan.value?.work ?? 0, maxFundraisingMonths));
</script>
<template>
  <section v-if="plan" class="watch-return" aria-label="旧闸接应">
    <p>{{plan.last}}</p>
    <details>
      <summary>旧闸还剩{{plan.left ? formatLifeMonths(plan.left) : "本月"}} · {{plan.spare<0 ? "行期已紧" : "查看续守"}}</summary>
      <p>立碑前由古渡赴闸需{{formatLifeMonths(plan.trip)}}，托付下一班守闸人{{plan.cost ? "需 "+formatStones(plan.cost)+" 灵石" : "可凭灯免资"}}。{{plan.work ? "按现有灵石还需镇守界隙 "+formatLifeMonths(plan.work)+"。" : ""}}</p>
      <p v-if="plan.spare<0">按此行程已来不及。旧约到期后仍可自行叩门。</p>
      <p v-else-if="plan.error">{{plan.error}}</p>
      <button v-else-if="leg" :disabled="busy" @click="$emit('act',{type:'advance',activity:'work',months:leg})">
        为旧闸筹资 · 镇守{{formatLifeMonths(leg)}}
      </button>
      <button v-else :disabled="busy" @click="$emit('leave'); $emit('act',{type:'nascentJourney',action:{kind:plan.kind}})">
        {{plan.kind==="visitFerry" ? "出关到古渡 · 不耗年月" : "启程赴旧闸 · "+formatLifeMonths(plan.trip)}}
      </button>
    </details>
  </section>
</template>
<style scoped>
.watch-return {padding:6px 9px;border-left:2px solid #956b39;background:linear-gradient(90deg,#c69d542b,transparent)}
.watch-return p {margin:0 0 3px}
.watch-return summary {cursor:pointer;font-weight:600}
@media(prefers-reduced-motion:no-preference){.watch-return{animation:unfold .48s ease-out both}}
@keyframes unfold{from{opacity:0;transform:translateY(4px)}}
</style>
