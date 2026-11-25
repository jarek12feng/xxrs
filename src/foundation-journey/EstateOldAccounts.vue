<script setup lang="ts">
import type { State } from "../world";
defineProps<{game:State}>();
</script>
<template>
  <section class="estate-papers" aria-label="药庄留底">
    <template v-if="game.foundationJourney.sides.estate.step === 0">
      <p>匣里露着一页压了印的旧纸。许芦蹲在门槛前，拿袖口擦净领药凭单上的泥。</p>
    </template>
    <template v-else>
      <div class="papers">
        <div><span>匣中旧页</span><b>药圃传给明棠</b><small>阙家旧印</small></div>
        <div><span>匣底补页</span><b>先偿药工工钱</b><small>同一方印，落款更晚</small></div>
      </div>
      <p v-if="game.foundationJourney.sides.estate.step === 1">育苗簿记着几次开渠。翻到同一年的庄账，纸上只见收药的数目。</p>
      <p v-else>老根下的木签与育苗簿逐一对上。药工接过的那段水渠，庄账里没有写。</p>
    </template>
  </section>
</template>
<style scoped>
.estate-papers p {margin:.35em 0;line-height:1.65;}
.papers {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:4px 0 10px;}
.papers div {display:grid;align-content:start;gap:5px;background:#d9caa9;color:#372e20;padding:9px 12px;border-left:3px solid #876b51;box-shadow:inset -2px 0 #b8a987;font-family:serif;}
.papers span {font-size:12px;color:#644a35;}
.papers b {font-weight:600;letter-spacing:.07em;}
.papers small {font-size:12px;line-height:1.4;color:#73503b;}
</style>
