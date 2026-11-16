<script setup lang="ts">
import { thunderRecoveryGuidance } from './recovery-guidance';
import { computed } from 'vue';
import type { State } from '../core';
import { equipmentControl } from '../equipment';
import { combatUnit } from '../combat/scale';
const props = defineProps<{ game: State; busy: boolean }>();
defineEmits<{ inspect: [] }>();
const control = computed(() => equipmentControl(props.game));
const rows = computed(() => {
  const s = props.game, p = s.itemGrowth.golden;
  // Equipment terms settle in realm units; quote the numbers shown in combat.
  const unit = combatUnit(s.realm);
  return [
    {name:'镇潮印 · 承雷护体', progress:s.outerSea.attuned ? p.seal ? '内府潮图已融入印中' : '已温养，可布泄流三阵亲手续炼' : '须在退潮内府争取并温养', use:`续炼后，正确守势额外减伤${3*unit}。`, active:s.treasures.artifacts.includes('tideSeal')},
    {name:'定神珠 · 辨势守神', progress:s.conclave.attuned ? p.pearl ? '归潮深层拓本已融入珠中' : '已温养，可循三重回声亲手续炼' : '须在归潮秘境争取并温养', use:`续炼后，正确辨影额外减伤${3*unit}。`, active:s.treasures.artifacts.includes('spiritPearl')},
    {name:'潮纹剑 · 蓄势破雷', progress:p.blade==='attuned' ? p.proven ? '已亲自蓄势破罡' : '已温养，可出战并赴试罡石台' : p.blade==='embryo' ? '已取得剑胚，须回港温养' : '药船旧器谱记有离照器室；走通分潮石道后，可护神入室争取剑胚', use:`守势或辨影后，正确反击额外伤害${10*unit}、承伤增加${2*unit}，连续抢攻不触发。新开正式雷劫中，这次反击还能截断来雷：削雷再增${30*unit}、反震只余两成。`, active:s.treasures.artifacts.includes('tideBlade')},
  ];
});
</script>
<template>
  <section class="thunder-preparation" aria-label="雷前问法与法宝准备">
    <strong>雷前问法 · 手中的器物</strong>
    <p>古渡传讲人将三幅器纹推到你面前：“试雷拆的是引雷阵，真正的劫雷却是一重接着一重。印可助你承压，珠可助你辨势，剑能借蓄势破雷。取来以后，还要亲自温养、御使。”</p>
    <p>正式接雷依次是青霆承压、紫电辨影、合劫破隙。气势与药物消耗逐重延续，不能中途换装；每合仍可主动退劫。新开雷劫中，连续护体削雷只余三成；守势或辨势后的正确反击能削弱来雷，须交替应对。</p>
    <p>{{ thunderRecoveryGuidance(game) }}</p>
    <details>
      <summary>查看三宝来路与当前准备</summary>
      <div v-for="row in rows" :key="row.name">
        <strong>{{ row.name }} · {{ row.active ? '已出战' : '未出战' }}</strong>
        <p>{{ row.progress }}。{{ row.use }}</p>
      </div>
      <p>当前御器 {{ control.used }}/{{ control.capacity }}。持有不等于出战，三宝合计容量24，须按神识容量取舍；正式接雷中不能换装。此处不要求集齐三宝。</p>
    </details>
    <button :disabled="busy" @click="$emit('inspect')">请看旧器谱与温养台</button>
  </section>
</template>
<style scoped>
.thunder-preparation { border-left: 2px solid #b6a974; padding: 10px 14px; margin: 12px 0; background: #d5cf9820; }
p { line-height: 1.7; }
details div { margin-top: 14px; }
button { margin-top: 10px; }
</style>
