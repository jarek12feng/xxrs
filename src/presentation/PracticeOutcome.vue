<script setup lang="ts">
import { formatLifeMonths } from "../progression";
import { activityName } from "../realm-work";
import { computed } from 'vue';
import { formatStones } from '../economy';
import { letterTrace } from './retreat/news';
import { retreatSpan } from './retreat/timeline';
import { practiceOutcomeNames, type PracticeOutcome } from './practice-outcome';
const props=defineProps<{age?:number;outcome:PracticeOutcome;realm?:number;running:boolean}>();
defineEmits<{close:[]; letter:[id:string]}>();
const mail=computed(()=>props.outcome.retreat?.letter);
const waiting=computed(()=> {
  const t=props.outcome.retreat;
  if (!t?.letter) return "";
  const now=t.startMonth+t.months;
  if (t.letter.expires && t.letter.expires <= now) return "已过期";
  return now === t.letter.received ? "刚送到" : retreatSpan(now-t.letter.received)+"前送到";
});
const changes=computed(()=>props.outcome.changes.filter(c=>c.before!==c.after));
const amount=(label:string,n:number)=>label==='灵石'?formatStones(n):String(n);
</script>
<template>
  <section class="practice-outcome" aria-label="修行所得" aria-live="polite" aria-atomic="true">
    <header><div><span>{{outcome.automatic ? '本轮合计' : '本次'}} · 用时{{retreatSpan(outcome.months)}}</span><h3>{{activityName(realm ?? 0,outcome.activity,practiceOutcomeNames[outcome.activity])}}{{running ? ' · 行功中' : '所得'}}</h3></div><button aria-label="收起修行所得" @click="$emit('close')">×</button></header>
    <p v-if="age && !outcome.retreat && outcome.months >= 12 && !running" class="mail-trace">
      {{ outcome.activity === 'cultivate' ? '入关' : '起始' }} {{ formatLifeMonths(age-outcome.months).replace('年','岁') }}
      → {{ outcome.activity === 'cultivate' ? '出关' : '如今' }} {{ formatLifeMonths(age).replace('年','岁') }}
    </p>
    <dl v-if="changes.length" class="practice-outcome-changes">
      <div v-for="change in changes" :key="change.label" :class="{benefit:change.good}">
        <dt>{{change.label}}</dt>
        <dd><strong>{{change.after>change.before?'+':'−'}}{{amount(change.label,Math.abs(change.after-change.before))}}</strong><small>{{amount(change.label,change.before)}} → {{amount(change.label,change.after)}}</small></dd>
      </div>
    </dl>
    <p v-else>此番修行，尚无新的进益。</p>
    <p v-if="mail && letterTrace(mail.id)" class="mail-trace">{{letterTrace(mail.id)}}</p>
    <button v-if="mail" class="open-letter" @click="$emit('letter',mail.id)">
      <span>{{mail.sender}} · {{waiting}}</span>
      <strong>{{mail.title}}</strong><b>拆信</b>
    </button>
    <slot />

  </section>
</template>
<style scoped>
.mail-trace { font:15px/1.6 serif; margin:6px 0; color:#e0d5ba; }
.open-letter{display:grid;align-items:center;text-align:left;grid-template-columns:1fr auto;column-gap:8px;width:100%;margin:9px 0;padding:7px 12px;background:linear-gradient(115deg,#fff2c8,#d5bc85);color:#372516;border:1px solid #dec58f;font:16px/1.45 serif;cursor:pointer}
:slotted(.field-return){width:100%;padding:8px 10px;margin:8px 0;text-align:left;line-height:1.5;background:#294c40;color:#ffe2a4;font-size:15px;border:1px solid #ae904e;cursor:pointer}
:slotted(.field-return:hover){background:#376052}
.open-letter span{font-size:14px}
.open-letter b{grid-area:1/2/3/3;padding:3px 6px;border:1px solid #8c3926;color:#8c3926}
.open-letter:is(:hover,:focus-visible){outline:2px solid #fff0b2}
.practice-outcome{animation:practice-outcome-reveal .4s ease-out both}
@keyframes practice-outcome-reveal{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){.practice-outcome{animation:none}}
.practice-outcome{position:absolute;right:4%;top:24%;width:min(480px,40%);max-height:calc(76% - 100px);overflow:auto;box-sizing:border-box;z-index:3;padding:22px 26px;color:#f5e9cc;background:linear-gradient(130deg,#102c27f5,#10231ff0);border:1px solid #c6ab70;border-top:3px solid #e4c584;box-shadow:0 12px 36px #06171380;border-radius:6px;pointer-events:auto}
header{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}header span{font-size:14px;color:#d9c491}h3{font:26px/1.4 serif;margin:8px 0 16px;letter-spacing:2px}header button{min-width:36px;min-height:36px;color:#f3dfb8;background:#213b31;border:1px solid #b9a171;cursor:pointer}
.practice-outcome-changes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0}.practice-outcome-changes>div{padding:12px;background:#d5c5900b;border:1px solid #c9b88938;border-radius:4px}dt{font-size:15px;color:#e5dcc7}dd{display:grid;gap:5px;margin:5px 0 0}dd strong{font-size:25px;font-variant-numeric:tabular-nums;color:#eac092}dd small{font-size:13px;color:#cccfbd}.benefit dd strong{color:#bce4ba}footer{font-size:12px;line-height:1.6;color:#b9c8b9;margin-top:16px}
@media(max-width:900px){.practice-outcome{right:3%;top:24%;width:44%;padding:14px;max-height:calc(76% - 165px)}h3{font-size:20px}.practice-outcome-changes{gap:8px}.practice-outcome-changes>div{padding:8px}dd strong{font-size:20px}}
@media(max-width:520px){.practice-outcome{left:5%;right:5%;top:23%;width:auto;max-height:46%}.practice-outcome-changes{grid-template-columns:repeat(2,minmax(0,1fr))}}
.practice-outcome-changes > div:only-child { grid-column:1/-1 }
.practice-outcome-changes > div:only-child dd { display:flex; align-items:center; gap:18px }
@media(min-width:901px) and (max-height:800px){
  .practice-outcome { top:17%; max-height:calc(83% - 92px) }
  h3 { margin:2px 0 8px; font-size:22px }
  .practice-outcome-changes > div { padding:7px 10px }
  dd strong { font-size:21px }
}
</style>
