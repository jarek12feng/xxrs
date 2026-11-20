<script setup lang="ts">
import { computed } from 'vue';
import { formatStones } from '../economy';
import { retreatSpan } from './retreat/timeline';
import { practiceOutcomeNames, type PracticeOutcome } from './practice-outcome';
const props=defineProps<{outcome:PracticeOutcome;running:boolean}>();
defineEmits<{close:[]}>();
const changes=computed(()=>props.outcome.changes.filter(c=>c.before!==c.after));
const amount=(label:string,n:number)=>label==='灵石'?formatStones(n):String(n);
</script>
<template>
  <section class="practice-outcome" aria-label="本次修行结算" aria-live="polite" aria-atomic="true">
    <header><div><span>{{outcome.automatic ? '本轮累计' : '此番所得'}} · 已过{{retreatSpan(outcome.months)}}</span><h3>{{practiceOutcomeNames[outcome.activity]}} · {{running ? '行功中' : '本次结算'}}</h3></div><button aria-label="收起本次结算" @click="$emit('close')">×</button></header>
    <dl v-if="changes.length" class="practice-outcome-changes">
      <div v-for="change in changes" :key="change.label" :class="{benefit:change.good}">
        <dt>{{change.label}}</dt>
        <dd><strong>{{change.after>change.before?'+':'−'}}{{amount(change.label,Math.abs(change.after-change.before))}}</strong><small>{{amount(change.label,change.before)}} → {{amount(change.label,change.after)}}</small></dd>
      </div>
    </dl>
    <p v-else>此番已结算，当前数值未有变化。</p>
    <slot />
    <footer>{{running ? '随本轮已完成的行动累计，可随时暂停' : '结果已保存，可继续行动或查看其他场景'}}</footer>
  </section>
</template>
<style scoped>
.practice-outcome{animation:practice-outcome-reveal .4s ease-out both}
@keyframes practice-outcome-reveal{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){.practice-outcome{animation:none}}
.practice-outcome{position:absolute;right:4%;top:24%;width:min(480px,40%);max-height:calc(76% - 190px);overflow:auto;box-sizing:border-box;z-index:3;padding:22px 26px;color:#f5e9cc;background:linear-gradient(130deg,#102c27f5,#10231ff0);border:1px solid #c6ab70;border-top:3px solid #e4c584;box-shadow:0 12px 36px #06171380;border-radius:6px;pointer-events:auto}
header{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}header span{font-size:14px;color:#d9c491}h3{font:26px/1.4 serif;margin:8px 0 16px;letter-spacing:2px}header button{min-width:36px;min-height:36px;color:#f3dfb8;background:#213b31;border:1px solid #b9a171;cursor:pointer}
.practice-outcome-changes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:0}.practice-outcome-changes>div{padding:12px;background:#d5c5900b;border:1px solid #c9b88938;border-radius:4px}dt{font-size:15px;color:#e5dcc7}dd{display:grid;gap:5px;margin:5px 0 0}dd strong{font-size:25px;font-variant-numeric:tabular-nums;color:#eac092}dd small{font-size:13px;color:#cccfbd}.benefit dd strong{color:#bce4ba}footer{font-size:12px;line-height:1.6;color:#b9c8b9;margin-top:16px}
@media(max-width:900px){.practice-outcome{right:3%;top:24%;width:44%;padding:14px;max-height:calc(76% - 165px)}h3{font-size:20px}.practice-outcome-changes{gap:8px}.practice-outcome-changes>div{padding:8px}dd strong{font-size:20px}}
@media(max-width:520px){.practice-outcome{left:5%;right:5%;top:23%;width:auto;max-height:46%}.practice-outcome-changes{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>
