<script setup lang="ts">
import type { State } from "../world";
defineProps<{ game: State }>();
const records = [
  { id: "paper", title: "投递存根", finding: "今年的药纸，三年前的落款。封口针眼与存根相合。" },
  { id: "registry", title: "离渡凭单", finding: "药债已经结清，离渡申请上却有三枚缓行印。" },
  { id: "control", title: "维护副簿", finding: "新接的铜线通往名籍房。库里收过的补药，又记进了祝庭的私账。" },
] as const;
</script>
<template>
  <section class="ferry-evidence" aria-label="渡口凭据">
    <p v-if="game.foundationJourney.ferryOutcome === 'break'">原簿被水冲散。郁青晾干了副联，救济凭证可用来补上洇开的字。</p>
    <p v-else>渡客把缴清药债的凭单压在碗底。送信人的存根就搁在隔壁桌上，纸角已被江风掀卷。</p>
    <dl v-if="game.foundationJourney.evidence.length" aria-label="已核实的凭据">
      <template v-for="record in records" :key="record.id">
        <div v-if="game.foundationJourney.evidence.includes(record.id)">
          <template v-if="record.id === 'control' && game.foundationJourney.ferryOutcome === 'break'">
            <dt>维护副联</dt><dd>副联上的数目与救济入库凭证相合。原簿已损，两份补证须一并核对。</dd>
          </template>
          <template v-else>
            <dt>{{ record.title }}</dt><dd>{{ record.finding }}</dd>
          </template>
        </div>
      </template>
    </dl>
  </section>
</template>
<style scoped>
.ferry-evidence p {margin:0 0 .6em;line-height:1.65;}
.ferry-evidence dl {margin:.6em 0;border-block:1px solid #997e51;background:#ece0c7;color:#372f23;}
.ferry-evidence dl div {display:grid;grid-template-columns:4.5em 1fr;gap:.6em;padding:.45em .75em;}
.ferry-evidence dl div + div {border-top:1px solid #96815b59;}
.ferry-evidence dt {font-weight:650;color:#683d2c;}
.ferry-evidence dd {margin:0;line-height:1.55;}
</style>
