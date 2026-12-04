<script setup lang="ts">
import { computed } from 'vue';
import type { State } from '../world';
import { answeredLineMark, heldLineNote } from './rescue-line';
import { snowPractice } from './snow-encounter';
import type { CombatFeedback } from './feedback';
import { splitExchangeReport } from '../scene2d/combat/exchange-report';
const props=defineProps<{game:State; feedback?:CombatFeedback|null}>();
const report = computed(() => {
 const {duel, last} = props.game.foundationJourney;
 return duel?.turn ? splitExchangeReport(last, `第 ${duel.turn} 合：`) : null;
});
const lastExchange = computed(() => {
 const {duel} = props.game.foundationJourney;
 const last = report.value?.rest ?? '';
 if (!duel || !['deer', 'frontier', 'rescue', 'steady'].includes(duel.id) || !duel.turn || !last.startsWith(`第 ${duel.turn} 合：`)) return '';
 const feedback = props.feedback;
 const art = feedback?.turn === duel.turn && feedback.art ? feedback.effects[0] : '';
 const sentences = last.split('。');
 const rope = duel.id === 'rescue'
   ? (last.includes(answeredLineMark) ? '内侧回灯，你们一齐拆开了支点' : last.includes(heldLineNote) ? '白布结悬起，灯口露了出来' : '')
   : '';
 const learned = sentences.find(line => line.includes('凝练灵元抵住古道初涌'));
 return [art, report.value?.lead ? '' : sentences[0], rope, learned].filter(Boolean).join(' · ');
});
// Only show a settled exchange from this battle, including after loading it.
const result=computed(()=>{
 const q=props.game.foundationJourney,d=q.duel,practice=snowPractice(props.game);
 if(!d || !['deer','rescue'].includes(d.id) || d.ruleset!==2 || !d.turn || !['public','protect','repair'].includes(practice) || !report.value?.rest.startsWith(`第 ${d.turn} 合：`))return;
 const rescue=d.id==='rescue';
 const source=practice==='public' ? (rescue?'辨痕应援':'旧门辨痕法') : practice==='protect' ? (rescue?'备用引绳稳住外缘':'温蘅与你试过的引绳') : (rescue?'稳守破障':'试架留引时练过的借力');
 const sentences=q.last.split('。'),effect=sentences.find(line=>line.includes(source));
 const active=!!effect;
 const inactive=practice==='public' ? (rescue ? (d.turn>2 ? '前两合应援已过，这一合没有额外辨痕增伤。' : '这一合未用辨影，旧门辨痕没有额外生效。') : q.last.includes('踏乱旧蹄印') ? '鹿群踏乱了旧印，连续辨认没有再得到辨痕助益。' : '这一合未换入辨影，旧门辨痕没有额外生效。') : practice==='protect' ? (rescue?'首合护持已过，这一合靠自己的招式承受冲击。':'前两合已过，这一合靠自己的招式承受冲击。') : '这一合没有接出守势后的反击，借力破障尚未生效。';
 return {practice,active,summary:lastExchange.value,
  title:practice==='public' ? (active?'辨痕识破落点':'辨痕未得先机') : practice==='protect' ? (active?'引绳拉住退势':'引绳护持已结束') : (active?'留引借力破障':'留引借力未发动'),
  detail:effect || inactive,
 };
});
</script>
<template>
 <div v-if="result" class="practice-result" :class="{active:result.active}" :data-practice="result.practice" role="status" aria-label="亲习实战结果">
  <svg v-if="result.active" viewBox="0 0 48 40" aria-hidden="true">
   <g v-if="result.practice==='public'" fill="currentColor"><ellipse cx="13" cy="26" rx="5" ry="8" transform="rotate(-25 13 26)"/><ellipse cx="32" cy="12" rx="5" ry="8" transform="rotate(-25 32 12)"/><path d="M19 32L42 7" fill="none" stroke="currentColor" stroke-dasharray="3 4"/></g>
   <g v-else fill="none" stroke="currentColor" stroke-width="3"><path d="M3 30Q24 38 45 12M3 35Q24 43 45 17"/><ellipse cx="18" cy="25" rx="9" ry="7"/><path d="M9 38V13"/></g>
  </svg>
  <div><strong>{{result.title}}</strong><span>{{result.summary}}</span><p>{{result.detail}}</p></div>
 </div>
 <p v-else-if="lastExchange" class="practice-result" role="status">{{ lastExchange }}</p>
</template>
<style scoped>
.practice-result{display:flex;gap:10px;align-items:center;border-left:3px solid #81958a;background:#95b0a012;padding:7px 10px;margin-top:8px;color:#c5d1c6;font-size:13px;line-height:1.4}
.practice-result.active{border-color:#dfc480;background:#c5ac6020;color:#f4e7b9}.practice-result svg{width:38px;height:34px;flex-shrink:0}.practice-result strong{margin-right:16px}.practice-result p{margin:3px 0 0}.practice-result span{white-space:normal}
</style>
