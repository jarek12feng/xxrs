<script setup lang="ts">
import { computed } from "vue";
import SuChartFigure from "./SuChartFigure.vue";
import type { NascentJourney } from "./state";
const props=defineProps<{ journey:NascentJourney }>();
const legacy=computed(()=>props.journey.ending.legacy);
const teaching=computed(()=>props.journey.ending.outcome==="teach");
const school=computed(()=>teaching.value && legacy.value.pilot!=="returned");
const apprentice=computed(()=>props.journey.ending.outcome==="stay" && legacy.value.chart?.handoff!=="ready");
</script>
<template>
  <div class="return-water" :class="{missed:legacy.suAfter==='missed',moored:legacy.suAfter==='moored',school}" aria-hidden="true">
    <div v-if="school" class="model-ruler"></div>
    <img v-if="teaching && !school" class="last-vessel" src="/art/nascent-journey/empty-skiff.webp" alt="">
    <div class="lead-vessel">
      <img src="/art/nascent-journey/empty-skiff.webp" alt="">
      <img v-if="apprentice" class="captain apprentice" src="/art/nascent-journey/stay-apprentice-reach.webp" alt="学徒掌舟">
      <SuChartFigure v-else-if="!school" class="captain" pose="trace" label="苏婉宁执尺掌舟"/>
    </div>
  </div>
</template>
<style scoped>
.return-water{position:absolute;inset:0;pointer-events:none;z-index:2;overflow:hidden}
.lead-vessel,.last-vessel{position:absolute;left:49%;top:53%;width:23%;transition:transform 1.1s ease-out}
.lead-vessel>img{width:100%;display:block}.lead-vessel .captain{position:absolute;left:39%;width:20%;height:74%;bottom:35%}
.lead-vessel .apprentice{object-fit:contain;object-position:bottom}
.last-vessel{width:13%;left:31%;top:50%;opacity:.8}
.missed .lead-vessel{transform:translate(35%,-12%) rotate(-6deg)}.moored .lead-vessel{transform:translate(-35%,16%)}
.school .lead-vessel{width:9%;left:74%;top:71%}.model-ruler{position:absolute;left:69%;top:68%;height:13%;width:1.4%;border:1px solid #65462c;background:repeating-linear-gradient(0deg,#ad8a58 0 10%,#594a38 11% 14%)}
@media(prefers-reduced-motion:reduce){.lead-vessel,.last-vessel{transition:none}}
</style>
