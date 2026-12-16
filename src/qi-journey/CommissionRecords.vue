<script setup lang="ts">
import { computed } from 'vue';
import type { State } from '../world';
import { commissions } from './content';
const props=defineProps<{game:State}>();
const records=computed(()=>props.game.qiJourney.commissions.filter((id): id is keyof typeof commissions => Object.hasOwn(commissions, id)).map(id=>({id,...commissions[id]})));
const latest=computed(()=>records.value.at(-1));
const aftermath={herbs:'药庐的补货签已销去，灵草入了药篓；这份药钱已经交清。',healing:'归队弟子的伤药已经领走，药簿留着你的交付记录。',survey:'郁青的图角已经补齐，图资已交清；这张行路图不再等你补录。'};
</script>
<template>
 <section v-if="records.length" class="commission-records" aria-label="已交清的委托">
  <h4>药簿上的交付记录</h4>
  <article v-if="latest"><span class="seal" aria-label="已交清">交清</span><div><strong>{{latest.name}}</strong><p v-if="latest.id === 'healing'">{{latest.text}}</p><p>{{aftermath[latest.id]}}</p></div></article>
  <details v-if="records.length>1"><summary>此前交清的 {{records.length-1}} 份委托</summary><p v-for="record in records.slice(0,-1)" :key="record.id"><strong>{{record.name}}</strong> · {{aftermath[record.id]}}</p></details>
 </section>
</template>
<style scoped>
.commission-records{border-top:1px solid #a48e5c88;margin-top:12px;padding-top:8px}.commission-records h4{margin:6px 0}.commission-records article{display:flex;align-items:flex-start;gap:10px;margin:12px 0}.seal{writing-mode:vertical-rl;border:2px solid #9c7755;color:#dbc298;padding:6px 3px;transform:rotate(-5deg);flex-shrink:0}.commission-records p{line-height:1.6;margin:5px 0}.commission-records small{color:#b9c7b8;line-height:1.6}
</style>
