<script setup lang="ts">
import { computed } from 'vue';
import type { State } from '../world';
import { familiarGuard } from "./vault-trail";
import { vaultObservation } from "./vault-bell";
import { heardAfterGuard } from "./origin-tactics";
import { qiEnemy } from './rules';

const props = defineProps<{ game: State }>();
const tactic = computed(() => {
  const { duel, last } = props.game.qiJourney;
  if (!duel?.turn) return;
  return last.match(/(?:少时所长·(?:识草|听风)|根骨|悟性|神识) · [^。]+。/)?.[0];
});
const result = computed(() => {
  const { duel, people, last } = props.game.qiJourney;
  const enemy = qiEnemy(props.game);
  if (!duel?.turn || !enemy) return;
  const title = enemy.kind === '妖兽' && people.beastLesson ? '识兽护身'
    : enemy.kind === '傀儡' && people.constructLesson ? '辨枢手法' : '';
  const shoulder = last.includes("山祠伏肩劲借扑势反震");
  const vault = enemy.identity === 'platform-guardian' && duel.turn <= 2 ? vaultObservation(last) : undefined;
  const remembered = enemy.identity === 'platform-guardian' && last.includes(familiarGuard.note);
  if (!title && !shoulder && !vault && !remembered) return;
  const lines = last.split('。');
  // A glancing blow can open the report and an active art can prefix the hit.
  const hitMark = `${enemy.name}气势 −`;
  const hit = lines.findIndex(line => line.startsWith(hitMark) || line.includes(`，${hitMark}`));
  if (hit < 0) return;
  const aftermath = lines.slice(hit + 1);
  const detail = remembered ? familiarGuard.note : vault ?? aftermath.find(line => line.includes(shoulder ? '伏肩劲' : title));
  if (!detail) return; // Older records may have no settled lesson note.
  const vigor = aftermath.find(line => line.startsWith('自身气势'));
  return {
    active: !detail.includes('未触发'),
    title: remembered ? "旧招卸力" : vault ? (duel.turn === 1 ? (duel.stoneEntry ? '听息行气' : '残钟借势') : '石像变招') : shoulder ? (title ? '伏肩劲 · ' + title : '伏肩劲') : title,
    turn: duel.turn,
    summary: [lines[hit], vigor].filter(Boolean).join('；'),
    detail,
  };
});
</script>
<template>
  <small v-if="tactic || heardAfterGuard(game)" role="status">{{ tactic }}{{ heardAfterGuard(game) ? '听风 · 本合可看清各招得失。' : '' }}</small>
  <div v-if="result" class="lesson-result" :class="{ active: result.active }" :title="result.detail" role="status" aria-label="炼气亲习实战结果">
    <strong>{{ result.title }} · {{ result.active ? '所学生效' : '本合未触发' }}</strong>
    <span>第 {{ result.turn }} 合 · {{ result.summary }}</span>
    <p>{{ result.detail }}</p>
  </div>
</template>
<style scoped>.lesson-result{border-left:3px solid #91a190;background:#a0b69e14;color:#c4d2c5;padding:7px 10px;font-size:13px;line-height:1.5;margin-top:8px}.lesson-result.active{border-color:#d5bb7b;background:#c5ac6020;color:#f3e3b8}.lesson-result strong{margin-right:14px}.lesson-result p{margin:3px 0 0}</style>
