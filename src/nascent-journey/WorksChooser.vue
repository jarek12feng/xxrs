<script setup lang="ts">
import { prototypeTerms, type WorksPlan } from "./works-state";
import type { WorksMove } from "./works-rules";

const props = defineProps<{
  selected: WorksPlan | "none"; paid:boolean; busy:boolean; stones:number;
  actions: {kind:string;error:string}[];
}>();
const emit=defineEmits<{select:[move:WorksMove]}>();
const offers = [
  {key:"lamp",move:"planLamp",short:"分接根脉，保故乡与药畦"},
  {key:"locks",move:"planLocks",short:"两岸错峰，量两舟的安全间隔"},
  {key:"beacon",move:"planBeacon",short:"撤去主标，验证闸外的独立归路"},
] as const;
const money=(x:number)=>x.toLocaleString("zh-CN");
const enabled=(kind:WorksMove)=>props.actions.some(a=>a.kind===kind && !a.error);
</script>

<template>
  <div class="work-choices">
    <p>一期料款按下品计 · 现有 {{money(stones)}}</p>
    <button v-for="o in offers" :key="o.key" type="button" :data-journey-action="o.move"
      :aria-label="'拟《'+prototypeTerms[o.key].name+'》'" :aria-pressed="selected===o.key"
      :disabled="busy || paid || selected===o.key || !enabled(o.move)" @click="emit('select',o.move)">
      <span><strong>{{prototypeTerms[o.key].name}}</strong><b>{{money(prototypeTerms[o.key].cost)}} · {{prototypeTerms[o.key].months}} 月</b></span>
      <small>{{o.short}}<em v-if="selected===o.key">{{paid ? '已付料' : '已拟'}}</em></small>
    </button>
    <details><summary>全案预算与工期</summary>
      <p v-for="o in offers" :key="o.key">{{prototypeTerms[o.key].name}} · {{money(prototypeTerms[o.key].fullCost)}} 下品 / {{prototypeTerms[o.key].fullMonths}} 月</p>
      <p>一期料款和装配工期均计入全案。付料之前可改选。</p>
    </details>
  </div>
</template>
<style scoped>
.work-choices {display:grid;gap:5px;}
.work-choices p,.work-choices small,.work-choices summary {font-size:12px;line-height:1.4;color:#d9d2ba;margin:0;}
.work-choices button {width:100%;margin:0;padding:5px 9px;text-align:left;min-height:unset;}
.work-choices span,.work-choices small {display:flex;align-items:center;justify-content:space-between;gap:7px;}
.work-choices button strong {font-size:14px;}.work-choices button b {font-size:12px;white-space:nowrap;color:#f0d49a;}
.work-choices button[aria-pressed="true"] {opacity:1;border-color:#c4ac78;background:#35493e;}
.work-choices em {font-style:normal;color:#ffdf96;white-space:nowrap;}
.work-choices summary {cursor:pointer;color:#dcbd88;padding:3px 0;}
</style>
