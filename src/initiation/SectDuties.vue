<script setup lang="ts">
import { sectService } from "../qi-cultivation/sect-service";
import { formatStones } from "../economy/stones";
import { computed } from 'vue';
import type { Intent, State } from '../core';
import { cultivationQuote } from '../qi-cultivation/rules';
import { dutyIncome } from '../preparation-rates';
import { currentOffice, identity, officeName } from '../recognition/rules';

const props = defineProps<{ game: State; locked: boolean }>();
const emit = defineEmits<{ act: [intent: Intent] }>();
const duties = computed(() => {
  const s = props.game;
  const herbs = { id: 'herbs', name: '送药济人', terms: `赴诊一月，灵草 −2。辨药施治后灵石 +${dutyIncome(s,'herbs')}，${s.foundation >= 24 ? '根基已达本项上限' : '根基 +1'}，贡献 +2。` } as const;
  const watch = { id: 'watch', name: '守护夜路', terms: `赴路一月。护送全队后灵石 +${dutyIncome(s,'watch')}，贡献 +2。` } as const;
  const copy = { id: 'copy', name: '整理旧卷', terms: `入阁一月，先付灵石 3。校勘验收后收 ${dutyIncome(s,'copy')} 灵石，${s.study >= 4 ? '心得已满' : '心得 +1'}，贡献 +2。` } as const;
  const ordered = s.journey.branch === 'jian' ? [watch, herbs, copy] : [herbs, watch, copy];
  return ordered.map(duty => {
    const task = sectService(s.realm, duty.id);
    const extra = duty.id === "copy" && s.study < 4 ? "，心得 +1" : duty.id === "herbs" && s.foundation < 24 ? "，根基 +1" : "";
    const net = task?.net ? "（" + (duty.id === "herbs" ? "按市价购药后" : "扣阵材后") + "净得 " + formatStones(task.net) + "）" : "";
    return {
      id: duty.id, name: task?.name ?? duty.name,
      terms: task ? `一月${task.cost}。山门拨给灵石 +${formatStones(task.income)}${net}，贡献 +2${extra}。` : duty.terms,
      error: cultivationQuote(s, `cultivation:${duty.id}`).error,
    };
  });
});
</script>
<template>
  <section class="scene-controls" aria-label="宗门事务操作区">
    <h3 class="controls-heading">{{ game.realm ? '山门请托' : '宗门差事' }}</h3>
    <p><template v-if="game.realm < 2">{{ identity(game) }} · {{ officeName(game) }} · </template>贡献 {{ game.journey.contribution }} · {{ game.realm ? '已参与' : '已交差' }} {{ game.journey.duties }} 次</p>
    <details :open="game.realm >= 2 || !currentOffice(game)">
      <summary>{{ game.realm ? '主持阵务与药堂会诊' : '寻常师门事务' }}</summary>
      <div class="world-actions duty-actions">
        <article v-for="duty in duties" :key="duty.id">
          <button :disabled="locked || !!duty.error" @click="emit('act', { type:'duty', duty:duty.id })">{{ duty.name }}</button>
          <p>{{ duty.terms }}</p>
          <small v-if="duty.error">{{ duty.error }}</small>
        </article>
      </div>
      <p v-if="game.realm" class="muted">三处都须亲自查验。中途收手或耗尽余力，已用年月和材料不退，山门暂不拨付灵石。</p>
      <p v-else class="muted">路上碰到麻烦，得由你拿主意。走错一步，可能耽误差事或受伤。交差后领报酬。</p>
    </details>
  </section>
</template>
<style scoped>
.duty-actions { display:grid; grid-template-columns:repeat(auto-fit,minmax(210px,1fr)); gap:12px; }
.duty-actions article { min-width:0; padding:12px; border:1px solid #a48e5c66; border-radius:6px; }
.duty-actions button { width:100%; }
.duty-actions p { line-height:1.6; margin:8px 0; }
.duty-actions small { display:block; }
</style>
