<script setup lang="ts">
import {computed} from 'vue';
import type {State} from '../world';
import {qiEnemy} from './rules';
const props=defineProps<{game:State}>();
const result=computed(()=>{
 const q=props.game.qiJourney,e=qiEnemy(props.game),d=q.duel;
 if(!d?.turn || !e || !q.last.startsWith(`${e.name}气势`))return;
 const beast=e.kind==='妖兽' && q.people.beastLesson;
 const construct=e.kind==='傀儡' && q.people.constructLesson;
 if(!beast&&!construct)return;
 const lines=q.last.split('。'),effect=lines.find(line=>line.includes(beast?'识兽护身':'辨枢手法'));
 if(!effect)return; // Old saves without a settled lesson note do not invent one.
 return {active:!effect.includes('未触发'),title:beast?'识兽护身':'辨枢手法',turn:d.turn,
  summary:lines.filter(line=>line.startsWith(`${e.name}气势`)||line.startsWith('自身气势')).join('；'),
  detail:effect || (beast?'这一合没有顺着妖兽起手守势，识兽护身未额外生效。':'这一合未正确辨清阵影，辨枢手法未额外生效。')};
});
</script>
<template><div v-if="result" class="lesson-result" :class="{active:result.active}" role="status" aria-label="炼气亲习实战结果"><strong>{{result.title}} · {{result.active?'所学生效':'本合未触发'}}</strong><span>第 {{result.turn}} 合 · {{result.summary}}</span><p>{{result.detail}}</p></div></template>
<style scoped>.lesson-result{border-left:3px solid #91a190;background:#a0b69e14;color:#c4d2c5;padding:7px 10px;font-size:13px;line-height:1.5;margin-top:8px}.lesson-result.active{border-color:#d5bb7b;background:#c5ac6020;color:#f3e3b8}.lesson-result strong{margin-right:14px}.lesson-result p{margin:3px 0 0}</style>
